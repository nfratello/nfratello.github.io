#!/usr/bin/env python3
"""FH161 item 2: make every film-length chip and lightbox label equal the real file duration, shown the way the
player shows it (minutes:seconds, rounded down). Reads next/next.js (key -> film file), ffprobes each file, then
rewrites, in every next/**/*.html:
  - the time after each playFilm('<key>') (hero "Watch the story" chip, outcome-table chips, "Watch how it works" labels)
and in next/next.js the trailing time of each outcome label. Idempotent; prints every change.
Usage: python tools/fh161_sync_chips.py [--check]   (--check only reports)"""
import glob, os, re, subprocess, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEXT = os.path.join(REPO, "next")
CHECK = "--check" in sys.argv

js = open(os.path.join(NEXT, "next.js"), encoding="utf-8").read()
films = dict(re.findall(r"(\w+): \{\s*src: '([^']+)'", js))


def real(key):
    f = os.path.join(REPO, films[key].lstrip("/").replace("/", os.sep))
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                             capture_output=True, text=True, check=True).stdout.strip())
    s = int(d)
    return "%d:%02d" % (s // 60, s % 60)


D = {k: real(k) for k in films}
changes = 0

# next.js labels: "Name: M:SS" on outcome films only (the *_vision labels carry no time)
def label_sync(text):
    global changes
    out, last = [], 0
    for m in re.finditer(r"(\w+): \{\s*src: '[^']+',\s*label: '[^']*?: (\d+:\d\d)'", text):
        key, old = m.group(1), m.group(2)
        if D[key] != old:
            changes += 1
            print("next.js", key, old, "->", D[key])
            out.append(text[last:m.start(2)] + D[key])
            last = m.end(2)
    out.append(text[last:])
    return "".join(out)
js2 = label_sync(js)
if js2 != js and not CHECK:
    open(os.path.join(NEXT, "next.js"), "w", encoding="utf-8", newline="").write(js2)

TIME = r"(?<![\d.:])\d{1,2}:\d\d(?!\d)"
for p in glob.glob(os.path.join(NEXT, "**", "*.html"), recursive=True):
    t = open(p, encoding="utf-8", newline="").read()
    out, pos = [], 0
    for m in re.finditer(r"playFilm\('(\w+)'\)", t):
        key = m.group(1)
        if key not in D:
            continue
        nxt = re.search(r"playFilm\('", t[m.end():])
        end = m.end() + (nxt.start() if nxt else 900)
        end = min(end, m.end() + 900)
        tm = re.search(TIME, t[m.end():end])
        if not tm:
            continue
        a, b = m.end() + tm.start(), m.end() + tm.end()
        if t[a:b] != D[key] and a >= pos:
            out.append((a, b, D[key]))
            changes += 1
            print(os.path.relpath(p, REPO), key, t[a:b], "->", D[key])
        pos = b
    if out and not CHECK:
        for a, b, v in reversed(out):
            t = t[:a] + v + t[b:]
        open(p, "w", encoding="utf-8", newline="").write(t)
print("changes:", changes)
