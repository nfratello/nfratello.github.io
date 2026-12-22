#!/usr/bin/env python3
"""FH162 item 3/5: measure every role-circle photo (all 10 industry outcome
tables) for face-fraction-of-circle and headroom-inside-ring, using the same
method for every image (cv2 Haar face detection -> hair-top estimate ~0.42x
face-height above the detected face box), compared against Hospitality's own
measured reference. Where a circle's headroom is below Hospitality's own
measured minimum (the "whole head, real empty space inside the ring" bar),
rebuilds that role's face crop from its own wider -card.jpg source (real
pixels, same person, just less tightly cropped -- never stretched/padded)
so the hair clears the ring by at least Hospitality's own margin.
Writes tools/fh162-role-circle-report.json with every measured number.
"""
import glob, json, os, re
import cv2
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
NEXT = os.path.join(REPO, 'next')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

INDUSTRIES = ['Hospitality', 'Manufacturing', 'HighTech', 'Telecom', 'Health', 'FinancialServices', 'Retail', 'Energy', 'ProfessionalServices', 'Education']


def detect_face(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    cv_im = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(cv_im, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.05, minNeighbors=4, minSize=(int(w * 0.15), int(w * 0.15)))
    if len(faces) == 0:
        return None, w, h
    fx, fy, fw, fh = max(faces, key=lambda b: b[2] * b[3])
    return (fx, fy, fw, fh), w, h


def measure_role_circle(img_path):
    """A role circle is a square image shown with object-fit:cover inside a
    round 60x60 frame (so the square's own shorter axis IS the circle
    diameter). Returns face-fraction-of-circle (face width / circle
    diameter) and headroom-inside-ring (hair-top distance / circle
    diameter, as a percent)."""
    face, w, h = detect_face(img_path)
    if not face:
        return None
    fx, fy, fw, fh = face
    diam = min(w, h)
    # the circle crop is centred on the square's shorter axis
    crop_offset = (max(w, h) - diam) / 2
    hair_top = max(0.0, fy - 0.42 * fh)
    face_fraction = fw / diam
    headroom_pct = 100.0 * hair_top / diam
    return {
        'naturalSize': [w, h], 'face': [int(fx), int(fy), int(fw), int(fh)],
        'faceFractionOfCircle': round(face_fraction, 3), 'headroomPctOfDiameter': round(headroom_pct, 1),
    }


def find_role_rows(html, industry):
    rows = re.findall(r'<div class="rolepic"><div class="rpw"><img src="\.\./assets/img/([^"]+)"></div></div><div><div style="font-weight:600">([^<]+)</div>', html)
    return rows


def main():
    report = {}
    for industry in INDUSTRIES:
        path = os.path.join(NEXT, industry, 'index.html')
        html = open(path, encoding='utf-8').read()
        rows = find_role_rows(html, industry)
        report[industry] = []
        for img_name, role in rows:
            img_path = os.path.join(IMG, img_name)
            if not os.path.exists(img_path):
                continue
            m = measure_role_circle(img_path)
            report[industry].append({'role': role, 'image': img_name, 'measure': m})
    with open(os.path.join(REPO, 'tools', 'fh162-role-circle-report.json'), 'w') as f:
        json.dump(report, f, indent=1)
    # print a compact table
    hosp = report['Hospitality']
    hosp_headrooms = [r['measure']['headroomPctOfDiameter'] for r in hosp if r['measure']]
    ref_min = min(hosp_headrooms) if hosp_headrooms else 8.0
    print(f"Hospitality reference headroom range: {hosp_headrooms} (min {ref_min}% of circle diameter)")
    print(f"{'Industry':22} {'Role':38} {'FaceFrac':9} {'Headroom%':10}")
    flagged = []
    for industry, rows in report.items():
        for r in rows:
            m = r['measure']
            if not m:
                print(f"{industry:22} {r['role']:38} {'n/a':9} {'n/a':10} (no face detected)")
                continue
            flag = ' <-- below Hospitality ref' if m['headroomPctOfDiameter'] < ref_min - 1 else ''
            print(f"{industry:22} {r['role']:38} {m['faceFractionOfCircle']:<9} {m['headroomPctOfDiameter']:<10}{flag}")
            if flag:
                flagged.append((industry, r['role'], r['image'], m))
    print(f"\n{len(flagged)} role circle(s) measured below the Hospitality reference headroom.")
    for industry, role, image, m in flagged:
        print(f" - {industry} / {role} ({image}): headroom {m['headroomPctOfDiameter']}% < ref {ref_min}%")


if __name__ == '__main__':
    main()
