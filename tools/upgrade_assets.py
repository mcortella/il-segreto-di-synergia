"""
High-craft upgrade script for Il Segreto di Synergia S.p.A.:
1. Surgical pixel-accurate blink & 4-frame smooth lip-sync directly on Silvia's & Marco's Gemini sprites
   (NO square boxes, NO idle bobbing, NO teleporting arms while speaking!)
2. Rich 96x72 modern pixel-art inventory icons (replacing the tiny 40x30 placeholders)
3. Verification contact sheet so we inspect every single edited face & icon visually.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

PROJ = Path(r"c:\Lavoro\AvventuraGrafica")
ITEMS_DIR = PROJ / "assets" / "items"
MARCO_DIR = PROJ / "assets" / "sprites" / "marco"
SILVIA_DIR = PROJ / "assets" / "sprites" / "silvia"
SCRATCH = Path(r"C:\Users\mcort\.gemini\antigravity\brain\c46fb773-4834-4c64-aed0-0db146f8870c\scratch")
SCRATCH.mkdir(parents=True, exist_ok=True)

OUT = (18, 16, 28, 255)


def px(img, x, y, color):
    img.putpixel((x, y), color)


def upgrade_silvia():
    base = Image.open(SILVIA_DIR / "idle_1.png").convert("RGBA")

    # Exact sampled colors from Silvia's face (verified against silvia_face_zoom.png)
    skin_hi = (244, 200, 166, 255)
    skin_mid = (232, 178, 144, 255)
    skin_sh = (204, 144, 114, 255)
    lid_line = (68, 36, 44, 255)
    lid_skin = (202, 152, 128, 255)
    lip_hi = (224, 96, 86, 255)
    lip_mid = (196, 62, 54, 255)
    lip_dk = (146, 40, 44, 255)
    mouth_in = (74, 20, 30, 255)
    tongue = (182, 74, 78, 255)
    teeth = (246, 236, 228, 255)

    # --- idle_2.png: TRUE natural blink (ZERO bobbing!) ---
    blink = base.copy()
    # Left eye behind glasses: x=30..34, y=22..25
    for x in range(30, 35):
        px(blink, x, 23, lid_skin)
        px(blink, x, 24, lid_line if x in (31, 32, 33) else (136, 94, 86, 255))
        px(blink, x, 25, skin_mid)
    # Right eye behind glasses: x=39..43, y=22..25
    for x in range(39, 44):
        px(blink, x, 23, lid_skin)
        px(blink, x, 24, lid_line if x in (40, 41, 42) else (136, 94, 86, 255))
        px(blink, x, 25, skin_mid)
    blink.save(SILVIA_DIR / "idle_2.png")

    # Helper to restore mouth zone cleanly before sculpting each smooth lip frame
    def clear_mouth(im):
        # Soft skin refill around Silvia's smile (x=33..40, y=31..34)
        for y in range(31, 35):
            for x in range(33, 41):
                if y == 34:
                    px(im, x, y, skin_hi if x in (35, 36, 37) else skin_mid)
                else:
                    px(im, x, y, skin_mid if y <= 32 else skin_hi)

    # --- talk_1.png: slightly parted smile (gentle speaking vowel) ---
    t1 = base.copy()
    clear_mouth(t1)
    # upper lip line
    for x in (33, 34, 35, 36, 37, 38, 39):
        px(t1, x, 31, lip_mid if x in (34, 35, 36, 37, 38) else lip_hi)
    # thin teeth glint
    for x in (35, 36, 37):
        px(t1, x, 32, teeth)
    px(t1, 34, 32, mouth_in)
    px(t1, 38, 32, mouth_in)
    # lower lip
    for x in (34, 35, 36, 37, 38):
        px(t1, x, 33, lip_hi)
    px(t1, 35, 34, skin_sh)
    px(t1, 36, 34, skin_sh)
    px(t1, 37, 34, skin_sh)
    t1.save(SILVIA_DIR / "talk_1.png")

    # --- talk_2.png: open natural talking mouth (clear vowel "A") ---
    t2 = base.copy()
    clear_mouth(t2)
    # upper lip arch
    px(t2, 33, 31, lip_hi)
    for x in (34, 35, 36, 37, 38):
        px(t2, x, 31, lip_dk)
    px(t2, 39, 31, lip_hi)
    # teeth + cavity
    px(t2, 34, 32, mouth_in)
    for x in (35, 36, 37):
        px(t2, x, 32, teeth)
    px(t2, 38, 32, mouth_in)
    # dark open mouth with hint of tongue
    px(t2, 34, 33, lip_dk)
    px(t2, 35, 33, mouth_in)
    px(t2, 36, 33, tongue)
    px(t2, 37, 33, mouth_in)
    px(t2, 38, 33, lip_dk)
    # lower lip contour moved smoothly down 1px
    for x in (34, 35, 36, 37, 38):
        px(t2, x, 34, lip_hi if x in (35, 36, 37) else skin_sh)
    t2.save(SILVIA_DIR / "talk_2.png")

    # --- talk_3.png: rounded "O/E" speaking mouth ---
    t3 = base.copy()
    clear_mouth(t3)
    px(t3, 34, 31, lip_hi)
    for x in (35, 36, 37):
        px(t3, x, 31, lip_mid)
    px(t3, 38, 31, lip_hi)
    px(t3, 34, 32, lip_dk)
    px(t3, 35, 32, mouth_in)
    px(t3, 36, 32, mouth_in)
    px(t3, 37, 32, mouth_in)
    px(t3, 38, 32, lip_dk)
    px(t3, 35, 33, lip_hi)
    px(t3, 36, 33, lip_mid)
    px(t3, 37, 33, lip_hi)
    t3.save(SILVIA_DIR / "talk_3.png")

    # --- talk_4.png: soft closing smile (matches seamlessly into idle_1) ---
    base.save(SILVIA_DIR / "talk_4.png")

    # --- happy.png: warm rosy cheeks + crisp subtle sparkles ---
    happy = base.copy()
    for bx, by in [(31, 29), (32, 29), (41, 29), (42, 29)]:
        r, g, b, a = happy.getpixel((bx, by))
        happy.putpixel((bx, by), (min(255, r + 14), max(0, g - 16), max(0, b - 10), a))
    dh = ImageDraw.Draw(happy)
    for sx, sy in [(21, 16), (56, 14), (60, 29)]:
        dh.point([(sx, sy)], fill=(255, 250, 210, 255))
        dh.point([(sx - 1, sy), (sx + 1, sy), (sx, sy - 1), (sx, sy + 1)], fill=(255, 224, 110, 220))
    happy.save(SILVIA_DIR / "happy.png")

    # --- sip_coffee.png: detailed steaming coffee mug held gracefully ---
    sip = happy.copy()
    ds = ImageDraw.Draw(sip)
    # tiny ceramic mug (shaded)
    ds.rectangle([16, 49, 28, 63], fill=OUT)
    ds.rectangle([17, 50, 27, 62], fill=(238, 240, 244, 255))
    ds.rectangle([23, 50, 27, 62], fill=(184, 194, 206, 255))
    ds.rectangle([17, 54, 27, 58], fill=(56, 152, 152, 255))
    ds.rectangle([18, 50, 26, 51], fill=(88, 44, 18, 255))
    ds.rectangle([14, 52, 16, 60], fill=OUT)
    ds.rectangle([15, 53, 16, 59], fill=(214, 220, 228, 255))
    ds.rectangle([16, 55, 16, 57], fill=(0, 0, 0, 0))
    # soft steam wisps
    for x, y in [(19, 46), (20, 44), (24, 46), (23, 43), (22, 41)]:
        ds.point([(x, y)], fill=(255, 250, 236, 220))
    sip.save(SILVIA_DIR / "sip_coffee.png")

    # --- stamp.png: detailed wooden corporate rubber stamp ---
    st = base.copy()
    dst = ImageDraw.Draw(st)
    dst.rectangle([13, 44, 29, 53], fill=OUT)
    dst.rectangle([14, 45, 28, 49], fill=(166, 108, 62, 255))
    dst.rectangle([14, 49, 28, 52], fill=(198, 46, 58, 255))
    dst.rectangle([18, 39, 24, 45], fill=OUT)
    dst.rectangle([19, 40, 23, 44], fill=(196, 134, 78, 255))
    dst.ellipse([17, 36, 25, 42], fill=OUT)
    dst.ellipse([18, 37, 24, 41], fill=(218, 156, 94, 255))
    st.save(SILVIA_DIR / "stamp.png")
    print("Upgraded Silvia blink + 4 smooth lip-sync frames!")


def upgrade_marco():
    # Keep Marco's Gemini talk_right_1 body (1 arm raised, steady silhouette) for ALL lip-sync frames
    # so there is ZERO jerky teleporting of arms while talking!
    t_body = Image.open(MARCO_DIR / "talk_right_1.png").convert("RGBA")
    idle = Image.open(MARCO_DIR / "idle_right.png").convert("RGBA")

    # Exact mouth coordinates on Marco's talk_right_1 (verified from marco_faces_zoom.png):
    # mouth spans x=45..52, y=21..24
    skin_hi = (232, 184, 146, 255)
    skin_mid = (212, 160, 122, 255)
    beard = (162, 118, 92, 255)
    mouth_dk = (74, 34, 30, 255)
    mouth_in = (108, 48, 42, 255)
    teeth = (238, 224, 212, 255)

    def clear_marco_mouth(im):
        for y in range(21, 25):
            for x in range(45, 52):
                px(im, x, y, beard if y == 24 else skin_mid)

    # Frame 1: Closed gentle smile (sculpted on talk_right_1 body!)
    m_closed = t_body.copy()
    clear_marco_mouth(m_closed)
    for x in (45, 46, 47, 48, 49, 50):
        px(m_closed, x, 22, (148, 96, 74, 255) if x in (46, 47, 48, 49) else beard)
    px(m_closed, 45, 21, (172, 126, 98, 255))
    px(m_closed, 50, 21, (172, 126, 98, 255))
    m_closed.save(MARCO_DIR / "talk_closed.png")

    # Frame 2: Slightly parted teeth smile (original Gemini talk_right_1!)
    t_body.save(MARCO_DIR / "talk_mid.png")

    # Frame 3: Open natural vowel "A" (sculpted on SAME talk_right_1 body!)
    m_open = t_body.copy()
    clear_marco_mouth(m_open)
    for x in (46, 47, 48, 49):
        px(m_open, x, 21, teeth if x in (47, 48) else mouth_dk)
        px(m_open, x, 22, mouth_in if x in (47, 48) else mouth_dk)
    px(m_open, 46, 23, mouth_dk)
    px(m_open, 47, 23, mouth_dk)
    px(m_open, 48, 23, mouth_dk)
    m_open.save(MARCO_DIR / "talk_open.png")

    # Frame 4: Rounded "O" vowel (sculpted on SAME talk_right_1 body!)
    m_oh = t_body.copy()
    clear_marco_mouth(m_oh)
    px(m_oh, 47, 21, mouth_dk)
    px(m_oh, 48, 21, mouth_dk)
    px(m_oh, 47, 22, mouth_in)
    px(m_oh, 48, 22, mouth_dk)
    px(m_oh, 47, 23, mouth_dk)
    px(m_oh, 48, 23, beard)
    m_oh.save(MARCO_DIR / "talk_oh.png")

    # Surgical natural blink on Marco's idle_right.png (eyes at x=43..46 and x=50..53, y=16..18)
    m_blink = idle.copy()
    for ex in (range(43, 47), range(50, 54)):
        for x in ex:
            px(m_blink, x, 16, (186, 134, 102, 255))
            px(m_blink, x, 17, (76, 44, 34, 255))
            px(m_blink, x, 18, skin_mid)
    m_blink.save(MARCO_DIR / "idle_blink_right.png")
    print("Upgraded Marco smooth lip-sync frames on steady body + natural blink!")


def draw_detailed_items():
    """Draw rich 96x72 high-detail pixel-art icons with dithering, specular highlights & crisp outlines."""
    W, H = 96, 72

    def new():
        return Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # 1. Tazza Aziendale ("World's Okayest Dev") — 96x72
    im = new()
    d = ImageDraw.Draw(im)
    # Soft drop shadow
    d.ellipse([20, 57, 74, 67], fill=(10, 12, 20, 90))
    # Handle (outer dark + ceramic body + inner hole)
    d.rounded_rectangle([58, 22, 82, 50], radius=10, fill=OUT)
    d.rounded_rectangle([58, 25, 78, 47], radius=8, fill=(212, 220, 228, 255))
    d.rounded_rectangle([60, 28, 74, 44], radius=6, fill=(142, 156, 172, 255))
    d.rounded_rectangle([62, 30, 72, 42], radius=5, fill=(0, 0, 0, 0))
    # Mug body
    d.rounded_rectangle([20, 10, 66, 62], radius=6, fill=OUT)
    d.rounded_rectangle([23, 13, 63, 59], radius=4, fill=(236, 240, 244, 255))
    # Right side cel-shading
    d.rectangle([49, 16, 63, 58], fill=(182, 194, 208, 255))
    d.rectangle([57, 16, 63, 58], fill=(148, 162, 178, 255))
    # Bold teal graphic band
    d.rectangle([23, 29, 63, 45], fill=(42, 138, 142, 255))
    d.rectangle([49, 29, 63, 45], fill=(28, 102, 108, 255))
    # Cute pixel "OK DEV" emblem
    d.ellipse([27, 32, 37, 42], fill=(255, 214, 102, 255), outline=(22, 38, 44, 255), width=1)
    d.point([(30, 35), (34, 35)], fill=(22, 38, 44, 255))
    d.line([(30, 39), (34, 39)], fill=(22, 38, 44, 255), width=1)
    d.rectangle([41, 34, 43, 40], fill=(248, 244, 224, 255))
    d.rectangle([45, 34, 48, 35], fill=(248, 244, 224, 255))
    d.rectangle([45, 39, 48, 40], fill=(248, 244, 224, 255))
    d.rectangle([45, 34, 46, 40], fill=(248, 244, 224, 255))
    d.rectangle([51, 34, 53, 40], fill=(224, 232, 236, 255))
    d.rectangle([54, 36, 56, 38], fill=(224, 232, 236, 255))
    # Rim & empty interior
    d.ellipse([20, 9, 66, 21], fill=OUT)
    d.ellipse([23, 11, 63, 19], fill=(248, 250, 252, 255))
    d.ellipse([27, 12, 59, 18], fill=(120, 132, 148, 255))
    d.ellipse([30, 13, 56, 17], fill=(78, 88, 104, 255))
    # Specular highlight bar
    d.rectangle([26, 21, 29, 55], fill=(255, 255, 255, 240))
    d.rectangle([31, 22, 32, 28], fill=(255, 255, 255, 190))
    im.save(ITEMS_DIR / "tazza.png")

    # 2. Cialda Monorigine (golden luxury espresso pod) — 96x72
    im = new()
    d = ImageDraw.Draw(im)
    d.ellipse([18, 49, 78, 63], fill=(10, 12, 20, 90))
    # Foil flange base
    d.ellipse([12, 26, 84, 58], fill=OUT)
    d.ellipse([15, 28, 81, 56], fill=(186, 128, 30, 255))
    d.ellipse([17, 29, 79, 53], fill=(244, 194, 68, 255))
    # Raised golden dome
    d.polygon([(22, 42), (30, 16), (66, 16), (74, 42)], fill=OUT)
    d.polygon([(25, 41), (32, 18), (64, 18), (71, 41)], fill=(212, 148, 34, 255))
    d.polygon([(28, 40), (34, 20), (58, 20), (54, 40)], fill=(250, 204, 78, 255))
    # Top cap ellipse
    d.ellipse([28, 12, 68, 26], fill=OUT)
    d.ellipse([30, 14, 66, 24], fill=(255, 226, 124, 255))
    d.ellipse([35, 15, 61, 21], fill=(255, 244, 186, 255))
    # Decorative espresso ring emblem
    d.ellipse([38, 27, 58, 38], outline=(128, 72, 18, 255), width=2)
    d.rectangle([42, 31, 54, 34], fill=(142, 82, 20, 255))
    # Shimmer sparkles
    for sx, sy, sz in [(14, 16, 4), (78, 12, 5), (82, 34, 3)]:
        d.line([(sx - sz, sy), (sx + sz, sy)], fill=(255, 248, 190, 255), width=2)
        d.line([(sx, sy - sz), (sx, sy + sz)], fill=(255, 248, 190, 255), width=2)
        d.rectangle([sx - 1, sy - 1, sx + 1, sy + 1], fill=(255, 255, 255, 255))
    im.save(ITEMS_DIR / "cialda.png")

    # 3. Caffè Bollente (rich steaming mug with crema & aroma swirls) — 96x72
    im = Image.open(ITEMS_DIR / "tazza.png").copy()
    d = ImageDraw.Draw(im)
    # Rich espresso crema inside rim
    d.ellipse([27, 12, 59, 18], fill=(66, 32, 14, 255))
    d.ellipse([31, 13, 55, 17], fill=(138, 78, 36, 255))
    d.ellipse([36, 13, 49, 16], fill=(192, 126, 66, 255))
    # Delicate curling steam plumes
    for base_x, shift in [(32, 0), (44, 2), (55, -1)]:
        pts = [(base_x, 11), (base_x + 2, 8), (base_x - 1, 5), (base_x + 1 + shift, 2)]
        for i, (sx, sy) in enumerate(pts):
            alpha = 230 - i * 40
            d.ellipse([sx - 2, sy - 1, sx + 2, sy + 2], fill=(255, 248, 232, alpha))
    im.save(ITEMS_DIR / "caffe.png")

    # 4. Modulo B-27 (detailed bureaucratic paper form with seal & header) — 96x72
    im = new()
    d = ImageDraw.Draw(im)
    d.polygon([(22, 66), (78, 66), (81, 69), (25, 69)], fill=(10, 12, 20, 90))
    # slight stacked sheet behind
    d.rectangle([23, 5, 77, 63], fill=OUT)
    d.rectangle([25, 7, 75, 61], fill=(214, 208, 188, 255))
    # front sheet
    d.rectangle([18, 8, 72, 66], fill=OUT)
    d.rectangle([21, 11, 69, 63], fill=(246, 240, 222, 255))
    # Header banner
    d.rectangle([24, 14, 66, 23], fill=(42, 66, 114, 255))
    d.rectangle([28, 17, 50, 20], fill=(255, 224, 122, 255))
    d.rectangle([54, 16, 63, 21], fill=(208, 56, 66, 255))
    # crisp form text lines & checkboxes
    for idx, y in enumerate([28, 34, 40, 46, 52]):
        d.rectangle([25, y, 29, y + 3], outline=(76, 86, 108, 255), fill=(255, 255, 255, 255))
        if idx in (0, 2):
            d.line([(26, y + 1), (28, y + 3)], fill=(196, 48, 58, 255), width=1)
        lw = 62 if idx % 2 == 0 else 56
        if idx == 4:
            lw = 44
        d.rectangle([33, y + 1, lw, y + 2], fill=(92, 102, 124, 255))
    # Official red stamp circle
    d.ellipse([48, 44, 66, 61], outline=(204, 48, 58, 255), width=2)
    d.ellipse([51, 47, 63, 58], outline=(204, 48, 58, 180), width=1)
    d.line([(53, 53), (61, 51)], fill=(204, 48, 58, 255), width=2)
    # curled corner fold
    d.polygon([(59, 63), (69, 63), (69, 53)], fill=(198, 190, 168, 255))
    im.save(ITEMS_DIR / "modulo_b27.png")

    # 5. Token USB "PROD" (sleek crimson armored security key with LED & keyring) — 96x72
    im = new()
    d = ImageDraw.Draw(im)
    d.ellipse([12, 50, 84, 60], fill=(10, 12, 20, 90))
    # Keyring
    d.ellipse([72, 26, 90, 44], outline=OUT, width=4)
    d.ellipse([74, 28, 88, 42], outline=(196, 206, 218, 255), width=2)
    # Metal USB connector
    d.rectangle([8, 24, 30, 46], fill=OUT)
    d.rectangle([11, 27, 27, 43], fill=(208, 216, 226, 255))
    d.rectangle([11, 35, 27, 43], fill=(154, 166, 180, 255))
    d.rectangle([15, 30, 22, 33], fill=(48, 54, 68, 255))
    d.rectangle([15, 37, 22, 40], fill=(48, 54, 68, 255))
    # Armored crimson body
    d.rounded_rectangle([26, 18, 76, 52], radius=7, fill=OUT)
    d.rounded_rectangle([29, 21, 73, 49], radius=5, fill=(198, 36, 54, 255))
    d.rounded_rectangle([29, 21, 73, 31], radius=4, fill=(240, 84, 96, 255))
    d.rounded_rectangle([29, 41, 73, 49], radius=3, fill=(138, 22, 38, 255))
    # Recessed black security stripe & "PROD" pips
    d.rectangle([34, 28, 58, 42], fill=(28, 24, 34, 255))
    for lx in (37, 42, 47, 52):
        d.rectangle([lx, 32, lx + 3, 38], fill=(255, 224, 122, 255))
    # Glowing cyan LED beacon
    d.ellipse([60, 28, 71, 42], fill=(24, 68, 86, 255))
    d.ellipse([62, 30, 69, 40], fill=(82, 238, 255, 255))
    d.ellipse([64, 32, 67, 35], fill=(230, 255, 255, 255))
    im.save(ITEMS_DIR / "token_usb.png")

    # 6. Post-it Password (crisp yellow sticky note with pin & handwriting) — 96x72
    im = new()
    d = ImageDraw.Draw(im)
    d.polygon([(22, 64), (78, 64), (78, 68), (24, 68)], fill=(10, 12, 20, 90))
    # Sticky note body
    d.rectangle([20, 8, 76, 64], fill=OUT)
    d.rectangle([23, 11, 73, 61], fill=(252, 226, 92, 255))
    # Darker adhesive top strip
    d.rectangle([23, 11, 73, 21], fill=(234, 188, 46, 255))
    # Curled bottom-right corner
    d.polygon([(58, 61), (73, 61), (73, 46)], fill=(208, 162, 34, 255))
    d.polygon([(58, 61), (62, 49), (73, 46)], fill=(255, 240, 148, 255))
    # Red thumbtack pushpin
    d.ellipse([43, 6, 54, 17], fill=OUT)
    d.ellipse([45, 8, 52, 15], fill=(224, 52, 64, 255))
    d.point([(47, 10), (48, 10)], fill=(255, 198, 202, 255))
    # Bold handwritten password scribbles
    d.rectangle([29, 26, 54, 29], fill=(48, 52, 68, 255))
    d.rectangle([29, 34, 67, 38], fill=(184, 38, 48, 255))
    d.rectangle([29, 43, 58, 46], fill=(48, 52, 68, 255))
    d.line([(30, 52), (52, 51)], fill=(96, 86, 52, 255), width=2)
    im.save(ITEMS_DIR / "postit_password.png")

    # 7. Caramella Welfare (shiny mint candy wrapper with crisp highlights) — 96x72
    im = new()
    d = ImageDraw.Draw(im)
    d.ellipse([18, 52, 78, 62], fill=(10, 12, 20, 80))
    # Twisted foil wings
    d.polygon([(8, 22), (28, 30), (28, 42), (8, 50)], fill=OUT)
    d.polygon([(11, 25), (26, 31), (26, 41), (11, 47)], fill=(198, 238, 248, 255))
    d.line([(12, 31), (25, 34)], fill=(118, 178, 194, 255), width=2)
    d.line([(12, 42), (25, 39)], fill=(118, 178, 194, 255), width=2)

    d.polygon([(88, 22), (68, 30), (68, 42), (88, 50)], fill=OUT)
    d.polygon([(85, 25), (70, 31), (70, 41), (85, 47)], fill=(198, 238, 248, 255))
    d.line([(84, 31), (71, 34)], fill=(118, 178, 194, 255), width=2)
    d.line([(84, 42), (71, 39)], fill=(118, 178, 194, 255), width=2)
    # Center candy oval
    d.ellipse([24, 16, 72, 56], fill=OUT)
    d.ellipse([27, 19, 69, 53], fill=(64, 198, 184, 255))
    d.ellipse([30, 21, 66, 45], fill=(122, 232, 218, 255))
    # Mint diagonal glossy stripes
    d.line([(36, 20), (56, 51)], fill=(238, 255, 252, 235), width=4)
    d.line([(50, 20), (65, 44)], fill=(238, 255, 252, 180), width=2)
    # Specular sparkle
    d.ellipse([36, 24, 45, 30], fill=(255, 255, 255, 230))
    im.save(ITEMS_DIR / "caramella.png")
    print("Built all 7 crisp 96x72 high-detail pixel-art icons!")


def build_preview():
    # Side-by-side zoomed Silvia & Marco lip-sync + blink sheet
    p = Image.new("RGBA", (620, 440), (26, 34, 46, 255))
    d = ImageDraw.Draw(p)
    s_names = ["idle_1", "idle_2", "talk_1", "talk_2", "talk_3"]
    for i, n in enumerate(s_names):
        im = Image.open(SILVIA_DIR / f"{n}.png").convert("RGBA")
        bg = Image.new("RGBA", im.size, (34, 44, 58, 255))
        bg.alpha_composite(im)
        z = bg.crop((24, 14, 52, 40)).resize((112, 104), Image.Resampling.NEAREST)
        p.paste(z, (10 + i * 120, 18))
        d.text((14 + i * 120, 4), f"silvia/{n}", fill=(255, 180, 210))

    m_names = ["idle_right", "idle_blink_right", "talk_closed", "talk_mid", "talk_open"]
    for i, n in enumerate(m_names):
        im = Image.open(MARCO_DIR / f"{n}.png").convert("RGBA")
        bg = Image.new("RGBA", im.size, (34, 44, 58, 255))
        bg.alpha_composite(im)
        z = bg.crop((34, 8, 60, 32)).resize((112, 104), Image.Resampling.NEAREST)
        p.paste(z, (10 + i * 120, 148))
        d.text((14 + i * 120, 134), f"m/{n}", fill=(255, 232, 140))

    # Row of 7 new 96x72 icons!
    items = ["tazza", "cialda", "caffe", "modulo_b27", "token_usb", "postit_password", "caramella"]
    for i, it in enumerate(items):
        im = Image.open(ITEMS_DIR / f"{it}.png").convert("RGBA")
        bx = 10 + (i % 4) * 145
        by = 278 + (i // 4) * 80
        d.rectangle([bx, by, bx + 98, by + 74], fill=(16, 20, 34, 255), outline=(72, 92, 128, 255))
        p.alpha_composite(im, (bx + 1, by + 1))
        d.text((bx + 2, by + 59), it[:12], fill=(190, 230, 240))

    p.save(SCRATCH / "upgrade_preview.png")
    print("Saved upgrade_preview.png!")


if __name__ == "__main__":
    upgrade_silvia()
    upgrade_marco()
    draw_detailed_items()
    build_preview()
