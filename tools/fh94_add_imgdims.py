"""FH94 step 2b: add explicit width/height (or aspect-ratio) to <img> tags
that are missing both, so the browser can reserve layout space before the
image loads and avoid content jumping around while scrolling/landing on an
anchor. Only touches tags that currently have neither width= nor
aspect-ratio anywhere in the tag.
"""
import base64
import glob
import io
import os
import re

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO_RATIO = (337.6, 72.0)  # viewBox of icons/microsoft-logo-full.svg

IMG_RE = re.compile(r'<img\b[^>]*>')
SRC_RE = re.compile(r'src="([^"]+)"')


def dims_for_src(src, html_dir):
    if src.startswith('data:image'):
        b64 = src.split(',', 1)[1]
        data = base64.b64decode(b64)
        with Image.open(io.BytesIO(data)) as im:
            return im.size
    if src.startswith('http'):
        if 'microsoft-logo-full.svg' in src:
            return LOGO_RATIO
        return None
    path = os.path.normpath(os.path.join(html_dir, src))
    if not os.path.isfile(path):
        return None
    if path.lower().endswith('.svg'):
        text = open(path, encoding='utf-8', errors='ignore').read()
        m = re.search(r'viewBox="[\d.\-]+\s+[\d.\-]+\s+([\d.]+)\s+([\d.]+)"', text)
        if m:
            return float(m.group(1)), float(m.group(2))
        return None
    with Image.open(path) as im:
        return im.size


def process_file(path):
    html = open(path, encoding='utf-8').read()
    html_dir = os.path.dirname(path)
    changed = 0
    skipped = 0

    def repl(m):
        nonlocal changed, skipped
        tag = m.group(0)
        if 'width=' in tag or 'aspect-ratio' in tag:
            return tag
        sm = SRC_RE.search(tag)
        if not sm:
            skipped += 1
            return tag
        src = sm.group(1)
        dims = dims_for_src(src, html_dir)
        if not dims:
            skipped += 1
            return tag
        w, h = dims
        if w <= 0 or h <= 0:
            skipped += 1
            return tag
        ratio = round(w / h, 4)
        # Use CSS aspect-ratio so pages keep their existing CSS width/height
        # (clamp()/percent sizing) while still reserving the correct box.
        self_closing = tag.rstrip().endswith('/>')
        body = tag[:-2].rstrip() if self_closing else tag[:-1].rstrip()
        close = ' />' if self_closing else '>'
        existing_style = re.search(r'style="([^"]*)"', body)
        if existing_style:
            new_style = existing_style.group(1).rstrip(';') + f';aspect-ratio:{ratio}'
            body = body[:existing_style.start()] + f'style="{new_style}"' + body[existing_style.end():]
        else:
            body = body + f' style="aspect-ratio:{ratio}"'
        new_tag = body + close
        changed += 1
        return new_tag

    new_html = IMG_RE.sub(repl, html)
    if changed:
        open(path, 'w', encoding='utf-8', newline='').write(new_html)
    return changed, skipped


def main():
    files = ['Intelligent_Business_Process_Hub/index.html'] + glob.glob(
        'Intelligent_Business_Process_Hub/*/index.html'
    ) + ['Frontier_Home.html', 'index.html', 'Frontier_Style_Guide.html']
    total_changed = 0
    total_skipped = 0
    for f in files:
        full = os.path.join(ROOT, f)
        if not os.path.isfile(full):
            continue
        c, s = process_file(full)
        if c or s:
            print(f, 'changed', c, 'skipped(no dims found)', s)
        total_changed += c
        total_skipped += s
    print('TOTAL changed', total_changed, 'skipped', total_skipped)


if __name__ == '__main__':
    main()
