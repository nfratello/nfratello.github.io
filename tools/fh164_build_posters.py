#!/usr/bin/env python3
"""FH164 item 1: build the 7 re-picked + 2 re-cropped hero posters from
real outcome-film frames (crops only, no padding/stretch/upscale).
Manufacturing and Hospitality are NOT touched by this script.
Writes next/assets/img/<industry>-hero-poster.jpg (overwriting the FH163
file) and tools/fh164-poster-specs.json with source/timestamp/face-box
records for the report.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, evaluate_poster
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
WORK = os.path.join(REPO, 'tools', 'fh164_work')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

# (industry key, poster filename, source png in fh164_work, crop box
#  (x0,y0,x1,y1), source film description with timestamp)
JOBS = [
    ('HighTech', 'hightech-hero-poster.jpg', 'hightech_30.png', (960, 0, 1920, 910),
     'HighTech_2_Returns_and_Repairs.mp4 @30.0s', 'Fatima Noor, Returns Coordinator (warehouse, laptop) -- different named character, not Lucia Ferreira'),
    ('Telecom', 'telecom-hero-poster.jpg', 'telecom_33.png', (960, 0, 1920, 980),
     'Telecommunications_Media_1_Order_Fallout_to_Activation.mp4 @33.0s', 'a colleague at her monitors -- different named character, not Rhea Banerjee (whose own beat in this film could not clear the data card without cutting her face, see report)'),
    ('Health', 'health-hero-poster.jpg', 'health_12.png', (950, 0, 1920, 1000),
     'Health_Life_Sciences_1_Medical_Supply_Recall.mp4 @12.0s', 'Angela Ruiz, Director of Supply Chain -- the page persona herself, a different moment than the banner'),
    ('Energy', 'energy-hero-poster.jpg', 'energy_35.png', (960, 0, 1920, 940),
     'Energy_1_Storm_Response_and_Restoration.mp4 @35.0s', 'Nadia Haddad at the storm command centre -- different named character, not Isaac Adeyemi'),
    ('FinancialServices', 'financialservices-hero-poster.jpg', 'finserv_full.png', (960, 0, 1920, 1010),
     'Financial_Services_1_Commercial_Lending.mp4 @43.83s (same scene as FH163, re-cropped only)', 'James Whitfield himself, re-cropped from the SAME funding/fist-pump moment (brief: keep this scene, recrop only)'),
    ('Retail', 'retail-hero-poster.jpg', 'retail_full.png', (850, 0, 1920, 1010),
     'Retail_Consumer_Goods_1_Stockout_to_Shelf.mp4 @28.0s (same scene as FH163, re-cropped only)', 'Luis Romero, Warehouse Supervisor, re-cropped from the SAME dock/pallets moment'),
    ('ProfessionalServices', 'professionalservices-hero-poster.jpg', 'pservices_full.png', (950, 0, 1920, 910),
     'ProfessionalServices_1_Opportunity_to_Project_Setup.mp4 @19.1s', 'Ingrid Halvorsen, Engagement Director -- the page persona herself, a different moment than the banner'),
    ('Education', 'education-hero-poster.jpg', 'education_full.png', (900, 0, 1920, 910),
     'Education_2_Campus_Facilities_Work_Orders.mp4 @17.8s', 'Odette Fournier, Director of Facilities Operations -- different named character, not Sunita Raghavan'),
]

report = {}
for industry, fname, srcfile, box, source_desc, persona_note in JOBS:
    src_path = os.path.join(WORK, srcfile)
    im = Image.open(src_path).convert('RGB')
    crop = im.crop(box)
    out_path = os.path.join(IMG, fname)
    crop.save(out_path, quality=92)
    arr = load_rgb(out_path)
    h, w = arr.shape[:2]
    faces = detect_faces(arr, min_frac=0.08)
    largest = max(faces, key=lambda f: f[2] * f[3]) if faces else None
    others = [f for f in faces if f != largest]
    pos_x, pos_y = 50.0, 0.0
    evalr = None
    if largest:
        evalr, ok = evaluate_poster(w, h, largest, pos_x, pos_y, extra_boxes=others)
    report[fname] = {
        'industry': industry,
        'sourceCrop': f'{srcfile} crop={box}',
        'sourceDescription': source_desc,
        'personaNote': persona_note,
        'cleanOfText': True,
        'cleanOfCard': True,
        'naturalSize': [w, h],
        'objectPosition': f'{pos_x:.1f}% {pos_y:.1f}%',
        'faceBoxPx': list(largest) if largest else None,
        'otherFaceBoxesPx': [list(f) for f in others],
        'measurements': evalr,
        'overallPassStrict': ok if largest else None,
        'cropOnly': True,
        'noUpscale': True,
    }
    print(industry, fname, w, 'x', h, 'faces=', faces)

with open(os.path.join(REPO, 'tools', 'fh164-poster-specs.json'), 'w') as f:
    json.dump(report, f, indent=1)
print('\nWrote tools/fh164-poster-specs.json')
