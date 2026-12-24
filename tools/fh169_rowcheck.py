import re
html = open('next/Activate/index.html', encoding='utf-8').read()
for m in re.finditer(r'id="wall-(\w+)"><h3>([^<]+) <span class="n">(\d+)</span>', html):
    ind, name, n = m.groups()
    n = int(n)
    rem = n % 4
    print(f'{name:35s} n={n:3d}  last-row={rem if rem else 4}/4 {"INCOMPLETE" if rem else "complete"}')
