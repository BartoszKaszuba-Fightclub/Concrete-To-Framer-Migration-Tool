# python3 unreported.py <pairs.json> <source.png> <build.png> <out prefix> [limit]
# Visible differences that no failed check of the review explains. The page is cut into blocks of 8 x 8 px. Each block belongs to
# the smallest item on it, and is compared with the place in the build where the partner of that item stands.
import sys, json
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
d = json.load(open(sys.argv[1])); S = Image.open(sys.argv[2]).convert('RGB'); B = Image.open(sys.argv[3]).convert('RGB'); LIMIT = float(sys.argv[5]) if len(sys.argv) > 5 else 14
N = 8; pair = dict(map(tuple, d['pairs'])); back = {v: k for k, v in pair.items()}; s, b = d['s'], d['b']; failed = {int(k): v for k, v in d['failed'].items()}; W, H = S.width // N, S.height // N
Sb, Bb = S.filter(ImageFilter.GaussianBlur(1.2)), B.filter(ImageFilter.GaussianBlur(1.2))
LOOK = {'box-there', 'fill', 'gradient', 'opacity', 'shadow', 'graphic-right', 'graphic-there'}  # a failure that changes the ground under other things
area = lambda x: x['box'][2] * x['box'][3]
def blocks(box, pad=0): x, y, w, h = box; return [int(x // N) - pad, int(y // N) - pad, int((x + w - 0.01) // N) + pad, int((y + h - 0.01) // N) + pad]
def shift(o):
    if o > 0: a, c = s[o - 1]['box'], b[pair[o - 1]]['box']; return round(c[0]) - round(a[0]), round(c[1]) - round(a[1])
    f = d['frames'][d['sections'][-o - 1]['id']]['offset']; return round(f[0]), round(f[1])
owner = Image.new('I', (W, H), 0); od = ImageDraw.Draw(owner); ground = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(ground)
for k, sec in enumerate(d['sections']):
    f = d['frames'].get(sec['id']) or {}
    if f.get('offset') is not None and (not d['scope'] or sec['id'] in d['scope']): od.rectangle(blocks(sec['box']), fill=-(k + 1))
FAR = 10 ** 6
for x in sorted([x for x in s if x['shown'] > 0.02 and not x['outside']], key=lambda x: -area(x)):
    if d['scope'] and x['section'] not in d['scope']: continue
    i = x['i']; bad = i not in pair or i in failed or x['fixed']
    od.rectangle(blocks(x['box']), fill=(i + 1) + (FAR if bad else 0))
    # what stands on a ground that is reported as wrong looks different for that reason; a right ground on top takes that away
    if x['kind'] != 'text': gd.rectangle(blocks(x['box']), fill=1 if (i not in pair or LOOK & set(failed.get(i, []))) else (0 if x['kind'] == 'box' and x['name'] != 'line' else ground.getpixel((max(0, min(W - 1, blocks(x['box'])[0])), max(0, min(H - 1, blocks(x['box'])[1]))))))
own, gr = owner.load(), ground.load(); groups = {}
for y in range(H):
    for x in range(W):
        o = own[x, y]
        if o and o < FAR and not gr[x, y]: groups.setdefault(o, []).append((x, y))
# the build items by area, to find what stands at a place of the build
bitems = [x for x in b if x['shown'] > 0.02 and not x['outside']]
moved = Image.new('I', (B.width // N + 2, B.height // N + 2), 0); md = ImageDraw.Draw(moved)
for x in sorted(bitems, key=lambda x: -area(x)): md.rectangle(blocks(x['box'], 0 if x['kind'] == 'box' else 1), fill=x['i'] + 1)
mv = moved.load(); un = {}; total = 0
for o, cells in groups.items():
    sh = shift(o); me = s[o - 1] if o > 0 else None
    x0, y0, x1, y1 = min(c[0] for c in cells) * N, min(c[1] for c in cells) * N, max(c[0] for c in cells) * N + N, max(c[1] for c in cells) * N + N
    a = Sb.crop((x0, y0, x1, y1)); best = None; far = 2 if me and me['kind'] == 'text' else 1
    for ex, ey in [(p, q) for p in range(-far, far + 1) for q in range(-far, far + 1) if abs(p) + abs(q) <= far]:
        c = Bb.crop((x0 + sh[0] + ex, y0 + sh[1] + ey, x1 + sh[0] + ex, y1 + sh[1] + ey)); r, g, bl = ImageChops.difference(a, c).split(); m = ImageChops.lighter(ImageChops.lighter(r, g), bl).resize((a.width // N, a.height // N), Image.BOX); best = m if best is None else ImageChops.darker(best, m)
    px = best.load(); frame = d['frames'][d['sections'][-o - 1]['id']].get('box') if o < 0 else None
    for (cx, cy) in cells:
        v = px[cx - x0 // N, cy - y0 // N]
        if v < LIMIT: continue
        total += 1; bx, by = (cx * N + 4 + sh[0]), (cy * N + 4 + sh[1])
        if bx < 4 or by < 4 or bx >= B.width - 4 or by >= B.height - 4: continue
        if frame and not (frame[1] + 8 <= by <= frame[1] + frame[3] - 8): continue
        t = mv[bx // N, by // N]
        if t:
            q = b[t - 1]; mine = pair[o - 1] if o > 0 else None
            if q['i'] != mine:
                if q['i'] in back:
                    e = back[q['i']]; es = shift(e + 1)
                    if e in failed or abs(es[0] - sh[0]) > 1 or abs(es[1] - sh[1]) > 1: continue   # another thing stands here now; it is compared at its own place
                elif q['i'] in d['extra']: continue
        un[(cx, cy)] = v
seen, clusters = set(), []
for k in un:
    if k in seen: continue
    st, c = [k], []; seen.add(k)
    while st:
        p = st.pop(); c.append(p)
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                q = (p[0] + dx, p[1] + dy)
                if q in un and q not in seen: seen.add(q); st.append(q)
    clusters.append(c)
clusters = sorted([c for c in clusters if len(c) >= 2], key=lambda c: -sum(un[p] for p in c))
print(f"blocks {W*H}, compared {sum(map(len, groups.values()))}, different {total}, not explained {len(un)}, places {len(clusters)}")
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); RW, RH, PER = 480, 100, 20
for page in range(0, max(1, len(clusters)), PER):
    rows = clusters[page:page + PER]; im0 = Image.new('RGB', (RW * 2 + 24, max(1, len(rows)) * (RH + 20)), (40, 40, 40)); dr = ImageDraw.Draw(im0)
    for i, c in enumerate(rows):
        x0, y0, x1, y1 = min(p[0] for p in c) * N, min(p[1] for p in c) * N, max(p[0] for p in c) * N + N, max(p[1] for p in c) * N + N
        ow = own[c[0]]; sh = shift(ow); me = s[ow - 1] if ow > 0 else {'i': 'section ' + d['sections'][-ow - 1]['id'], 'kind': '', 'name': ''}
        t = f"{page+i+1}. [{x0},{y0},{x1-x0},{y1-y0}] {len(c)} blocks, mean {sum(un[p] for p in c)/len(c):.0f}, s{me['i']} {me['kind']} {me['name'][:36]} shift {sh}"; print(t)
        pad = 24; bx = [max(0, x0 - pad), max(0, y0 - pad), min(S.width, x1 + pad), min(S.height, y1 + pad)]; k = min(RW / (bx[2] - bx[0]), RH / (bx[3] - bx[1]), 4)
        dr.text((4, i * (RH + 20) + 2), t, font=f, fill=(255, 255, 255))
        for j, (im, off) in enumerate(((S, (0, 0)), (B, sh))):
            cr = im.crop((bx[0] + off[0], bx[1] + off[1], bx[2] + off[0], bx[3] + off[1])); cr = cr.resize((max(1, int(cr.width * k)), max(1, int(cr.height * k))), Image.LANCZOS); at = (4 + j * (RW + 14), i * (RH + 20) + 17); im0.paste(cr, at)
            dr.rectangle([at[0] + (x0 - bx[0]) * k, at[1] + (y0 - bx[1]) * k, at[0] + (x1 - bx[0]) * k, at[1] + (y1 - bx[1]) * k], outline=(255, 0, 255))
    im0.save(f"{sys.argv[4]}-{page // PER + 1}.png")
