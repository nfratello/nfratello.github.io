import re, json

html = open('next/Activate/index.html', encoding='utf-8').read()
# Capture every logo <img>: file, current class (lg-w/lg-m/lg-s), current --ar, current style
pat = re.compile(
    r'<span class="(lg lg-[wms])" style="--ar:([\d.]+)">'
    r'<img src="\.\./logos/([^"]+)" alt="([^"]*)" loading="lazy" '
    r'style="width:([\d.]+)%;height:([\d.]+)%;left:(-?[\d.]+)%;top:(-?[\d.]+)%">'
    r'</span>'
)
rows = []
for m in pat.finditer(html):
    cls, ar, f, alt, w, h, l, t = m.groups()
    rows.append({'class': cls, 'ar': float(ar), 'file': f, 'alt': alt,
                 'w': float(w), 'h': float(h), 'l': float(l), 't': float(t)})

print(f'total matched: {len(rows)}')
seen = set()
unique = []
for r in rows:
    if r['file'] not in seen:
        seen.add(r['file'])
        unique.append(r)
print(f'unique files: {len(unique)}')
json.dump(unique, open('tools/fh170-logo-list.json', 'w'), indent=1)
