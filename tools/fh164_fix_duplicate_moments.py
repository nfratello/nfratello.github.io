#!/usr/bin/env python3
"""FH164 item 2: fix the 12 outcome pages whose "day in five moments" stills
are byte-duplicates (FH163 Needs Nick #1). Each of these outcome films is a
single frozen-still (one real photo) held for its whole runtime with one
data-card overlay -- there is only ONE real photo available per film, so 5
genuinely distinct PHOTO moments do not exist. Per the FH164 brief's own
allowance ("use a clean product-screen/UI frame for the missing beat(s)
rather than leaving a duplicate"), each page gets:
  moment1 = the one real photo, cropped to exclude the data card/any text
            (same technique as the item-1 hero-poster rebuild)
  moment2-5 = four different, real (un-fabricated, straight screen-crop)
            regions of that SAME outcome's own data-card UI panel (header/
            title, first data rows, second data rows, the Cowork annotation
            footer) -- genuinely distinct product-screen crops, no person,
            so no face-cut risk, and this is explicitly allowed UI content
            (not a caption baked over a photo).
No upscaling; every file is a straight crop of a real extracted frame.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
WORK = os.path.join(REPO, 'tools', 'fh164_work')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

# card panel geometry is the same shared template across these films:
# x:90-845, y:325-880 (confirmed by direct inspection of multiple frames)
CARD = dict(
    header=(90, 325, 845, 460),
    rows_top=(90, 460, 845, 600),
    rows_bottom=(90, 600, 845, 710),
    annotation=(90, 705, 845, 800),
)
PERSON = (980, 0, 1920, 820)

PAGES = [
    ('education-research-grant-to-spend', 'edu1_30.png'),
    ('education-campus-facilities-work-orders', 'edu2_30.png'),
    ('education-student-services-case-to-resolution', 'edu3_30.png'),
    ('energy-storm-response-and-restoration', 'en1_30.png'),
    ('energy-work-order-to-asset-maintenance', 'en2_30.png'),
    ('energy-field-materials-procure-to-pay', 'en3_30.png'),
    ('hightech-quote-to-cash-subscriptions', 'ht1_30.png'),
    ('hightech-returns-and-repairs', 'hightech_30.png'),
    ('hightech-partner-deal-to-order', 'ht3_30.png'),
    ('professionalservices-opportunity-to-project-setup', 'ps1_30.png'),
    ('professionalservices-time-and-expense-to-invoice', 'ps2_30.png'),
    ('professionalservices-resource-planning-and-staffing', 'ps3_30.png'),
]

report = {}
for slug, srcfile in PAGES:
    src = Image.open(os.path.join(WORK, srcfile)).convert('RGB')
    files = {}
    p = src.crop(PERSON)
    pfile = f'{slug}-moment1.jpg'
    p.save(os.path.join(IMG, pfile), quality=92)
    files['moment1'] = {'crop': f'{srcfile} person {PERSON}', 'size': p.size}
    for i, (name, box) in enumerate(CARD.items(), start=2):
        c = src.crop(box)
        cfile = f'{slug}-moment{i}.jpg'
        c.save(os.path.join(IMG, cfile), quality=92)
        files[f'moment{i}'] = {'crop': f'{srcfile} card-{name} {box}', 'size': c.size}
    report[slug] = files
    print(slug, 'done')

import json
with open(os.path.join(REPO, 'tools', 'fh164-moments-report.json'), 'w') as f:
    json.dump(report, f, indent=1)
print('\nWrote tools/fh164-moments-report.json')
