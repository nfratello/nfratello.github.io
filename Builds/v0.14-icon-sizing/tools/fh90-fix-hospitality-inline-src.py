"""FH90 fix: Hospitality's 3 outcome cards had their poster <img> as an inline
base64 data URI (a legacy convention unique to Hospitality, carried over from
an earlier migration) instead of an external file reference like every other
card. This meant overwriting Contoso_Hospitality_*_Card.jpg on disk had no
effect on the rendered page. Rewrite the three <img> srcs in the Hub to point
at the external files, matching every other card's convention.
"""
import re
from pathlib import Path

HUB = Path('Intelligent_Business_Process_Hub.html')
html = HUB.read_text(encoding='utf-8')

REPLACEMENTS = [
    ('s1', 'Contoso_Hospitality_1_Disruption_Recovery_Card.jpg'),
    ('s2', 'Contoso_Hospitality_2_Group_and_Events_Sales_Card.jpg'),
    ('s3', 'Contoso_Hospitality_3_Procure_to_Pay_Card.jpg'),
]

for card_id, filename in REPLACEMENTS:
    # find the article for this id, then swap its data: URI img src for the file path
    art_pat = re.compile(r'(id="' + card_id + r'"><div class="rule"[^>]*></div>\n<div class="pphoto"><img alt="" class="cv" loading="lazy" src=")data:image[^"]*(")')
    new_html, n = art_pat.subn(r'\g<1>' + filename + r'\g<2>', html, count=1)
    print(card_id, 'replaced:', n)
    html = new_html

HUB.write_text(html, encoding='utf-8')
print('done')
