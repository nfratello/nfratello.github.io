#!/usr/bin/env python3
"""FH167: render every page of the approved mockup PDF to a PNG, for the
report's side-by-side (live page vs mockup page) and for finding the "all
10 heroes side by side" last page to match in FH167_heroes_1735.jpg."""
import fitz
import os
import sys

REPO = os.path.join(os.path.dirname(__file__), '..')
PDF = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH167_assets\Hub_Industry_Heroes_Mockup_Dec22.pdf"
OUT = os.path.join(REPO, 'tools', 'fh167_mockup_pages')
os.makedirs(OUT, exist_ok=True)

doc = fitz.open(PDF)
print(f'{len(doc)} pages')
for i, page in enumerate(doc):
    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
    out_path = os.path.join(OUT, f'page{i+1:02d}.png')
    pix.save(out_path)
    print(out_path, pix.width, pix.height)
