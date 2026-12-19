#!/usr/bin/env python3
"""FH139 PASTE 10: rebuild an outcome film with NO camera motion.

Each scene becomes one frozen still (grabbed from the scene's own clean
mid-point so it is never a part-blended frame), scaled/cropped identically
to the source resolution, chained with fixed-length crossfades (default
0.8s) via ffmpeg's xfade filter. Original audio (narration/captions track)
is copied byte-for-byte and the final video duration is kept equal to the
source duration, so narration and the .srt/.vtt stay in sync. Overlays
(Cowork pane, titles, captions baked into the picture) are whatever was
already composited into the chosen still -- since this script freezes the
whole frame, an overlay that was already fixed-in-place in the source stays
exactly in place; it never shifts between scenes because each scene is its
own completely independent still.

Do NOT run this (or any stabilization filter) across an already-edited
multi-scene film as one pass -- scene cuts/crossfades confuse per-frame
motion estimation and will produce new jostling artifacts at every cut.
Rebuild each scene from an original un-stabilized single frame instead.

Usage:
  python tools/rebuild_outcome_film.py <input.mp4> <output.mp4> \
      --scenes "0-6.0,6.0-15.75,15.75-24.25,24.25-32.5,32.5-38.75,38.75-45.25,45.25-53.0,53.0-END" \
      [--crossfade 0.8] [--width 1920] [--height 1080]
"""
import argparse
import subprocess
import tempfile
import os
import json


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "json", path],
        check=True, capture_output=True, text=True).stdout
    return float(json.loads(out)["format"]["duration"])


def has_audio(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path],
        check=True, capture_output=True, text=True).stdout
    return bool(out.strip())


def parse_scenes(spec, total_duration):
    scenes = []
    for part in spec.split(","):
        a, b = part.split("-")
        start = float(a)
        end = total_duration if b.strip().upper() == "END" else float(b)
        scenes.append((start, end))
    return scenes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--scenes", required=True,
                     help="comma-separated start-end pairs in seconds, e.g. 0-6.0,6.0-15.75,... ; last pair may end with END")
    ap.add_argument("--crossfade", type=float, default=0.8)
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--still-fraction", type=float, default=0.5,
                     help="where in each scene window to grab the frozen still (0=start,1=end,0.5=middle)")
    args = ap.parse_args()

    total_duration = probe_duration(args.input)
    scenes = parse_scenes(args.scenes, total_duration)
    n = len(scenes)
    t = args.crossfade

    with tempfile.TemporaryDirectory() as td:
        stills = []
        for i, (s, e) in enumerate(scenes):
            grab_t = s + (e - s) * args.still_fraction
            still_path = os.path.join(td, f"scene_{i:02d}.png")
            subprocess.run([
                "ffmpeg", "-y", "-ss", str(grab_t), "-i", args.input,
                "-vframes", "1",
                "-vf", f"scale={args.width}:{args.height}:force_original_aspect_ratio=increase,crop={args.width}:{args.height}",
                still_path,
            ], check=True, capture_output=True)
            stills.append(still_path)

        # Hold duration for each still: natural scene length, +crossfade
        # tacked onto every clip except the last, so that after each xfade
        # eats `t` seconds from the overlap, the final timeline length still
        # equals the original total duration (keeps narration/captions in sync).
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
            filter_parts.append(
                f"[{label}][{i}:v]xfade=transition=fade:duration={t}:offset={offset:.3f}[{out_label}]"
            )
            label = out_label
            cum = cum + holds[i] - t

        filter_complex = ";".join(filter_parts)
        vmap = "[vout]" if n > 1 else "0:v"
        audio_present = has_audio(args.input)

        cmd = ["ffmpeg", "-y", *inputs, "-i", args.input]
        if filter_complex:
            cmd += ["-filter_complex", filter_complex]
        cmd += ["-map", vmap]
        if audio_present:
            cmd += ["-map", f"{n}:a"]
        cmd += [
            "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "copy",
            "-movflags", "+faststart",
            args.output,
        ]
        subprocess.run(cmd, check=True)

    out_duration = probe_duration(args.output)
    print(json.dumps({
        "input": args.input,
        "output": args.output,
        "source_duration": total_duration,
        "output_duration": out_duration,
        "delta": round(out_duration - total_duration, 3),
        "scenes": scenes,
    }, indent=2))


if __name__ == "__main__":
    main()
