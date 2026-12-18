"""
Sprite & background post-processor for Il Segreto di Synergia S.p.A.
- Cleanly chroma-keys solid magenta (#FF00FF-like) backgrounds using border flood-fill + spill suppression
- Removes stray specks
- Aligns all frames of a character to a common baseline (feet Y) and fixed canvas size
- Resizes cleanly for crisp modern pixel art (Thimbleweed Park style)
"""
from __future__ import annotations

import json
import sys
from collections import deque
from pathlib import Path
from typing import Tuple

import numpy as np
from PIL import Image


def is_bg_color(rgb: np.ndarray, bg: np.ndarray, dist_thresh: float = 85.0) -> np.ndarray:
    """Return boolean mask of pixels close to the detected background color (magenta-ish)."""
    diff = rgb.astype(np.float32) - bg.astype(np.float32)
    dist = np.sqrt(np.sum(diff * diff, axis=-1))
    # Also catch bright magenta/pink halo pixels where R and B are much higher than G
    r, g, b = rgb[..., 0].astype(np.float32), rgb[..., 1].astype(np.float32), rgb[..., 2].astype(np.float32)
    magenta_score = np.minimum(r, b) - g
    is_magenta_halo = (magenta_score > 75.0) & (r > 130) & (b > 130) & (g < 145)
    return (dist < dist_thresh) | is_magenta_halo


def remove_background_flood(img: Image.Image, dist_thresh: float = 88.0) -> Image.Image:
    """Flood-fill remove background starting from all border pixels, plus despill magenta fringe."""
    rgba = np.array(img.convert("RGBA"))
    rgb = rgba[..., :3]
    h, w = rgb.shape[:2]

    # Sample corners to estimate exact background color
    samples = [
        rgb[0:6, 0:6].reshape(-1, 3),
        rgb[0:6, w - 6:w].reshape(-1, 3),
        rgb[h - 6:h, 0:6].reshape(-1, 3),
        rgb[h - 6:h, w - 6:w].reshape(-1, 3),
    ]
    bg = np.median(np.concatenate(samples, axis=0), axis=0)

    candidate = is_bg_color(rgb, bg, dist_thresh=dist_thresh)
    visited = np.zeros((h, w), dtype=bool)
    q: deque[Tuple[int, int]] = deque()

    # Seed from all edges
    for x in range(w):
        if candidate[0, x] and not visited[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if candidate[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.where(visited, 0, 255).astype(np.uint8)

    # Also remove enclosed bright magenta holes (e.g., between arms & torso or legs)
    r = rgb[..., 0].astype(np.float32)
    g = rgb[..., 1].astype(np.float32)
    b = rgb[..., 2].astype(np.float32)
    diff = rgb.astype(np.float32) - bg.astype(np.float32)
    dist = np.sqrt(np.sum(diff * diff, axis=-1))
    strong_magenta = (dist < 62.0) | ((np.minimum(r, b) - g > 125.0) & (g < 85.0))
    alpha = np.where(strong_magenta, 0, alpha).astype(np.uint8)

    # Despill edge pixels adjacent to transparency
    transparent = alpha == 0
    edge = np.zeros((h, w), dtype=bool)
    edge[1:, :] |= transparent[:-1, :]
    edge[:-1, :] |= transparent[1:, :]
    edge[:, 1:] |= transparent[:, :-1]
    edge[:, :-1] |= transparent[:, 1:]
    edge &= ~transparent

    out_rgb = rgb.copy()
    if np.any(edge):
        er = out_rgb[..., 0].astype(np.float32)
        eg = out_rgb[..., 1].astype(np.float32)
        eb = out_rgb[..., 2].astype(np.float32)
        spill = np.maximum(0.0, np.minimum(er, eb) - eg)
        # Only suppress magenta spill on border pixels
        mask = edge & (spill > 20.0)
        er = np.where(mask, er - spill * 0.78, er)
        eb = np.where(mask, eb - spill * 0.78, eb)
        out_rgb[..., 0] = np.clip(er, 0, 255).astype(np.uint8)
        out_rgb[..., 1] = np.clip(eg, 0, 255).astype(np.uint8)
        out_rgb[..., 2] = np.clip(eb, 0, 255).astype(np.uint8)

    result = np.dstack([out_rgb, alpha])
    return Image.fromarray(result, mode="RGBA")


def remove_small_specks(img: Image.Image, min_pixels: int = 120) -> Image.Image:
    """Keep only connected opaque components larger than min_pixels."""
    arr = np.array(img)
    opaque = arr[..., 3] > 0
    h, w = opaque.shape
    visited = np.zeros((h, w), dtype=bool)
    keep = np.zeros((h, w), dtype=bool)

    for y in range(h):
        for x in range(w):
            if opaque[y, x] and not visited[y, x]:
                comp = []
                q = deque([(y, x)])
                visited[y, x] = True
                while q:
                    cy, cx = q.popleft()
                    comp.append((cy, cx))
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < h and 0 <= nx < w and opaque[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            q.append((ny, nx))
                if len(comp) >= min_pixels:
                    for py, px in comp:
                        keep[py, px] = True

    arr[..., 3] = np.where(keep, arr[..., 3], 0)
    return Image.fromarray(arr, mode="RGBA")


def process_sprite(
    src: Path,
    dst: Path,
    target_char_height: int,
    canvas_w: int,
    canvas_h: int,
    baseline_pad: int = 2,
    speck_min: int = 150,
    center_mode: str = "bbox",
) -> dict:
    img = Image.open(src)
    clean = remove_background_flood(img)
    clean = remove_small_specks(clean, min_pixels=speck_min)
    bbox = clean.getbbox()
    if not bbox:
        raise RuntimeError(f"Empty image after background removal: {src}")

    cropped = clean.crop(bbox)
    cw, ch = cropped.size
    scale = target_char_height / float(ch)
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))

    # If wider than canvas, fit within width while keeping aspect
    if new_w > canvas_w - 4:
        scale = (canvas_w - 4) / float(cw)
        new_w = max(1, int(round(cw * scale)))
        new_h = max(1, int(round(ch * scale)))

    # Crisp downscale preserving pixel art edges: box/lanczos with alpha threshold
    # Use BILINEAR/BOX for high-res->pixel, then harden alpha to clean 0/255
    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    rarr = np.array(resized)
    # Sharpen alpha strictly for crisp pixel-art edges
    rarr[..., 3] = np.where(rarr[..., 3] >= 120, 255, 0).astype(np.uint8)
    resized = Image.fromarray(rarr, mode="RGBA")

    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    if center_mode == "com":
        # Center using torso horizontal center of mass (avoid extended arms shifting body)
        mask = rarr[..., 3] > 0
        xs = np.where(mask)[1]
        cx = float(np.median(xs))
        paste_x = int(round(canvas_w / 2.0 - cx))
    else:
        paste_x = (canvas_w - new_w) // 2

    paste_x = max(0, min(canvas_w - new_w, paste_x))
    paste_y = canvas_h - baseline_pad - new_h
    canvas.paste(resized, (paste_x, paste_y), resized)

    dst.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dst)
    return {"file": str(dst.name), "w": canvas_w, "h": canvas_h, "sprite_w": new_w, "sprite_h": new_h, "paste_y": paste_y}


def process_item(src: Path, dst: Path, box_w: int = 40, box_h: int = 30) -> dict:
    img = Image.open(src)
    clean = remove_background_flood(img, dist_thresh=84.0)
    clean = remove_small_specks(clean, min_pixels=80)
    bbox = clean.getbbox()
    if not bbox:
        raise RuntimeError(f"Empty item after background removal: {src}")

    cropped = clean.crop(bbox)
    cw, ch = cropped.size
    scale = min((box_w - 4) / float(cw), (box_h - 4) / float(ch))
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))

    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    rarr = np.array(resized)
    rarr[..., 3] = np.where(rarr[..., 3] >= 110, 255, 0).astype(np.uint8)
    resized = Image.fromarray(rarr, mode="RGBA")

    canvas = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
    canvas.paste(resized, ((box_w - new_w) // 2, (box_h - new_h) // 2), resized)

    dst.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dst)
    return {"file": str(dst.name), "w": box_w, "h": box_h}


def process_background(src: Path, dst: Path, target_w: int = 640, target_h: int = 256, crop_bias_y: float = 0.55) -> dict:
    img = Image.open(src).convert("RGB")
    sw, sh = img.size
    target_ratio = target_w / float(target_h)
    src_ratio = sw / float(sh)

    if src_ratio < target_ratio:
        # Source is taller (e.g. 16:9 -> 640x256 is 2.5:1): crop top & bottom gracefully
        crop_h = int(round(sw / target_ratio))
        max_top = max(0, sh - crop_h)
        top = int(round(max_top * crop_bias_y))
        img = img.crop((0, top, sw, top + crop_h))
    elif src_ratio > target_ratio:
        crop_w = int(round(sh * target_ratio))
        left = (sw - crop_w) // 2
        img = img.crop((left, 0, left + crop_w, sh))

    out = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst)
    return {"file": str(dst.name), "w": target_w, "h": target_h}


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "bg":
        res = process_background(Path(sys.argv[2]), Path(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]) if len(sys.argv) > 6 else 0.55)
        print(json.dumps(res))
    elif mode == "sprite":
        res = process_sprite(
            Path(sys.argv[2]),
            Path(sys.argv[3]),
            target_char_height=int(sys.argv[4]),
            canvas_w=int(sys.argv[5]),
            canvas_h=int(sys.argv[6]),
            center_mode=sys.argv[7] if len(sys.argv) > 7 else "com",
        )
        print(json.dumps(res))
    elif mode == "item":
        res = process_item(Path(sys.argv[2]), Path(sys.argv[3]))
        print(json.dumps(res))
    else:
        raise SystemExit(f"Unknown mode: {mode}")
