#!/usr/bin/env python3
"""FH143: rebuild Manufacturing_5 once, substituting only the fixed
'10:30 AM | THE FIX' still (scene index 4) for the device-screen fix,
keeping every other scene's still exactly as it already is in the
PASTE-10-rebuilt film. Same method as rebuild_outcome_film.py / the FH141
"the plan" fix: frozen stills, 0.8s xfade crossfades, original audio
untouched, no stabilization.
"""
import json
import os
import subprocess
import tempfile

import cv2
import numpy as np

INPUT = "Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_5_Installed_Equipment_Service.mp4"
OUTPUT = "Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_5_Installed_Equipment_Service_NEW.mp4"
FIXED_STILL = "qa/device_audit/Manufacturing_5_the-fix_FIXED_composite.png"
FIXED_SCENE_INDEX = 4
CROSSFADE = 0.8
WIDTH, HEIGHT = 1920, 1080


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
        check=True, capture_output=True, text=True).stdout
    return float(json.loads(out)["format"]["duration"])


def detect_scenes(video, threshold=40, min_scene=1.5):
    duration = probe_duration(video)
    with tempfile.TemporaryDirectory() as td:
        pattern = os.path.join(td, "f_%05d.png")
        subprocess.run(["ffmpeg", "-y", "-i", video, "-vf", "fps=2", pattern], check=True, capture_output=True)
        import glob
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
                transitions.append((times[i] + times[j - 1]) / 2.0)
                i = j
            else:
                i += 1
        bounds = [0.0]
        for t in transitions:
            if t - bounds[-1] >= min_scene:
                bounds.append(t)
        bounds.append(duration)
        return list(zip(bounds[:-1], bounds[1:])), duration


def main():
    scenes, duration = detect_scenes(INPUT)
    print(f"detected {len(scenes)} scenes: {scenes}")
    n = len(scenes)
    t = CROSSFADE

    with tempfile.TemporaryDirectory() as td:
        stills = []
        for i, (s, e) in enumerate(scenes):
            still_path = os.path.join(td, f"scene_{i:02d}.png")
            if i == FIXED_SCENE_INDEX:
                from PIL import Image
                Image.open(FIXED_STILL).convert("RGB").resize((WIDTH, HEIGHT), Image.LANCZOS).save(still_path)
                print(f"scene {i}: using fixed still {FIXED_STILL}")
            else:
                grab_t = s + (e - s) * 0.5
                subprocess.run([
                    "ffmpeg", "-y", "-ss", str(grab_t), "-i", INPUT, "-vframes", "1",
                    "-vf", f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,crop={WIDTH}:{HEIGHT}",
                    still_path,
                ], check=True, capture_output=True)
            stills.append(still_path)

        holds = []
        for i, (s, e) in enumerate(scenes):
            natural = e - s
            holds.append(natural + t if i < n - 1 else natural)

        inputs = []
        for i, still in enumerate(stills):
            inputs += ["-loop", "1", "-t", f"{holds[i]:.3f}", "-i", still]

        filter_parts = []
        label = "0:v"
        cum = holds[0]
        for i in range(1, n):
            out_label = f"v{i}" if i < n - 1 else "vout"
            offset = cum - t
            filter_parts.append(f"[{label}][{i}:v]xfade=transition=fade:duration={t}:offset={offset:.3f}[{out_label}]")
            label = out_label
            cum = cum + holds[i] - t

        filter_complex = ";".join(filter_parts)
        cmd = [
            "ffmpeg", "-y", *inputs, "-i", INPUT,
            "-filter_complex", filter_complex,
            "-map", "[vout]", "-map", f"{n}:a",
            "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "copy", "-movflags", "+faststart",
            OUTPUT,
        ]
        subprocess.run(cmd, check=True)

    out_duration = probe_duration(OUTPUT)
    print(json.dumps({
        "source_duration": duration, "output_duration": out_duration,
        "delta": round(out_duration - duration, 3), "scenes": scenes,
    }, indent=2))


if __name__ == "__main__":
    main()
