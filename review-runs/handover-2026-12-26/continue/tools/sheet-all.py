# python3 sheet-all.py <kept folder of one build> <from> <to> <out.png>   one row per problem: its title, the source and the build around its first place
import sys, json
from PIL import Image, ImageDraw, ImageFont
d, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
r = json.load(open(d + '/review.json')); S = Image.open(d + '/source.png').convert('RGB'); B = Image.open(d + '/build.png').convert('RGB')
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13); W, H = 640, 150
rows = r['findings'][a - 1:b]; o = Image.new('RGB', (W * 2 + 30, len(rows) * (H + 42) + 4), (40, 40, 40)); dr = ImageDraw.Draw(o)
def crop(im, box, at):
    if not box: return
    x, y, w, h = box; pad = max(24, 0.25 * max(w, h) if max(w, h) < 400 else 20); x0, y0, x1, y1 = x - pad, y - pad, x + w + pad, y + h + pad
    if (x1 - x0) / (y1 - y0) < W / H: c = (x0 + x1) / 2; half = (y1 - y0) * W / H / 2; x0, x1 = c - half, c + half
    x0, x1 = max(0, x0), min(im.width, x1); y0, y1 = max(0, y0), min(im.height, y1)
    if x1 <= x0 or y1 <= y0: return
    k = min(W / (x1 - x0), H / (y1 - y0)); p = im.crop((int(x0), int(y0), int(x1), int(y1))).resize((max(1, int((x1 - x0) * k)), max(1, int((y1 - y0) * k))), Image.LANCZOS)
    o.paste(p, at); dr.rectangle([at[0] + (x - x0) * k, at[1] + (y - y0) * k, at[0] + (x + w - x0) * k, at[1] + (y + h - y0) * k], outline=(255, 0, 255))
for i, p in enumerate(rows):
    y = i * (H + 42) + 4; pl = (p.get('places') or [{}])[0]
    dr.text((6, y), f"{a + i}. {p.get('titleFull') or p['title']}"[:170], font=f, fill=(255, 255, 255)); dr.text((6, y + 17), f"{p['count']} pl +{p['alsoFixes']}  {pl.get('section')}  {pl.get('sample')}  S {pl.get('sourceBox')}  B {pl.get('buildBox')}"[:190], font=f, fill=(255, 220, 120))
    crop(S, pl.get('sourceBox'), (6, y + 36)); crop(B, pl.get('buildBox'), (W + 20, y + 36))
o.save(out); print(o.size, len(rows))
