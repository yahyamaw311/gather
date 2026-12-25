"""Analyse les captures prises avec AUDIT=1 : cibles trop petites, boutons sans nom, textes coupés, contraste faible."""
import collections, glob, json, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
from PIL import Image

folder = sys.argv[1] if len(sys.argv) > 1 else 'e2e/captures/audit'
def lum(c):
    v = [(x / 255) / 12.92 if x / 255 <= 0.03928 else ((x / 255 + 0.055) / 1.055) ** 2.4 for x in c[:3]]
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)
found = {k: collections.OrderedDict() for k in ('cible', 'sans nom', 'coupé', 'contraste')}
def add(kind, key, detail): found[kind].setdefault(key, detail)
n = 0
for path in sorted(glob.glob(folder + '/*.json')):
    n += 1
    name = os.path.basename(path)[:-5]; game = re.match(r'[a-z]+', name)[0]
    data = json.load(open(path, encoding='utf8')); im = Image.open(path[:-5] + '.png').convert('RGB')
    for t in data['taps']:
        if min(t['w'], t['h']) < 47: add('cible', (game, t['name'][:14], t['w'], t['h']), name)
        if not t['name']: add('sans nom', (game, t['w'], t['h']), name)
    for t in data['texts']:
        if t['cut']: add('coupé', (game, t['t'][:40]), name)
        if t['a'] < 0.97 or not t['t'].strip(): continue
        rgb = [float(v) for v in re.findall(r'[\d.]+', t['color'])]
        if len(rgb) == 4 and rgb[3] < 0.97: continue
        box = [int(max(0, t['x'] - 1)), int(max(0, t['y'])), int(min(im.width, t['x'] + t['w'] + 1)), int(min(im.height, t['y'] + t['h']))]
        if box[2] - box[0] < 4 or box[3] - box[1] < 4: continue
        px = list(im.crop(box).getdata())
        near = [p for p in px if sum(abs(p[i] - rgb[i]) for i in range(3)) < 60]
        if len(near) < 6: continue  # texte masqué par autre chose
        back = [p for p in px if sum(abs(p[i] - rgb[i]) for i in range(3)) >= 60]
        if len(back) < 10: add('contraste', (game, t['t'][:30], 'fond presque identique'), name); continue
        common = collections.Counter((p[0] // 12, p[1] // 12, p[2] // 12) for p in back).most_common(1)[0][0]
        group = [p for p in back if (p[0] // 12, p[1] // 12, p[2] // 12) == common]
        bg = [sum(p[i] for p in group) / len(group) for i in range(3)]
        r = ratio(rgb, bg); need = 3 if t['size'] >= 24 else 4.5
        if r < need: add('contraste', (game, t['t'][:30], round(t['size']), t['color'], f'{r:.1f}'), name)
print(n, 'écrans')
for kind, items in found.items():
    print(f'\n{kind} : {len(items)}')
    for k, where in list(items.items())[:70]: print('  ', *k, '←', where)
