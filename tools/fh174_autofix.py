#!/usr/bin/env python3
"""FH174: for every story-card photo that fails the extended Image QA gate,
search object-position (crop/position only, no image edits) for the nearest
passing value. Writes the manifest when --apply is given; always writes
tools/fh174-autofix-report.json (fixed / needs-Nick lists)."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import image_qa_gate as g

APPLY = '--apply' in sys.argv
WHY = '--why' in sys.argv
STEP = 1.0
OUT = os.path.join(os.path.dirname(__file__), 'fh174-autofix-report.json')


def free_axis(sw, sh, bw, bh):
    return 'x' if sw / sh > bw / bh else 'y'


def search(fname, path_, arr, sw, sh, entry, bw, bh, width, cur):
    """Returns (best_pos_str or None, already_ok)."""
    cx, cy = cur
    axis = free_axis(sw, sh, bw, bh)
    if not g.check_crop(fname, path_, arr, sw, sh, entry, bw, bh, cx, cy, width):
        return None, True
    vals = [v / 100 for v in np.arange(0, 100 + STEP, STEP)]
    ok = []
    for v in vals:
        px, py = (v, cy) if axis == 'x' else (cx, v)
        if not g.check_crop(fname, path_, arr, sw, sh, entry, bw, bh, px, py, width, cheap_only=True):
            if not g.check_crop(fname, path_, arr, sw, sh, entry, bw, bh, px, py, width):
                ok.append(v)
    if not ok:
        if WHY:
            axis_vals = [(v, g.check_crop(fname, path_, arr, sw, sh, entry, bw, bh, *((v, cy) if axis == 'x' else (cx, v)), width, cheap_only=True)) for v in vals]
            v, d = min(axis_vals, key=lambda t: len(t[1]))
            print(f'  WHY {fname} {width}: best at {v*100:g}% ->', '; '.join(d)[:300])
        return None, False
    curv = cx if axis == 'x' else cy
    runs, run = [], [ok[0]]
    for v in ok[1:]:
        if v - run[-1] <= STEP / 100 + 1e-9:
            run.append(v)
        else:
            runs.append(run); run = [v]
    runs.append(run)
    best = min(runs, key=lambda r: 0 if r[0] <= curv <= r[-1] else min(abs(r[0] - curv), abs(r[-1] - curv)))
    inset = min(0.03, (best[-1] - best[0]) / 2)
    v = min(max(curv, best[0] + inset), best[-1] - inset)
    v = round(v * 100, 2)
    return (f'{v:g}% {cy*100:g}%' if axis == 'x' else f'{cx*100:g}% {v:g}%'), False


def crop_focal(entry_pos, sw, sh, boxes):
    """Intersection of the real crops, inset 4%, as normalised [x,y,w,h]."""
    ix0, iy0, ix1, iy1 = 0, 0, sw, sh
    for (bw, bh, pos) in boxes:
        x0, y0, x1, y1 = g.cover_crop_box(sw, sh, bw / bh, *g.parse_pos(pos))
        ix0, iy0, ix1, iy1 = max(ix0, x0), max(iy0, y0), min(ix1, x1), min(iy1, y1)
    if ix1 <= ix0 or iy1 <= iy0:
        return None
    dx, dy = 0.04 * (ix1 - ix0), 0.04 * (iy1 - iy0)
    return [round((ix0 + dx) / sw, 4), round((iy0 + dy) / sh, 4), round((ix1 - ix0 - 2 * dx) / sw, 4), round((iy1 - iy0 - 2 * dy) / sh, 4)]


def solve(entry, fname, path_, arr, sw, sh):
    box = entry.get('box', 'card')
    changes, stuck = {}, []
    bw, bh, _ = g.box_for_width(box, 1735)
    pos, fine = search(fname, path_, arr, sw, sh, entry, bw, bh, 1735, g.parse_pos(entry.get('objectPosition', '50% 50%')))
    if pos:
        changes['objectPosition'] = pos
    elif not fine:
        stuck.append('wide (>=621px)')
    if box == 'hero':
        nb = g.box_for_width('hero', 390)
        cur = g.parse_pos(entry.get('objectPositionNarrow') or entry.get('objectPosition', '50% 50%'))
        pos, fine = search(fname, path_, arr, sw, sh, entry, nb[0], nb[1], 390, cur)
        if pos:
            changes['objectPositionNarrow'] = pos
        elif not fine:
            stuck.append('narrow (<=860px)')
    return changes, stuck


def main():
    manifest = json.load(open(g.MANIFEST, encoding='utf-8'))
    report = {'fixed': [], 'needsNick': [], 'ok': []}
    for entry in manifest['images']:
        if entry.get('slot') != 'story-card':
            continue
        fname = entry['file']
        path_ = os.path.join(g.IMG, fname)
        im = Image.open(path_).convert('RGB')
        arr = np.array(im)
        sw, sh = im.size
        box = entry.get('box', 'card')
        changes, stuck = solve(entry, fname, path_, arr, sw, sh)
        if stuck and entry.get('focalBox'):
            relaxed = {**entry, 'focalBox': None}
            changes, stuck = solve(relaxed, fname, path_, arr, sw, sh)
            if not stuck:
                final = {**entry, **changes}
                boxes = [(*g.box_for_width(box, 1735)[:2], final.get('objectPosition', '50% 50%'))]
                if box == 'hero':
                    boxes.append((*g.box_for_width('hero', 390)[:2], final.get('objectPositionNarrow') or final.get('objectPosition', '50% 50%')))
                fb = crop_focal(None, sw, sh, boxes)
                if fb:
                    changes['focalBox'] = fb
                    changes['focalBoxSource'] = 'recomputed-fh174 (intersection of real crops at all rendered widths, inset 4%, after person/text-safe repositioning)'
        if stuck:
            report['needsNick'].append({'file': fname, 'stuck': stuck})
        elif changes:
            report['fixed'].append({'file': fname, 'from': entry.get('objectPosition'), 'fromNarrow': entry.get('objectPositionNarrow'), **changes})
            if APPLY:
                entry.update(changes)
        else:
            report['ok'].append(fname)
    json.dump(report, open(OUT, 'w'), indent=1)
    if APPLY:
        open(g.MANIFEST, 'w', encoding='utf-8').write(json.dumps(manifest, indent=1, ensure_ascii=False) + '\n')
    print(f"fixed {len(report['fixed'])}, needs-Nick {len(report['needsNick'])}, ok {len(report['ok'])}")
    for r in report['needsNick']:
        print('  stuck', r['file'], r['stuck'])
    for r in report['fixed']:
        print('  fix', r['file'], r.get('objectPosition'), r.get('objectPositionNarrow'))


if __name__ == '__main__':
    main()
