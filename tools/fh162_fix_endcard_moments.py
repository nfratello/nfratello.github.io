#!/usr/bin/env python3
"""FH162 follow-up: fix the "moment5" frames that landed on the film's
black end-card (0.90*duration was too close to the end on shorter clips).
Re-extracts at progressively earlier timestamps (duration-8, -11, -14, -18s)
until the frame is not a dark/near-black card, using the same safe crop."""
import glob, os, re, subprocess
import numpy as np
from PIL import Image

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
NEXTJS = open(os.path.join(REPO, 'next', 'next.js'), encoding='utf-8').read()
FILMS = dict(re.findall(r"(\w+): \{\s*src: '([^']+)'", NEXTJS))
CROP = 'crop=880:860:1000:0'

DATA_DIR = os.path.join(REPO, 'tools', 'fh150-gen', 'data')


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return float(out.strip())


def brightness(path):
    return float(np.asarray(Image.open(path).convert('L')).mean())


def film_for(industry_slug, outcome_n):
    key = f'{industry_slug}_outcome{outcome_n}'
    rel = FILMS.get(key)
    if not rel:
        return None
    return os.path.join(REPO, rel.lstrip('/').replace('/', os.sep))


fixed, still_bad = [], []
for f in glob.glob(os.path.join(IMG, '*-moment5.jpg')):
    im = np.asarray(Image.open(f).convert('L'))
    if im.mean() >= 25:
        continue
    base = os.path.basename(f)[:-len('-moment5.jpg')]
    # base = '<industryslug>-<outcomeslug>'; find which data file/outcome this is
    found = None
    for data_file in glob.glob(os.path.join(DATA_DIR, '*.js')):
        slug = os.path.basename(data_file)[:-3]
        if base.startswith(slug + '-'):
            outcome_slug = base[len(slug) + 1:]
            found = (slug, outcome_slug)
            break
    if not found:
        still_bad.append((f, 'no data-file match')); continue
    slug, outcome_slug = found
    data_text = open(os.path.join(DATA_DIR, slug + '.js'), encoding='utf-8').read()
    m = re.search(r"slug: '" + re.escape(outcome_slug) + r"'[\s\S]*?folderName", data_text)
    # derive folderName/outcome index via next.js FILMS keys instead (more reliable)
    industry_folder = re.search(r"folderName: '([^']+)'", data_text).group(1)
    outcomes_order = re.findall(r"slug: '([^']+)'", data_text)
    if outcome_slug not in outcomes_order:
        still_bad.append((f, 'outcome slug not found in data')); continue
    n = outcomes_order.index(outcome_slug) + 1
    film = film_for(industry_folder.lower().replace(' ', ''), n)
    if not film or not os.path.exists(film):
        # try the generator's own slug key (already lowercased data filename)
        film = film_for(slug, n)
    if not film or not os.path.exists(film):
        still_bad.append((f, f'film not found for {slug}_outcome{n}')); continue
    dur = duration(film)
    ok = False
    for back in (8, 11, 14, 18, 22):
        ts = max(1, dur - back)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(ts), '-i', film, '-vf', CROP, '-frames:v', '1', f], check=True)
        if brightness(f) >= 40:
            fixed.append((f, ts, round(brightness(f), 1)))
            ok = True
            break
    if not ok:
        still_bad.append((f, 'no bright-enough frame found in last 22s'))

print(f'{len(fixed)} fixed, {len(still_bad)} still needing attention')
for x in fixed:
    print(' fixed:', x)
for x in still_bad:
    print(' STILL BAD:', x)
