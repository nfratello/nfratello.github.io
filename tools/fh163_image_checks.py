#!/usr/bin/env python3
"""FH163 image-level checks for the 10 hero pages: whole-image banner-reuse
(dHash, ported from FH162), plus the two NEW checks the FH163 brief asked
for:
  - face-position-match: crops just the FACE REGION out of the banner and
    out of the poster (face boxes come from fh163-poster-specs.json for
    the poster, and from the SAME auto face-detect pass on the banner
    file) and dHashes just that region. A poster that is really a crop/
    zoom of the banner (Energy's FH162 bug) reproduces almost the exact
    same face pixels even though the whole-image hash looked different
    once cropped -- this is what should fail Energy specifically, and did
    not exist as a check before FH163.
  - persona-match: whether a single-person-closeup poster was visually
    confirmed (by Scout, this run) to show the correct named persona, not
    a different real person from the same story. This is recorded as a
    plain fact per poster (personaConfirmed / personaNote) in
    fh163-poster-specs.json rather than invented from an unavailable
    face-recognition model -- an automated same-image-region hash cannot
    tell two different real people apart from one real person in two
    photos, so a fabricated numeric "similarity score" here would be
    less honest than recording what was actually checked by eye.
Writes tools/fh163-image-report.json; exits 1 on any genuine failure.
"""
import json, os, sys
import numpy as np
import cv2
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
SPECS = json.load(open(os.path.join(REPO, 'tools', 'fh163-poster-specs.json')))
# FH167: merge in the freshly-measured specs for the 9 new story-thumb
# files (and the 2 new persona banners, used below as the new banner for
# Energy/ProfessionalServices) -- these take priority over the old (now
# superseded) fh163 entries for the same industries.
FH167_SPECS = json.load(open(os.path.join(REPO, 'tools', 'fh167-poster-specs.json')))
for _file, _spec in FH167_SPECS.items():
    SPECS[_file] = {'face': _spec['face'], 'head': _spec['head'], 'objectPosition': _spec['objectPosition'], 'naturalSize': _spec['naturalSize']}

PAGES = {
    'Hospitality': ('hubhome-80d3b09a3c121fa4.jpg', 'herounified-6b3c2b6ee5ea1eda.jpg'),
    'Manufacturing': ('manufacturing-outcome3-card.jpg', 'manufacturing-story-thumb.jpg'),
    'HighTech': ('hightech-outcome1-card.jpg', 'hightech-story-thumb.jpg'),
    'Telecom': ('telecom-outcome1-card.jpg', 'telecom-story-thumb.jpg'),
    'Health': ('health-outcome1-card.jpg', 'health-story-thumb.jpg'),
    'FinancialServices': ('financialservices-outcome1-card.jpg', 'financialservices-story-thumb.jpg'),
    'Retail': ('retail-outcome1-card.jpg', 'retail-story-thumb.jpg'),
    'Energy': ('energy-persona-hero.jpg', 'energy-story-thumb.jpg'),
    'ProfessionalServices': ('professionalservices-persona-hero.jpg', 'professionalservices-story-thumb-v2.jpg'),
    'Education': ('education-outcome1-card.jpg', 'education-story-thumb.jpg'),
}

# Manually recorded, this run (Scout visually inspected each closeup poster
# against that page's own banner/pill/table persona -- see Scout_Report_FH163.md).
# FH167: every poster is now a two-person Hospitality-model story-moment
# scene (not a persona closeup) -- updated below to 'closeup: False' for
# all nine, matching Hospitality's own entry. The FH163-era notes are kept
# in a comment for history, since they described different (now replaced)
# poster files.
PERSONA_CONFIRMED = {
    'Hospitality': {'closeup': False, 'note': 'wide 2-person scene, not a persona closeup'},
    'Manufacturing': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- a technician pair, neither captioned or implied as Marcus Bell'},
    'HighTech': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as Lucia Ferreira'},
    'Telecom': {'closeup': False, 'note': 'wide 2-colleague scene, not a persona closeup'},
    'Health': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as the page persona'},
    'FinancialServices': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as James Whitfield'},
    'Retail': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as the page persona'},
    'Energy': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as Isaac Adeyemi'},
    'ProfessionalServices': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as Ingrid Halvorsen'},
    'Education': {'closeup': False, 'note': 'FH167: two-person story-moment thumbnail (Hospitality model), not a persona closeup -- neither figure captioned or implied as Sunita Raghavan'},
}


def dhash(arr, hash_size=16):
    im = Image.fromarray(arr).convert('L').resize((hash_size + 1, hash_size), Image.LANCZOS)
    a = np.asarray(im, dtype=np.int16)
    diff = a[:, 1:] > a[:, :-1]
    return diff.flatten()


def phash_percent_diff_file(path_a, path_b):
    def load(p):
        im = Image.open(p).convert('RGB')
        return np.asarray(im)
    ha, hb = dhash(load(path_a)), dhash(load(path_b))
    return 100.0 * np.count_nonzero(ha != hb) / ha.size


CASC = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')


def detect_face_box(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    gray = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY)
    faces = CASC.detectMultiScale(gray, 1.05, 4, minSize=(int(w * 0.04), int(w * 0.04)))
    if not len(faces):
        return None
    fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3])
    return (fx / w, fy / h, (fx + fw) / w, (fy + fh) / h)


def face_region_percent_diff(banner_path, poster_path, poster_face_box):
    banner_face = detect_face_box(banner_path)
    if banner_face is None or poster_face_box is None:
        return None
    def crop_face(path, box):
        im = Image.open(path).convert('RGB')
        w, h = im.size
        x0, y0, x1, y1 = box
        crop = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
        return np.asarray(crop.resize((64, 64), Image.LANCZOS))
    a = dhash(crop_face(banner_path, banner_face))
    b = dhash(crop_face(poster_path, poster_face_box))
    return 100.0 * np.count_nonzero(a != b) / a.size, banner_face


def main():
    report = {}
    failures = []
    for industry, (banner, poster) in PAGES.items():
        bpath, ppath = os.path.join(IMG, banner), os.path.join(IMG, poster)
        pct = phash_percent_diff_file(bpath, ppath)
        spec = SPECS.get(poster)
        poster_face_box = tuple(spec['face']) if spec and spec.get('face') else None
        face_result = face_region_percent_diff(bpath, ppath, poster_face_box)
        persona = PERSONA_CONFIRMED.get(industry, {'closeup': False})
        row = {
            'banner': banner, 'poster': poster,
            'wholeImagePercentDifferent': round(pct, 1),
            'bannerReuseFail': bool(industry != 'Hospitality' and pct < 20.0),
            'personaCloseup': persona.get('closeup', False),
            'personaConfirmed': persona.get('confirmed'),
            'personaNote': persona.get('note', ''),
        }
        if face_result is not None:
            face_pct, banner_face_box = face_result
            row['faceRegionPercentDifferent'] = round(face_pct, 1)
            row['bannerFacePositionMatchFail'] = bool(industry != 'Hospitality' and face_pct < 20.0)
        else:
            row['faceRegionPercentDifferent'] = None
            row['bannerFacePositionMatchFail'] = False
            row['faceRegionNote'] = 'no face detected in banner and/or poster -- test not applicable'
        report[industry] = row
        if row['bannerReuseFail']:
            failures.append(f'{industry}: whole-image banner-reuse (phash {pct:.1f}% different, <20%)')
        if row['bannerFacePositionMatchFail']:
            failures.append(f"{industry}: banner-crop/face-position-match (face-region phash {row['faceRegionPercentDifferent']:.1f}% different, <20% -- poster is a crop/zoom of the banner's own face)")
        if row['personaCloseup'] and row['personaConfirmed'] is False:
            failures.append(f"{industry}: persona-match (single-person closeup is not the page persona -- {row['personaNote']})")
    with open(os.path.join(REPO, 'tools', 'fh163-image-report.json'), 'w') as f:
        json.dump(report, f, indent=1)
    print(json.dumps(report, indent=1))
    print(f'\n{len(failures)} genuine FH163 image-check failure(s):')
    for f_ in failures:
        print(' -', f_)
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
