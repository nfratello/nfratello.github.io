#!/usr/bin/env python3
"""FH165 item 1: evaluate every available full-resolution outcome-film
frame for High Tech, Health, Energy, Professional Services and Education
against the blocking composition rules (largest face <=30% @1024px,
centre-circle clear, headroom >=24px, no edge touch, no text/UI), trying
several crop windows (object-position) per source frame, and print the
best-scoring candidate(s) per industry. Read-only / analysis-only script
-- does not write any poster file.
"""
import glob, os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, evaluate_poster, region_text_score, BOXES

REPO = os.path.join(os.path.dirname(__file__), '..')
WORK = os.path.join(REPO, 'tools', 'fh164_work')

CANDIDATES = {
    'HighTech': ['ht1_30.png', 'ht3_30.png', 'hightech_30.png', 'hightech_18.8.png'],
    'Health': ['health_12.png', 'health_6.5.png', 'health_40.35.png', 'health_referral_15.png', 'health_billing_15.png'],
    'Energy': ['en1_30.png', 'en2_30.png', 'en3_30.png', 'energy_19.5.png', 'energy_35.png'],
    'ProfessionalServices': ['ps1_30.png', 'ps2_30.png', 'ps3_30.png', 'pservices_19.1.png'],
    'Education': ['edu1_30.png', 'edu2_30.png', 'edu3_30.png', 'education_17.8.png'],
}

POS_Y_CHOICES = [0.0, 15.0, 30.0, 45.0, 60.0, 75.0, 100.0]
POS_X_CHOICES = [20.0, 35.0, 50.0, 65.0, 80.0]
MIN_WIDTH = 954


def score_candidate(arr, pos_x, pos_y, faces, txt):
    h, w = arr.shape[:2]
    if not faces:
        return None  # need a people-at-work scene per the brief, not an empty frame
    largest = max(faces, key=lambda f: f[2] * f[3])
    others = [f for f in faces if f != largest]
    meas, _ = evaluate_poster(w, h, largest, pos_x, pos_y, extra_boxes=others)
    r1024 = meas['1024']
    fails = []
    if r1024['faceOver30pct']:
        fails.append(f"face {r1024['faceHeightFraction']*100:.1f}%>30%")
    if r1024['centreCircleOverlap']:
        fails.append('circle-overlap')
    if r1024['faceTouchesEdge']:
        fails.append(f"edge:{r1024['faceTouchesEdge']}")
    if not r1024['headroomOk']:
        fails.append(f"headroom {r1024['headroomPx']:.0f}px")
    if txt > 0.15:
        fails.append(f'text-score {txt:.2f}')
    # also require the other 3 widths clear (poster box is shown at all 4)
    for width in ('1440', '1735', '390'):
        row = meas[width]
        if row['faceOver30pct'] or row['centreCircleOverlap'] or row['faceTouchesEdge'] or not row['headroomOk']:
            fails.append(f'{width}px-fail')
    return {
        'pos': (pos_x, pos_y), 'w': w, 'h': h, 'faceBox': largest, 'otherFaces': others,
        'measurements': meas, 'textScore': txt, 'fails': fails, 'nfails': len(fails),
    }


def main():
    report = {}
    for industry, files in CANDIDATES.items():
        print(f'\n=== {industry} ===')
        best = []
        for fname in files:
            path = os.path.join(WORK, fname)
            if not os.path.exists(path):
                continue
            arr = load_rgb(path)
            h, w = arr.shape[:2]
            if w < MIN_WIDTH:
                continue
            faces = detect_faces(arr, min_frac=0.03)
            txt = region_text_score(arr)
            print(f'  scanning {fname} ({w}x{h}, {len(faces)} face(s), text={txt:.2f})')
            per_file_best = None
            for px in POS_X_CHOICES:
                for py in POS_Y_CHOICES:
                    r = score_candidate(arr, px, py, faces, txt)
                    if r is None:
                        continue
                    if per_file_best is None or r['nfails'] < per_file_best['nfails']:
                        per_file_best = dict(r, file=fname)
            if per_file_best:
                best.append(per_file_best)
        best.sort(key=lambda r: r['nfails'])
        for r in best[:4]:
            r1024 = r['measurements']['1024']
            print(f"  {r['file']:<22} pos={r['pos']} face1024={r1024['faceHeightFraction']*100:5.1f}% "
                  f"circle={r1024['centreCircleOverlap']} edge={r1024['faceTouchesEdge'] or '-'} "
                  f"headroom={r1024['headroomPx']:.0f}px text={r['textScore']:.2f} fails={r['fails']}")
        report[industry] = [
            {'file': r['file'], 'pos': r['pos'], 'fails': r['fails'], 'nfails': r['nfails'],
             'faceBox': list(r['faceBox']), 'size': [r['w'], r['h']]}
            for r in best[:5]
        ]
    with open(os.path.join(REPO, 'tools', 'fh165-candidate-scan.json'), 'w') as f:
        json.dump(report, f, indent=1)
    print('\nWrote tools/fh165-candidate-scan.json')


if __name__ == '__main__':
    main()
