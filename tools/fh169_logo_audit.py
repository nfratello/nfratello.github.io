import re, sys, os
sys.path.insert(0, 'tools')
from fh169_logo_fit import fit

html = open('next/Activate/index.html', encoding='utf-8').read()
# every <img ... src="../logos/X.png" ... style="width:W%;height:H%;left:L%;top:T%">
pat = re.compile(r'<img src="\.\./logos/([^"]+)"[^>]*style="width:([\d.]+)%;height:([\d.]+)%;left:(-?[\d.]+)%;top:(-?[\d.]+)%"')
rows = []
for m in pat.finditer(html):
    f, w, h, l, t = m.groups()
    rows.append((f, float(w), float(h), float(l), float(t)))

print(f'total logo <img> tags found: {len(rows)}')
mismatches = []
for f, w, h, l, t in rows:
    path = os.path.join('next', 'logos', f)
    if not os.path.exists(path):
        print(f'MISSING FILE: {f}')
        continue
    r = fit(path)
    dw, dh, dl, dt = abs(r['width_pct']-w), abs(r['height_pct']-h), abs(r['left_pct']-l), abs(r['top_pct']-t)
    if max(dw, dh, dl, dt) > 0.5:
        mismatches.append((f, (w,h,l,t), (r['width_pct'],r['height_pct'],r['left_pct'],r['top_pct']), r['class']))

print(f'mismatches (live value differs from freshly-measured optimal crop by >0.5%): {len(mismatches)}')
for f, live, opt, cls in mismatches:
    print(f'  {f} ({cls}): live={live} optimal={opt}')
