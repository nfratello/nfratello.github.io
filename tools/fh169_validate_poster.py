#!/usr/bin/env python3
"""tools/fh169_validate_poster.py -- FH169 item 1: validate a candidate hero
video thumbnail against the same blocking composition rule
(tools/fh165_composition_check.py / tools/fh164_imgutils.py) before it is
wired into the live page, so the replacement is proven to pass before
Nick ever sees it (not just asserted).
Usage: python tools/fh169_validate_poster.py <path-to-image> <pos_x%> <pos_y%> [--pos1024 X Y]"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, evaluate_poster, region_text_score


def main():
    path = sys.argv[1]
    pos_x, pos_y = float(sys.argv[2]), float(sys.argv[3])
    overrides = None
    if '--pos1024' in sys.argv:
        i = sys.argv.index('--pos1024')
        overrides = {'1024': (float(sys.argv[i + 1]), float(sys.argv[i + 2]))}
    arr = load_rgb(path)
    h, w = arr.shape[:2]
    txt = region_text_score(arr)
    print(f'{os.path.basename(path)}: {w}x{h}, pos={pos_x}%/{pos_y}%, text-heuristic={txt:.2f}')
    faces = detect_faces(arr, min_frac=0.08)
    if not faces:
        print('no face detected -- treated as a non-closeup scene, PASS')
        return 0
    largest = max(faces, key=lambda f: f[2] * f[3])
    others = [f for f in faces if f != largest]
    meas, _ = evaluate_poster(w, h, largest, pos_x, pos_y, extra_boxes=others, pos_overrides=overrides)
    fails = []
    for width, row in meas.items():
        print(f"  {width:>5}px  face={row['faceHeightFraction']*100:5.1f}%  "
              f"{'FAIL>30%' if row['faceOver30pct'] else 'ok<=30%':9}  "
              f"circle-overlap={row['centreCircleOverlap']!s:5}  headroom={row['headroomPx']:6.1f}px  "
              f"edge-touch={row['faceTouchesEdge'] or 'none'}")
        if row['faceTouchesEdge'] and row['faceTouchesEdge'] != ['bottom']:
            fails.append(f"@{width}px: face box touches {row['faceTouchesEdge']}")
        if row['faceOver30pct']:
            fails.append(f"@{width}px: largest face {row['faceHeightFraction']*100:.1f}% > 30%")
        if row['centreCircleOverlap']:
            fails.append(f"@{width}px: centre circle overlaps face/hand box")
        if width == '1024' and row['headroomPx'] < 24 and 'top' not in (row['faceTouchesEdge'] or []):
            fails.append(f"@1024px: headroom {row['headroomPx']:.1f}px < 24px")
    if txt > 0.15:
        fails.append(f'text-heuristic {txt:.2f} > 0.15 (possible burned-in text/UI)')
    print('PASS' if not fails else 'FAIL: ' + '; '.join(fails))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
