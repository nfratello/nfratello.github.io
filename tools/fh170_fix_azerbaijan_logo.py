import re, json

html_path = 'next/Activate/index.html'
html = open(html_path, encoding='utf-8').read()

c = json.load(open('tools/fh170-logo-sizes.json'))['azerbaijan-airlines.png']

pat = re.compile(
    r'<span class="(lg lg-\w)" style="--ar:[\d.]+;width:[\d.]+px;height:[\d.]+px">'
    r'<img src="\.\./logos/azerbaijan-airlines\.png" alt="([^"]*)" loading="lazy" '
    r'style="width:[\d.]+%;height:[\d.]+%;left:-?[\d.]+%;top:-?[\d.]+%">'
    r'</span>'
)
m = pat.search(html)
print('found:', bool(m))
if not m:
    raise SystemExit('pattern not found')

cls, alt = m.group(1), m.group(2)
new_span = (f'<span class="{cls}" style="--ar:{c["ratio"]};width:{c["box_w"]:.2f}px;height:{c["box_h"]:.2f}px">'
            f'<img src="../logos/azerbaijan-airlines.png" alt="{alt}" loading="lazy" '
            f'style="width:{c["width_pct"]:.4f}%;height:{c["height_pct"]:.4f}%;left:{c["left_pct"]:.4f}%;top:{c["top_pct"]:.4f}%">'
            f'</span>')
html2 = html[:m.start()] + new_span + html[m.end():]
open(html_path, 'w', encoding='utf-8').write(html2)
print('patched OK')
