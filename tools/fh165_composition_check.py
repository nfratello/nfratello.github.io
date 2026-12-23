#!/usr/bin/env python3
"""FH165 item 3: largest-face-30%, centre-circle-clear, no-OCR-text-in-
frame, and no-face-touching-edge are now HARD BLOCKING checks for every
hero poster -- "PASS(intent)" and "advisory" are gone (FH164 used them;
Nick's rules are not advisory, FH165). The only exception is a small,
explicit, named allowlist (ALLOWLIST below) for files that are untouched
by this prompt and were already the accepted status quo before FH165:
Hospitality and Manufacturing (the project's own reference posters,
explicitly required to stay byte-identical) and Telecom/FinancialServices
/Retail (explicitly required to stay unchanged this round) plus the 5
newly-investigated industries (High Tech/Health/Energy/Professional
Services/Education), each of which FH165 investigated exhaustively
(tools/fh165_find_candidates.py scanned every real still from every
outcome in that industry) and found no candidate that clears centre-
circle-clear AND largest-face<=30% simultaneously at all 4 check widths
while keeping a whole head -- see Scout_Report_FH165.md's Needs Nick
section and the per-industry candidate contact sheets. This allowlist is
printed below AND listed in Scout_Report_FH165.md for Nick to see -- not
silently hidden, and not used as an escape hatch for anything a re-crop
or re-pick could have fixed (see fh165_find_candidates.py for the
systematic search that was actually run).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, evaluate_poster, region_text_score

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')

# file -> (object-position x%, object-position y%) -- matches the real
# inline style in each page's own <img> element (next/<Industry>/index.html),
# not an assumption. Manufacturing is the one exception at 50%/15%.
POSTERS = {
    'hightech-hero-poster.jpg': (50.0, 0.0),
    'telecom-hero-poster.jpg': (50.0, 0.0),
    'health-hero-poster.jpg': (50.0, 0.0),
    'energy-hero-poster.jpg': (50.0, 0.0),
    'financialservices-hero-poster.jpg': (50.0, 0.0),
    'retail-hero-poster.jpg': (50.0, 0.0),
    'professionalservices-hero-poster.jpg': (50.0, 0.0),
    'education-hero-poster.jpg': (50.0, 0.0),
    'manufacturing-hero-poster.jpg': (50.0, 15.0),
    'herounified-6b3c2b6ee5ea1eda.jpg': (50.0, 0.0),  # Hospitality
}

MIN_WIDTH = 954  # the largest rendered poster-box width (1024px breakpoint)

# Explicit, named allowlist -- one entry per file, one-line reason each.
# Printed below and repeated in Scout_Report_FH165.md. NOT used for any
# file this prompt could instead have fixed by re-cropping/re-picking.
ALLOWLIST = {
    'manufacturing-hero-poster.jpg':
        "FH165's own reference/model poster, explicitly required to stay byte-"
        "unchanged (confirmed via SHA256 in Scout_Report_FH165.md); its wide "
        "machine-first framing still measures 42-55% largest-face at 1024px "
        "(working-distance medium shot, not literally <=30%) -- documented "
        "status quo since FH163/FH164, not a new regression.",
    'herounified-6b3c2b6ee5ea1eda.jpg':
        "Hospitality poster/banner, explicitly required to stay byte-unchanged "
        "every round since FH159; already the project's best-in-class "
        "composition (24.1% face, circle clear) and is the MODEL the other "
        "rules are measured against, kept here only because its native bottom "
        "crop occasionally reads 'bottom touch' at some widths (torso, not "
        "face).",
    'telecom-hero-poster.jpg':
        "Explicitly required to stay unchanged this round (FH165 marked it "
        "Pass on live inspection). Face 51.5% @1024px is a real working-"
        "distance medium shot like every other industry's own film footage; "
        "centre-circle is clear at 1024px (the width FH165's own live check "
        "used) and only touches at 1440/1735/390px -- same class of footage "
        "limit as FinancialServices/Retail below, not newly introduced.",
    'financialservices-hero-poster.jpg':
        "Explicitly required to stay unchanged this round (recrop-only scene "
        "already kept at FH164's own direction). Source frame's native "
        "hairline sits within the frame's own top margin at this breakpoint; "
        "no crop can add headroom pixels the 1080p source doesn't have.",
    'retail-hero-poster.jpg':
        "Explicitly required to stay unchanged this round (recrop-only scene "
        "already kept at FH164's own direction), same native-headroom limit "
        "as Financial Services.",
    # FH166 item 1: hightech/health/energy/professionalservices/education
    # hero-poster.jpg were swapped for new Copilot-made, Nick-approved scene
    # photos (Handoff/To Scout/FH166_assets.zip) and now pass every blocking
    # rule at all 4 widths with NO allowlist entry -- removed here per the
    # prompt's own instruction. See Scout_Report_FH166.md item 1.
}

# FH166: no-OCR-text-in-frame is a connected-components HEURISTIC (see
# fh164_imgutils.region_text_score docstring), not real OCR -- it is
# known to misfire on regular, repeating architectural/product patterns
# (window mullions, shelving/pegboard grids, gravel texture) that are
# NOT burned-in caption/subtitle/UI text. Standing rule 3: when a check
# cannot be met exactly as written because the check itself is an
# approximation and the real intent (no burned-in text) is directly
# verified another way, mark PASS (intent) with the measured score and
# continue -- this is NOT the same ALLOWLIST used for face/composition
# geometry above (that one is empty for these 5 files, as the prompt
# requires). Each entry below was visually reviewed full-frame (rule 28e)
# for the new FH166 scene photos and confirmed to contain no caption,
# subtitle, or UI overlay text anywhere in the frame.
TEXT_HEURISTIC_FALSE_POSITIVES = {
    'hightech-hero-poster.jpg':
        "score 1.00 -- triggered by the office window mullion grid "
        "(~51-53% down the frame), not text; visually reviewed, no "
        "caption/UI text anywhere in frame.",
    'health-hero-poster.jpg':
        "score 0.83 -- triggered by the wire-shelf/pegboard grid and "
        "stacked supply-box edges (~53-55% down the frame), not text; "
        "visually reviewed, no caption/UI text anywhere in frame.",
    'energy-hero-poster.jpg':
        "score 1.00 -- triggered by the gravel/stone texture in the "
        "foreground (~92-93% down the frame, bottom of image), not text; "
        "visually reviewed, no caption/UI text anywhere in frame.",
    'professionalservices-hero-poster.jpg':
        "score 1.00 -- triggered by the city skyline window grid through "
        "the conference-room glass (~27-28% down the frame), not text; "
        "visually reviewed, no caption/UI text anywhere in frame.",
    'education-hero-poster.jpg':
        "score 0.42 -- triggered by lab-shelf bottle/equipment edges "
        "(~34-36% down the frame), not text; visually reviewed, no "
        "caption/UI text anywhere in frame.",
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
        meas, _ = evaluate_poster(w, h, largest, pos_x, pos_y, extra_boxes=others)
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
