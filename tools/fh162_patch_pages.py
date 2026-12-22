#!/usr/bin/env python3
"""FH162: patch each industry hero's poster <img> object-position to the
FH162 spec, and (Energy/FinancialServices only, whose clean crops are
narrower than the full column) cap the vcard box width so object-fit:cover
crops horizontally too -- keeping the UI-card-free/caption-free real photo
clean at every breakpoint instead of showing the full original frame width."""
import json, os, re

REPO = os.path.join(os.path.dirname(__file__), '..')
NEXT = os.path.join(REPO, 'next')
SPECS = json.load(open(os.path.join(REPO, 'tools', 'fh162-poster-specs.json')))

PAGES = {
    'Manufacturing': 'manufacturing-hero-poster.jpg',
    'HighTech': 'hightech-hero-poster.jpg',
    'Telecom': 'telecom-hero-poster.jpg',
    'Health': 'health-hero-poster.jpg',
    'FinancialServices': 'financialservices-hero-poster.jpg',
    'Retail': 'retail-hero-poster.jpg',
    'Energy': 'energy-hero-poster.jpg',
    'ProfessionalServices': 'professionalservices-hero-poster.jpg',
    'Education': 'education-hero-poster.jpg',
}
NARROW_CAP = {'Energy', 'FinancialServices'}  # clean crops narrower than the stacked-layout column

for folder, poster in PAGES.items():
    path = os.path.join(NEXT, folder, 'index.html')
    html = open(path, encoding='utf-8').read()
    pos = SPECS[poster]['objectPosition']
    # idempotent: matches whether or not the vcard already carries max-width,
    # and whatever object-position value is currently set.
    pat = re.compile(r'(<div class="vcard"(?: style="max-width:480px")?><div class="vi"><img src="\.\./assets/img/'
                      + re.escape(poster) + r'" style="height:250px;object-position:)[^"]*(")')
    new_html, n = pat.subn(r'\g<1>' + pos + r'\g<2>', html)
    assert n == 1, (folder, n)
    if folder in NARROW_CAP and 'max-width:480px' not in new_html.split(poster)[0][-200:]:
        new_html = new_html.replace('<div class="vcard"><div class="vi"><img src="../assets/img/' + poster + '"',
                                     '<div class="vcard" style="max-width:480px"><div class="vi"><img src="../assets/img/' + poster + '"')
    open(path, 'w', encoding='utf-8').write(new_html)
    print(folder, 'patched, object-position', pos, 'narrow-cap' if folder in NARROW_CAP else '')
