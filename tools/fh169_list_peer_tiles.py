import re
html = open('next/Activate/index.html', encoding='utf-8').read()
idx = html.find('id="on365"')
section = html[idx:]
rows = []
for m in re.finditer(r'<a class="lt(?: ey-feature)?" href="([^"]+)"[^>]*title="([^"]*)"', section):
    url, title = m.groups()
    rows.append((title, url))
print(len(rows))
for t, u in rows:
    print(f'{t}\t{u}')
