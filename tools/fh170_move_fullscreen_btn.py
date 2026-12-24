import re

PAGES = ['Energy', 'FinancialServices', 'Health', 'HighTech', 'Hospitality',
         'Manufacturing', 'ProfessionalServices', 'Retail', 'Telecom']

for page in PAGES:
    path = f'next/{page}/index.html'
    html = open(path, encoding='utf-8').read()
    before = html

    # 1. remove the Full screen button from inside #dPv
    html2 = re.sub(r'<button class="dex" id="dEx" type="button">Full screen</button>\s*', '', html, count=1)
    if html2 == html:
        print(f'{page}: WARNING no dex button found to remove')
        continue
    html = html2

    # 2. insert it into the top controls row, right after the "See all ten
    #    demos" link's closing </a>, inside that same flex row div.
    m = re.search(r'(See all ten demos</a>)', html)
    if not m:
        print(f'{page}: WARNING "See all ten demos" link not found')
        continue
    insert_at = m.end(1)
    html = html[:insert_at] + '<button class="dex" id="dEx" type="button">Full screen</button>' + html[insert_at:]

    open(path, 'w', encoding='utf-8').write(html)
    print(f'{page}: moved OK ({len(before)} -> {len(html)} bytes)')
