"""tools/fh170_repatch_logos.py -- re-applies every computed box/crop value
from tools/fh170-logo-sizes.json into next/Activate/index.html, matching on
the <img src="../logos/FILE"> regardless of the markup's current (already
patched) style values. Use this instead of fh170_logo_resize.py --write
once the HTML has already been patched once (that script's regex only
matches the original, un-patched span/img pattern).
Usage: python tools/fh170_repatch_logos.py [--only file1.png,file2.png]"""
import json, re, sys

HTML_PATH = 'next/Activate/index.html'
SIZES = json.load(open('tools/fh170-logo-sizes.json'))

only = None
if '--only' in sys.argv:
    only = set(sys.argv[sys.argv.index('--only') + 1].split(','))

html = open(HTML_PATH, encoding='utf-8').read()
n_replaced = 0
for fname, c in SIZES.items():
    if only is not None and fname not in only:
        continue
    pat = re.compile(
        r'<span class="(lg lg-\w)" style="--ar:[\d.]+;width:[\d.]+px;height:[\d.]+px">'
        r'<img src="\.\./logos/' + re.escape(fname) + r'" alt="([^"]*)" loading="lazy" '
        r'style="width:[\d.]+%;height:[\d.]+%;left:-?[\d.]+%;top:-?[\d.]+%">'
        r'</span>'
    )

    def repl(m, c=c, fname=fname):
        global n_replaced
        n_replaced += 1
        cls, alt = m.group(1), m.group(2)
        return (f'<span class="{cls}" style="--ar:{c["ratio"]};width:{c["box_w"]:.2f}px;height:{c["box_h"]:.2f}px">'
                f'<img src="../logos/{fname}" alt="{alt}" loading="lazy" '
                f'style="width:{c["width_pct"]:.4f}%;height:{c["height_pct"]:.4f}%;left:{c["left_pct"]:.4f}%;top:{c["top_pct"]:.4f}%">'
                f'</span>')

    html = pat.sub(repl, html)

open(HTML_PATH, 'w', encoding='utf-8').write(html)
print(f'Replaced {n_replaced} occurrence(s).')
