"""Contrôle objectif des WAV : crête, niveau moyen, silence, raccord de boucle. Usage : python scripts/sounds/analyze.py"""
import glob, os, struct, sys, wave, math, array
root = os.path.join(os.path.dirname(__file__), '..', '..', 'src')
bad = 0
for f in sorted(glob.glob(root + '/hub/assets/*.wav') + glob.glob(root + '/games/*/assets/*.wav')):
    w = wave.open(f); a = array.array('h', w.readframes(w.getnframes())); sr = w.getframerate()
    peak = max(abs(x) for x in a) / 32768; rms = math.sqrt(sum(x * x for x in a) / len(a)) / 32768
    db = lambda v: 20 * math.log10(max(v, 1e-6))
    name = os.path.relpath(f, root); msg = ''
    if peak < 0.05: msg += ' TROP FAIBLE'
    if peak > 0.99: msg += ' SATURE'
    if 'ambience' in name:
        steps = [abs(a[i + 1] - a[i]) for i in range(0, len(a) - 1, 37)]
        steps.sort(); p = steps[int(len(steps) * .999)]; seam = abs(a[0] - a[-1])
        msg += f' raccord={seam} (p99.9={p})' + (' CLIC' if seam > p * 1.5 else '')
    if any(k in msg for k in ('FAIBLE', 'SATURE', 'CLIC')): bad += 1
    print(f'{name:38s} {len(a)/sr:6.2f}s crete {db(peak):6.1f} moy {db(rms):6.1f}{msg}')
sys.exit(1 if bad else 0)
