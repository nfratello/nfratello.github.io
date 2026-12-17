#!/usr/bin/env python3
"""FH141: extract one representative still per scene from every outcome
video (reusing the FH139 label-region scene detector), plus build a
labeled contact sheet per industry so the stills can be reviewed quickly.

Usage: python tools/fh141_extract_scenes.py
"""
import json
import os
import subprocess
import sys
import tempfile
import glob

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HUB = os.path.join(REPO, "Intelligent_Business_Process_Hub")
OUT = os.path.join(REPO, "qa", "device_audit")
os.makedirs(OUT, exist_ok=True)

INDUSTRIES = ["Hospitality", "AEC", "Education", "Energy", "FinancialServices",
              "Government", "Health", "HighTech", "LegalServices", "Manufacturing",
              "Mobility", "ProfessionalServices", "Retail", "Telecom"]


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
        check=True, capture_output=True, text=True).stdout
    return float(json.loads(out)["format"]["duration"])


def detect_scenes(video, threshold=40, min_scene=1.5):
    duration = probe_duration(video)
    with tempfile.TemporaryDirectory() as td:
        pattern = os.path.join(td, "f_%05d.png")
        subprocess.run(["ffmpeg", "-y", "-i", video, "-vf", "fps=2", pattern],
                        check=True, capture_output=True)
        frames = sorted(glob.glob(os.path.join(td, "f_*.png")))
        mses = [0.0]
        prev = None
        for f in frames:
            im = cv2.imread(f, cv2.IMREAD_GRAYSCALE)
            crop = im[30:110, 20:420].astype(np.float32)
            if prev is not None:
                mses.append(float(np.mean((crop - prev) ** 2)))
            prev = crop
        n = len(mses)
        times = [i / 2.0 for i in range(n)]
        transitions = []
        i = 0
        while i < n:
            if mses[i] > threshold:
                j = i
                while j < n and mses[j] > threshold:
                    j += 1
                mid = (times[i] + times[j - 1]) / 2.0
                transitions.append(mid)
                i = j
            else:
                i += 1
        bounds = [0.0]
        for t in transitions:
            if t - bounds[-1] >= min_scene:
                bounds.append(t)
        bounds.append(duration)
        scenes = list(zip(bounds[:-1], bounds[1:]))
        return scenes


def grab_still(video, t, out_path, width=480, height=270):
    subprocess.run([
        "ffmpeg", "-y", "-ss", str(t), "-i", video, "-frames:v", "1",
        "-vf", f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}",
        out_path,
    ], check=True, capture_output=True)


def main():
    manifest = []
    for industry in INDUSTRIES:
        outcomes_dir = os.path.join(HUB, industry, "Outcomes")
        if not os.path.isdir(outcomes_dir):
            continue
        ind_out = os.path.join(OUT, industry)
        os.makedirs(ind_out, exist_ok=True)
        videos = sorted(glob.glob(os.path.join(outcomes_dir, "*.mp4")))
        thumbs = []
        for video in videos:
            base = os.path.splitext(os.path.basename(video))[0]
            try:
                scenes = detect_scenes(video)
            except Exception as e:
                print(f"FAIL detect {video}: {e}")
                continue
            for i, (s, e) in enumerate(scenes):
                mid = s + (e - s) * 0.5
                still_path = os.path.join(ind_out, f"{base}_scene{i:02d}_t{mid:.1f}.png")
                try:
                    grab_still(video, mid, still_path)
                except Exception as ex:
                    print(f"FAIL grab {video} @ {mid}: {ex}")
                    continue
                thumbs.append((still_path, base, i, round(mid, 1)))
                manifest.append({
                    "industry": industry, "video": os.path.relpath(video, REPO),
                    "scene_index": i, "timecode": round(mid, 1),
                    "still": os.path.relpath(still_path, REPO),
                })
            print(f"{industry}/{base}: {len(scenes)} scenes")

        if thumbs:
            build_contact_sheet(thumbs, os.path.join(OUT, f"_contact_{industry}.png"))

    with open(os.path.join(OUT, "_scene_manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print(f"\nTotal stills: {len(manifest)}")


def build_contact_sheet(thumbs, out_path, cols=4, cell_w=480, cell_h=270, label_h=24):
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + label_h)), "white")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("arial.ttf", 16)
    except Exception:
        font = ImageFont.load_default()
    for idx, (path, base, scene_i, t) in enumerate(thumbs):
        r, c = divmod(idx, cols)
        x, y = c * cell_w, r * (cell_h + label_h)
        img = Image.open(path).resize((cell_w, cell_h))
        sheet.paste(img, (x, y))
        label = f"{base[:38]} s{scene_i} @{t}s"
        draw.rectangle([x, y + cell_h, x + cell_w, y + cell_h + label_h], fill="black")
        draw.text((x + 4, y + cell_h + 4), label, fill="white", font=font)
    sheet.save(out_path)
    print(f"contact sheet: {out_path} ({len(thumbs)} thumbs)")


if __name__ == "__main__":
    main()
