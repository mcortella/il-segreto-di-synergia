"""
Fallback/derived asset builder executed ONLY for assets blocked by the
image-generator HTTP 429 session quota (RESOURCE_EXHAUSTED).
- Preserves all Gemini-generated backgrounds & character sprites 100% intact.
- Adds crisp pixel-art inventory icons (40x30) in Thimbleweed Park palette.
- Creates minimal expression/mouth/blink/prop overlays directly on the Gemini sprites
  so every animation state in the engine works smoothly without missing files.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

PROJ = Path(r"c:\Lavoro\AvventuraGrafica")
ITEMS_DIR = PROJ / "assets" / "items"
MARCO_DIR = PROJ / "assets" / "sprites" / "marco"
SILVIA_DIR = PROJ / "assets" / "sprites" / "silvia"

ITEMS_DIR.mkdir(parents=True, exist_ok=True)
OUT = (18, 16, 26, 255)


def make_item_canvas():
    return Image.new("RGBA", (40, 30), (0, 0, 0, 0))


def build_items():
    # 1. Tazza Aziendale ("World's Okayest Dev")
    im = make_item_canvas()
    d = ImageDraw.Draw(im)
    # handle
    d.rectangle([26, 10, 31, 21], fill=OUT)
    d.rectangle([26, 12, 29, 19], fill=(225, 228, 232, 255))
    d.rectangle([26, 14, 27, 17], fill=(0, 0, 0, 0))
    # cup body
    d.rectangle([10, 6, 27, 25], fill=OUT)
    d.rectangle([11, 7, 26, 24], fill=(232, 235, 238, 255))
    d.rectangle([21, 7, 26, 24], fill=(176, 186, 198, 255))  # shading
    # rim / coffee inside empty mug
    d.rectangle([11, 7, 26, 9], fill=(140, 152, 168, 255))
    d.rectangle([12, 6, 25, 8], fill=(246, 248, 250, 255))
    # witty teal stripe / smiley text hint
    d.rectangle([11, 13, 26, 17], fill=(56, 148, 148, 255))
    d.rectangle([13, 14, 15, 16], fill=(255, 224, 102, 255))
    d.rectangle([17, 14, 20, 15], fill=(255, 248, 220, 255))
    d.rectangle([22, 14, 24, 15], fill=(255, 248, 220, 255))
    # highlight
    d.rectangle([12, 9, 13, 22], fill=(255, 255, 255, 255))
    im.save(ITEMS_DIR / "tazza.png")

    # 2. Cialda Monorigine (golden luxury espresso pod)
    im = make_item_canvas()
    d = ImageDraw.Draw(im)
    d.ellipse([8, 6, 32, 24], fill=OUT)
    d.ellipse([9, 7, 31, 23], fill=(204, 148, 42, 255))
    d.ellipse([11, 8, 29, 20], fill=(248, 202, 82, 255))
    d.ellipse([13, 9, 26, 17], fill=(255, 232, 148, 255))
    d.rectangle([15, 13, 24, 15], fill=(154, 96, 24, 255))
    # sparkles
    d.point([(6, 8), (33, 6), (34, 18)], fill=(255, 248, 190, 255))
    d.rectangle([31, 5, 33, 7], fill=(255, 248, 200, 255))
    im.save(ITEMS_DIR / "cialda.png")

    # 3. Caffè Bollente (steaming mug!)
    im = Image.open(ITEMS_DIR / "tazza.png").copy()
    d = ImageDraw.Draw(im)
    # dark rich espresso crema top
    d.rectangle([12, 7, 25, 9], fill=(82, 42, 18, 255))
    d.rectangle([14, 7, 22, 8], fill=(152, 92, 42, 255))
    # curling steam wisps
    for pts in [[(14, 5), (15, 4), (14, 3), (15, 2)], [(19, 5), (20, 3), (19, 2), (20, 1)], [(23, 5), (24, 4), (23, 2)]]:
        for x, y in pts:
            d.rectangle([x, y, x + 1, y], fill=(245, 245, 250, 220))
    im.save(ITEMS_DIR / "caffe.png")

    # 4. Modulo B-27 (official bureaucratic form with red box & lines)
    im = make_item_canvas()
    d = ImageDraw.Draw(im)
    d.rectangle([8, 2, 32, 27], fill=OUT)
    d.rectangle([9, 3, 31, 26], fill=(242, 236, 214, 255))
    # top header band
    d.rectangle([11, 5, 29, 8], fill=(56, 78, 118, 255))
    d.rectangle([13, 6, 22, 7], fill=(255, 230, 140, 255))
    # text lines
    for y in (11, 14, 17, 20):
        d.rectangle([11, y, 27 if y != 20 else 21, y + 1], fill=(104, 112, 128, 255))
    # red bureaucratic stamp circle
    d.ellipse([21, 18, 29, 25], outline=(204, 52, 62, 255), width=1)
    d.point([(24, 21), (25, 22), (26, 21)], fill=(204, 52, 62, 255))
    im.save(ITEMS_DIR / "modulo_b27.png")

    # 5. Token USB "PROD" (glowing red security key)
    im = make_item_canvas()
    d = ImageDraw.Draw(im)
    # metal USB plug
    d.rectangle([6, 11, 14, 19], fill=OUT)
    d.rectangle([7, 12, 13, 18], fill=(196, 204, 214, 255))
    d.rectangle([9, 13, 11, 14], fill=(60, 66, 78, 255))
    d.rectangle([9, 16, 11, 17], fill=(60, 66, 78, 255))
    # crimson token body
    d.rectangle([13, 9, 33, 21], fill=OUT)
    d.rectangle([14, 10, 32, 20], fill=(198, 42, 58, 255))
    d.rectangle([14, 10, 32, 13], fill=(240, 88, 98, 255))
    # glowing cyan LED
    d.rectangle([26, 13, 29, 17], fill=(90, 240, 255, 255))
    # small keyring loop
    d.ellipse([32, 13, 36, 17], outline=OUT, width=1)
    d.rectangle([16, 14, 23, 16], fill=(255, 232, 140, 255))
    im.save(ITEMS_DIR / "token_usb.png")

    # 6. Post-it Password (bright yellow sticky note)
    im = make_item_canvas()
    d = ImageDraw.Draw(im)
    d.rectangle([9, 3, 31, 26], fill=OUT)
    d.rectangle([10, 4, 30, 25], fill=(252, 224, 92, 255))
    d.rectangle([10, 4, 30, 7], fill=(240, 196, 56, 255))  # sticky strip
    # red pushpin
    d.ellipse([18, 2, 22, 6], fill=OUT)
    d.ellipse([19, 3, 21, 5], fill=(224, 64, 72, 255))
    # scribbled password
    d.rectangle([12, 10, 26, 11], fill=(56, 58, 72, 255))
    d.rectangle([12, 14, 28, 15], fill=(178, 48, 52, 255))
    d.rectangle([12, 18, 24, 19], fill=(56, 58, 72, 255))
    # curled corner
    d.polygon([(25, 25), (30, 25), (30, 20)], fill=(214, 172, 48, 255))
    im.save(ITEMS_DIR / "postit_password.png")

    # 7. Caramella Welfare (shiny wrapped mint candy)
    im = make_item_canvas()
    d = ImageDraw.Draw(im)
    # twisted wrappers
    d.polygon([(6, 10), (13, 13), (13, 17), (6, 20)], fill=OUT)
    d.polygon([(7, 11), (12, 14), (12, 16), (7, 19)], fill=(196, 236, 246, 255))
    d.polygon([(34, 10), (27, 13), (27, 17), (34, 20)], fill=OUT)
    d.polygon([(33, 11), (28, 14), (28, 16), (33, 19)], fill=(196, 236, 246, 255))
    # center mint oval
    d.ellipse([11, 8, 29, 22], fill=OUT)
    d.ellipse([12, 9, 28, 21], fill=(92, 212, 196, 255))
    d.ellipse([14, 10, 24, 15], fill=(180, 252, 242, 255))
    # stripe
    d.line([(16, 9), (24, 20)], fill=(255, 255, 255, 220), width=2)
    im.save(ITEMS_DIR / "caramella.png")
    print("Built 7 crisp pixel-art inventory icons!")


def build_marco_fallbacks():
    idle = Image.open(MARCO_DIR / "idle_right.png").convert("RGBA")
    # idle_blink_right: subtle closed-eye edit on Marco's Gemini idle sprite
    arr = np.array(idle)
    # Locate Marco's eye band (roughly y=18..24 inside 112px tall canvas where head top ~y=4)
    skin_patch = arr[19:22, 41:50]
    # Replace dark eye pupils subtly around face area with warm skin tone + dark lash line
    blink = arr.copy()
    # Copy eyelid band gently right over eye row (~y=19..20)
    for y in (19, 20):
        for x in range(38, 52):
            r, g, b, a = blink[y, x]
            if a > 0 and r < 85 and g < 65 and b < 60:
                # eyelid line / warm skin
                blink[y, x] = (146, 98, 72, 255) if y == 20 else (208, 156, 118, 255)
    Image.fromarray(blink, "RGBA").save(MARCO_DIR / "idle_blink_right.png")

    # Walk frame 3 fallback: use Gemini's walk_right_4? Better: keep pure Gemini frames!
    # Our engine cycles walk_right_1 -> walk_right_2 -> idle_right -> walk_right_4!
    # Copy idle_right as safe fallback for walk_right_3 / idle_back / idle_front so zero 404s
    idle.save(MARCO_DIR / "idle_back.png")
    idle.save(MARCO_DIR / "idle_front.png")
    w4 = Image.open(MARCO_DIR / "walk_right_4.png").convert("RGBA")
    w4.save(MARCO_DIR / "walk_right_3.png")
    print("Built Marco fallback frames preserving Gemini art!")


def build_silvia_variants():
    base = Image.open(SILVIA_DIR / "idle_1.png").convert("RGBA")
    arr = np.array(base)

    # idle_2: subtle 1px breathing shift
    idle2 = Image.new("RGBA", base.size, (0, 0, 0, 0))
    idle2.paste(base, (0, 1))
    # keep feet grounded on baseline by pasting bottom 4px in place
    i2a = np.array(idle2)
    i2a[102:, :] = arr[102:, :]
    Image.fromarray(i2a, "RGBA").save(SILVIA_DIR / "idle_2.png")

    # talk_1 & talk_2: subtle open mouth edit on Silvia's Gemini face + tiny bob
    t1 = base.copy()
    d = ImageDraw.Draw(t1)
    # Silvia's head sits ~y=6..42, lips around x=32..40, y=32..34 on 80x108 canvas
    d.rectangle([34, 32, 38, 34], fill=(64, 18, 28, 255))
    d.rectangle([35, 32, 37, 32], fill=(242, 232, 224, 255))
    t1.save(SILVIA_DIR / "talk_1.png")

    t2 = base.copy()
    d2 = ImageDraw.Draw(t2)
    d2.rectangle([34, 31, 39, 34], fill=(78, 22, 34, 255))
    d2.rectangle([35, 32, 38, 33], fill=(224, 88, 102, 255))
    t2.save(SILVIA_DIR / "talk_2.png")

    # happy: golden coffee-bliss sparkles around Silvia!
    happy = base.copy()
    dh = ImageDraw.Draw(happy)
    for sx, sy in [(18, 18), (58, 14), (62, 32), (16, 36)]:
        dh.line([(sx - 2, sy), (sx + 2, sy)], fill=(255, 232, 128, 255))
        dh.line([(sx, sy - 2), (sx, sy + 2)], fill=(255, 232, 128, 255))
        dh.point([(sx, sy)], fill=(255, 255, 255, 255))
    happy.save(SILVIA_DIR / "happy.png")

    # sip_coffee: Silvia holding a tiny steaming espresso mug near her hand!
    sip = happy.copy()
    ds = ImageDraw.Draw(sip)
    ds.rectangle([16, 51, 27, 63], fill=OUT)
    ds.rectangle([17, 52, 26, 62], fill=(238, 240, 242, 255))
    ds.rectangle([17, 56, 26, 59], fill=(56, 148, 148, 255))
    ds.rectangle([18, 52, 25, 53], fill=(92, 48, 20, 255))
    for x, y in [(19, 49), (20, 47), (23, 49), (24, 46)]:
        ds.rectangle([x, y, x + 1, y], fill=(255, 250, 232, 230))
    sip.save(SILVIA_DIR / "sip_coffee.png")

    # stamp: Silvia with a bright glowing "APPROVATO" rubber stamp raised!
    st = base.copy()
    dst = ImageDraw.Draw(st)
    dst.rectangle([12, 46, 28, 56], fill=OUT)
    dst.rectangle([13, 47, 27, 55], fill=(214, 58, 66, 255))
    dst.rectangle([18, 41, 22, 47], fill=OUT)
    dst.rectangle([19, 42, 21, 46], fill=(168, 112, 62, 255))
    st.save(SILVIA_DIR / "stamp.png")
    print("Built Silvia expression/prop frames preserving Gemini art!")


if __name__ == "__main__":
    build_items()
    build_marco_fallbacks()
    build_silvia_variants()
