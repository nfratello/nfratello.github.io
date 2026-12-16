#!/usr/bin/env python3
"""FH139 PASTE 10 step 5: batch rebuild every outcome film with zero camera
motion, auto-detecting scene boundaries from the shared "TIME | PHASE"
eyebrow-label region (top-left) the same way tools/find_scenes2.py does
manually, then handing off to tools/rebuild_outcome_film.py.

For each video:
  1. Extract frames at 2fps, diff a top-left label-region crop between
     consecutive frames (MSE).
  2. Any run of frames with MSE above --threshold is a transition; take its
     midpoint as a scene-cut timestamp. A trailing low-amplitude transition
     (e.g. the "Better together" card dissolving into the plain end card)
     is caught the same way, since the end card's label-region is blank
     where the previous card had text -- no special-casing needed as long
     as the threshold is low enough.
  3. Call rebuild_outcome_film.py with the resulting scene list.
  4. Re-probe output duration vs source and print a one-line PASS/FAIL per
     video so a human can spot-check anything with a large discrepancy or
     a suspiciously small scene count.

Usage: python tools/batch_rebuild_outcomes.py <file_with_one_path_per_line> [--threshold 40] [--min-scene 1.5]
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import glob

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
        check=True, capture_output=True, text=True).stdout
    return float(json.loads(out)["format"]["duration"])


def detect_scenes(video, threshold, min_scene):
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
        # find transition zones: runs where mse > threshold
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
        # build scene boundary list, merging transitions closer than min_scene apart
        bounds = [0.0]
        for t in transitions:
            if t - bounds[-1] >= min_scene:
                bounds.append(t)
        bounds.append(duration)
        scenes = list(zip(bounds[:-1], bounds[1:]))
        return scenes, duration


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("list_file")
    ap.add_argument("--threshold", type=float, default=40)
    ap.add_argument("--min-scene", type=float, default=1.5)
    ap.add_argument("--crossfade", type=float, default=0.8)
    ap.add_argument("--apply", action="store_true", help="copy the rebuilt file back over the source; default is dry-run into _fh139b_work/batch/")
    args = ap.parse_args()

    with open(args.list_file) as f:
        videos = [line.strip() for line in f if line.strip()]

    out_dir = os.path.join("_fh139b_work", "batch")
    os.makedirs(out_dir, exist_ok=True)

    results = []
    for video in videos:
        try:
            scenes, duration = detect_scenes(video, args.threshold, args.min_scene)
            scene_spec = ",".join(f"{s:.2f}-{e:.2f}" for s, e in scenes)
            base = os.path.splitext(os.path.basename(video))[0]
            out_path = os.path.join(out_dir, base + "_nomove.mp4")
            subprocess.run([
                sys.executable, os.path.join(HERE, "rebuild_outcome_film.py"),
                video, out_path, "--scenes", scene_spec, "--crossfade", str(args.crossfade),
            ], check=True, capture_output=True, text=True)
            out_duration = probe_duration(out_path)
            delta = out_duration - duration
            ok = abs(delta) < 0.5 and len(scenes) >= 2
            if args.apply and ok:
                import shutil
                shutil.copyfile(out_path, video)
            results.append({
                "video": video, "scenes": len(scenes), "duration": round(duration, 2),
                "out_duration": round(out_duration, 2), "delta": round(delta, 3),
                "ok": ok, "out_path": out_path,
            })
            print(f"{'OK  ' if ok else 'WARN'} {video}  scenes={len(scenes)} dur={duration:.2f}->{out_duration:.2f} (d={delta:+.3f})")
        except Exception as e:
            results.append({"video": video, "error": str(e), "ok": False})
            print(f"FAIL {video}  error={e}")

    with open(os.path.join(out_dir, "_batch_results.json"), "w") as f:
        json.dump(results, f, indent=2)

    fails = [r for r in results if not r.get("ok")]
    print(f"\n{len(results) - len(fails)}/{len(results)} OK, {len(fails)} need review")


if __name__ == "__main__":
    main()
