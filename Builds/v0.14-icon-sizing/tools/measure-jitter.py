#!/usr/bin/env python3
"""FH139: measure background frame-to-frame jitter in an outcome video.

Samples frames from one or more scene windows, computes a phase-correlation
translation estimate between consecutive frames (OpenCV cv2.phaseCorrelate),
then reports the jitter as the std-dev of the *residual* motion after
subtracting a smooth (linear) trend across the window. A calm Ken-Burns move
has near-zero residual; integer-pixel-rounded zoompan motion shows up as a
sawtooth residual of ~0.3-0.7px. Also flags non-monotonic motion (pan
direction reversals) within a window.

Usage:
  python tools/measure-jitter.py <video.mp4> [--start 0] [--duration 999] [--fps 10] [--crop-margin 0.08]

Exit code 0 always; prints a JSON summary to stdout.
"""
import argparse
import json
import subprocess
import sys
import tempfile
import os
import glob

import cv2
import numpy as np


def extract_frames(video, start, duration, fps, outdir):
    pattern = os.path.join(outdir, "f_%05d.png")
    cmd = [
        "ffmpeg", "-y", "-ss", str(start), "-t", str(duration), "-i", video,
        "-vf", f"fps={fps}", pattern,
    ]
    subprocess.run(cmd, check=True, capture_output=True)
    return sorted(glob.glob(os.path.join(outdir, "f_*.png")))


def jitter_for_window(video, start, duration, fps, crop_margin):
    with tempfile.TemporaryDirectory() as td:
        frames = extract_frames(video, start, duration, fps, td)
        if len(frames) < 4:
            return None
        imgs = []
        for f in frames:
            im = cv2.imread(f, cv2.IMREAD_GRAYSCALE)
            if im is None:
                continue
            h, w = im.shape
            my, mx = int(h * crop_margin), int(w * crop_margin)
            im = im[my:h - my, mx:w - mx].astype(np.float32)
            imgs.append(im)
        if len(imgs) < 4:
            return None
        dxs, dys = [], []
        win = cv2.createHanningWindow((imgs[0].shape[1], imgs[0].shape[0]), cv2.CV_32F)
        for i in range(1, len(imgs)):
            (dx, dy), _ = cv2.phaseCorrelate(imgs[i - 1] * win, imgs[i] * win)
            dxs.append(dx)
            dys.append(dy)
        dxs = np.array(dxs)
        dys = np.array(dys)
        n = len(dxs)
        t = np.arange(n)
        # Remove the smooth (linear) trend = the intended Ken-Burns motion;
        # what's left is jitter/noise.
        def residual_std(vals):
            if n < 2:
                return 0.0
            coeffs = np.polyfit(t, vals, 1)
            trend = np.polyval(coeffs, t)
            return float(np.std(vals - trend))

        jitter_x = residual_std(dxs)
        jitter_y = residual_std(dys)
        jitter = float(np.sqrt(jitter_x ** 2 + jitter_y ** 2))

        # Monotonic check: sign of frame-to-frame delta should not flip
        # (ignoring near-zero noise) for a single-direction Ken Burns move.
        signs_x = np.sign(np.round(dxs, 2))
        signs_y = np.sign(np.round(dys, 2))
        nz_x = signs_x[signs_x != 0]
        nz_y = signs_y[signs_y != 0]
        monotonic = True
        if len(nz_x) > 2 and len(set(nz_x.tolist())) > 1:
            monotonic = False
        if len(nz_y) > 2 and len(set(nz_y.tolist())) > 1:
            monotonic = False

        return {
            "jitter_px": round(jitter, 3),
            "jitter_x_px": round(jitter_x, 3),
            "jitter_y_px": round(jitter_y, 3),
            "monotonic": monotonic,
            "frames_sampled": n + 1,
        }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--start", type=float, default=0)
    ap.add_argument("--duration", type=float, default=999)
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--crop-margin", type=float, default=0.12,
                     help="fractional margin cropped from each edge before correlation, "
                          "to exclude any fixed overlay pane/caption area")
    args = ap.parse_args()

    result = jitter_for_window(args.video, args.start, args.duration, args.fps, args.crop_margin)
    print(json.dumps({"video": args.video, "start": args.start, "duration": args.duration, **(result or {"error": "not enough frames"})}, indent=2))


if __name__ == "__main__":
    main()
