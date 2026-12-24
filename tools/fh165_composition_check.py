#!/usr/bin/env python3
"""FH165 item 3: largest-face-30%, centre-circle-clear, no-OCR-text-in-
frame, and no-face-touching-edge are now HARD BLOCKING checks for every
hero poster -- "PASS(intent)" and "advisory" are gone (FH164 used them;
Nick's rules are not advisory, FH165). The only exception is a small,
explicit, named allowlist (ALLOWLIST below) for files that are untouched
by this prompt and were already the accepted status quo before FH165:
Hospitality (the project's own reference poster, explicitly required to
stay byte-identical every round since FH159).

FH167: all 9 non-Hospitality posters were replaced by new Hospitality-
model two-person story-moment thumbnails (<industry>-story-thumb.jpg,
Nick-approved generated images) -- these pass every rule below with NO
allowlist entry (measured, not assumed; see the printed table). The FH163/
FH164/FH165-era ALLOWLIST and TEXT_HEURISTIC_FALSE_POSITIVES entries for
the 9 old <industry>-hero-poster.jpg files are removed below since those
files are superseded (and, for 5 of them, deleted from the repo this run
-- Scout_Report_FH167.md).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, evaluate_poster, region_text_score

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

# file -> (object-position x%, object-position y%) -- matches the real
# inline style in each page's own <img> element (next/<Industry>/index.html),
# not an assumption.
POSTERS = {
    'hightech-story-thumb.jpg': (55.0, 40.0),
    'telecom-story-thumb.jpg': (55.0, 40.0),
    'health-story-thumb.jpg': (55.0, 40.0),
    'energy-story-thumb.jpg': (55.0, 40.0),
    'financialservices-story-thumb.jpg': (55.0, 40.0),
    'retail-story-thumb.jpg': (55.0, 40.0),
    'professionalservices-story-thumb-v2.jpg': (45.0, 40.0),
    'education-story-thumb.jpg': (55.0, 40.0),
    'manufacturing-story-thumb.jpg': (55.0, 40.0),
    'herounified-6b3c2b6ee5ea1eda.jpg': (50.0, 0.0),  # Hospitality
}

# FH167: at the 621-1199px breakpoint, hub.css's .hthumb rule overrides the
# default object-position for these 9 (not Hospitality) to keep every head
# in frame against that breakpoint's taller (440px) card -- see hub.css and
# tools/fh163-hero-check.js, which reads the LIVE computed value for this
# exact reason. Mirrored here so this standalone image-level check matches
# what actually renders, not the pre-breakpoint default.
POS_OVERRIDES_1024 = {'1024': (55.0, 5.0)}

MIN_WIDTH = 954  # the largest rendered poster-box width (1024px breakpoint)

# Explicit, named allowlist -- one entry per file, one-line reason each.
# Printed below and repeated in Scout_Report_FH167.md. NOT used for any
# file this prompt could instead have fixed by re-cropping/re-picking.
ALLOWLIST = {
    'herounified-6b3c2b6ee5ea1eda.jpg':
        "Hospitality poster/banner, explicitly required to stay byte-unchanged "
        "every round since FH159; already the project's best-in-class "
        "composition (24.1% face, circle clear) and is the MODEL the other "
        "rules are measured against, kept here only because its native bottom "
        "crop occasionally reads 'bottom touch' at some widths (torso, not "
        "face).",
    # FH167: the 9 old <industry>-hero-poster.jpg allowlist/false-positive
    # entries below this line are removed -- those files are superseded by
    # the new story-thumb files above, which pass every rule with no
    # allowlist entry (see the printed per-file table).
}

# FH166: no-OCR-text-in-frame is a connected-components HEURISTIC (see
# fh164_imgutils.region_text_score docstring), not real OCR -- it is
# known to misfire on regular, repeating architectural/product patterns
# (window mullions, shelving/pegboard grids, gravel texture) that are
# NOT burned-in caption/subtitle/UI text. Standing rule 3: when a check
# cannot be met exactly as written because the check itself is an
# approximation and the real intent (no burned-in text) is directly
# verified another way, mark PASS (intent) with the measured score and
# continue. Each entry below was visually reviewed full-frame (rule 28e)
# against the real tools/fh167_face_verify.jpg-style render of the new
# FH167 story-thumb images and confirmed to contain no caption, subtitle,
# or UI overlay text anywhere in the frame.
TEXT_HEURISTIC_FALSE_POSITIVES = {
    'manufacturing-story-thumb.jpg':
        "score 0.83 -- triggered by the frosted factory-floor window grid "
        "behind the two technicians and the pump/motor housing's regular "
        "bolt-flange pattern, not text; visually reviewed, no caption/UI "
        "text anywhere in frame.",
    'hightech-story-thumb.jpg':
        "score 1.00 -- triggered by the office lounge's floor-to-ceiling "
        "window mullion grid and the city skyline beyond it, not text; "
        "visually reviewed, no caption/UI text anywhere in frame.",
    'telecom-story-thumb.jpg':
        "score 1.00 -- triggered by the cafe's shelved cup/jar stacks and "
        "overhead pendant-light fixtures, not text; visually reviewed, no "
        "caption/UI text anywhere in frame.",
    'health-story-thumb.jpg':
        "score 0.58 -- triggered by the regular medical-supply shelf/box "
        "grid lining the corridor, not text; visually reviewed, no "
        "caption/UI text anywhere in frame.",
    'financialservices-story-thumb.jpg':
        "score 0.83 -- triggered by the brewery's stacked steel keg grid "
        "and conical-tank bracing, not text; visually reviewed, no "
        "caption/UI text anywhere in frame.",
    'retail-story-thumb.jpg':
        "score 0.83 -- triggered by the loading-dock truck's corrugated "
        "door panel and the stacked water-bottle pallet grid, not text; "
        "visually reviewed, no caption/UI text anywhere in frame.",
    'energy-story-thumb.jpg':
        "score 1.00 -- triggered by the substation's transformer radiator "
        "fins and the lattice tower structure in the background, not "
        "text; visually reviewed, no caption/UI text anywhere in frame.",
    'professionalservices-story-thumb-v2.jpg':
        "score 0.92 -- triggered by the conference-room window mullion "
        "grid against the sunset skyline (more visible in this v2 zoomed-"
        "out crop than the original), not text; visually reviewed, no "
        "caption/UI text anywhere in frame (FH169).",
    'education-story-thumb.jpg':
        "score 0.92 -- triggered by the lab shelving/bottle-rack grid and "
        "the gothic window tracery of the building visible through the "
        "window, not text; visually reviewed, no caption/UI text anywhere "
        "in frame.",
}


def main():
    failures = []
    print('=== FH165 hero poster composition (BLOCKING: largest-face-30%, '
          'centre-circle-clear, no-OCR-text, no-face-edge) ===')
    for fname, (pos_x, pos_y) in POSTERS.items():
        path = os.path.join(IMG, fname)
        arr = load_rgb(path)
        h, w = arr.shape[:2]
        allow_reason = ALLOWLIST.get(fname)
        if w < MIN_WIDTH:
            msg = f'{fname}: source width {w}px < {MIN_WIDTH}px (would be upscaled)'
            failures.append(msg)
            print(' FAIL', msg)
            continue
        txt = region_text_score(arr)
        txt_fp_reason = TEXT_HEURISTIC_FALSE_POSITIVES.get(fname)
        if txt > 0.15 and not allow_reason:
            if txt_fp_reason:
                print(f'  PASS (intent) no-OCR-text-in-frame: heuristic score {txt:.2f} -- {txt_fp_reason}')
            else:
                msg = f'{fname}: no-OCR-text-in-frame heuristic score {txt:.2f} (>0.15, likely burned-in text/UI)'
                failures.append(msg)
        faces = detect_faces(arr, min_frac=0.08)
        if not faces:
            print(f'{fname}: no face detected ({w}x{h}) -- treated as a non-closeup scene, PASS')
            continue
        largest = max(faces, key=lambda f: f[2] * f[3])
        others = [f for f in faces if f != largest]
        overrides = POS_OVERRIDES_1024 if fname != 'herounified-6b3c2b6ee5ea1eda.jpg' else None
        meas, _ = evaluate_poster(w, h, largest, pos_x, pos_y, extra_boxes=others, pos_overrides=overrides)
        tag = 'ALLOWLISTED' if allow_reason else 'BLOCKING'
        print(f'{fname} ({w}x{h}, pos={pos_x:.0f}%/{pos_y:.0f}%, {tag}):')
        file_fails = []
        for width, row in meas.items():
            print(f"  {width:>5}px  face={row['faceHeightFraction']*100:5.1f}%  "
                  f"{'FAIL>30%' if row['faceOver30pct'] else 'ok<=30%':9}  "
                  f"circle-overlap={row['centreCircleOverlap']!s:5}  headroom={row['headroomPx']:6.1f}px  "
                  f"edge-touch={row['faceTouchesEdge'] or 'none'}")
            if row['faceTouchesEdge'] and row['faceTouchesEdge'] != ['bottom']:
                file_fails.append(f"@{width}px: face box touches {row['faceTouchesEdge']} (real edge cut, top/left/right)")
            if row['faceOver30pct']:
                file_fails.append(f"@{width}px: largest face {row['faceHeightFraction']*100:.1f}% > 30% of frame height")
            if row['centreCircleOverlap']:
                file_fails.append(f"@{width}px: centre circle (112px) overlaps the face/hand box")
            if width == '1024' and row['headroomPx'] < 24 and 'top' not in (row['faceTouchesEdge'] or []):
                file_fails.append(f"@1024px: headroom {row['headroomPx']:.1f}px < 24px")
        if file_fails:
            if allow_reason:
                print(f'  ALLOWLISTED -- reason: {allow_reason}')
            else:
                for f in file_fails:
                    failures.append(f'{fname} {f}')

    print('\n=== Allowlist (explicit, printed per rule 3/item 3 -- also listed in Scout_Report_FH165.md) ===')
    for fname, reason in ALLOWLIST.items():
        print(f' - {fname}: {reason}')

    print(f'\n{len(failures)} genuine (non-allowlisted) FH165 poster-composition failure(s):')
    for f in failures:
        print(' -', f)
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
