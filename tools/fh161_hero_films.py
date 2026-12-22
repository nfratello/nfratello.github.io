#!/usr/bin/env python3
"""FH161 items 8 and 9: build the Manufacturing (Marcus Bell) and Education
(Sunita Raghavan) hero films, the same way FH159 built Lucia Ferreira's
(tools/fh159_hightech_hero_film.py, itself the tools/rebuild_outcome_film.py
method): every scene is a FROZEN still (HTML rendered by Playwright), scenes are
chained with fixed 0.8s xfade crossfades, so there is no camera motion by
construction; inside a scene only the baked-in caption changes (hard cut).

The persona's face is only ever the approved banner photo, as already composed
into next/assets/img/<industry>-hero-poster.jpg by tools/fh161_posters.py (that
file is the approved photo plus a blurred navy edge extension; no face is drawn,
regenerated or altered).

Run from the repo root, per film (manufacturing | education):
  python tools/fh161_hero_films.py <film> tts        # narration clips + timeline.json
  python tools/fh161_hero_films.py <film> html       # one HTML per (scene, caption)
  node   tools/fh159-render-frames.js <work>/<film>/html
  python tools/fh161_hero_films.py <film> assemble   # audio, video, .vtt/.srt
Work files go to ../scratch161/<film> (outside the repo).
"""
import asyncio, json, os, subprocess, sys, html as H

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKROOT = os.environ.get("FH161_WORK", os.path.join(os.path.dirname(REPO), "scratch161"))
VOICE = "en-US-AndrewNeural"  # same narrator as the FH159 High Tech film (closest pitch match to the site's other narrators)
XF = 0.8
LEAD_FIRST, LEAD, TAIL, CUE_GAP = 0.15, 1.0, 0.7, 0.3
END_CARD = 5.0
FILE = lambda p: "file:///" + os.path.join(REPO, *p.split("/")).replace("\\", "/")
MSLOGO = FILE("brand/microsoft/Microsoft-logo_rgb_c-wht_trim.png")
I_COPILOT = FILE("icons/MicrosoftCopilot.png")
I_COWORK = FILE("icons/CopilotCowork.png")
I_STUDIO = FILE("icons/CopilotStudio_scalable.png")
D365A = "tools/d365-icons-extracted/Dynamics 365 App Icons/"
I_FIN = FILE(D365A + "Finance_scalable.svg")
I_SCM = FILE(D365A + "SupplyChainManagement_scalable.svg")
I_FS = FILE(D365A + "FieldService_scalable.svg")
I_D365 = FILE("tools/d365-icons-extracted/Dynamics 365 Product Family Icons/Dynamics365_scalable.svg")
ENDCARD_SRC = os.path.join(REPO, "Intelligent_Business_Process_Hub", "Manufacturing", "Manufacturing_Industry_Film_v1.mp4")
ENDCARD_SS = "96.4"  # the official logo-only black end card, same frame every hero film uses

SPEC = json.load(open(os.path.join(REPO, "tools", "fh161-poster-specs.json")))

def pane_rows(rows):
    return '<div class="rows">' + "".join(f'<div class="r"><span>{a}</span><b>{b}</b></div>' for a, b in rows) + "</div>"

def pane_grid(items):
    return '<div class="grid">' + "".join(f'<div class="f"><label>{a}</label><div>{b}</div></div>' for a, b in items) + "</div>"

def chips(items):
    return '<div class="chips">' + "".join(f"<span>{c}</span>" for c in items) + "</div>"

def agent(text):
    return f'<div class="agent"><span class="tag"><img src="{I_STUDIO}">Agent</span><span>{text}</span></div>'

def cow(bubble, title, rows, ch=None, btns=None):
    s = f'<div class="pane"><div class="ph c"><img src="{I_COWORK}">Cowork</div><div class="pb"><div class="bubble">{bubble}</div><div class="h2">{title}</div>{pane_rows(rows)}'
    if ch: s += chips(ch)
    if btns: s += '<div class="btns">' + btns + "</div>"
    return s + "</div></div>"

def d365(icon, app, eye, title, grid, ag=None):
    s = f'<div class="pane"><div class="ph d"><img src="{icon}">{app}</div><div class="pb"><div class="eye">{eye}</div><div class="h2">{title}</div>{pane_grid(grid)}'
    if ag: s += agent(ag)
    return s + "</div></div>"

FILMS = {}

# ------------------------------------------------------------------ Manufacturing: Marcus Bell
FILMS["manufacturing"] = dict(
    industry="Manufacturing", out="Manufacturing_Industry_Film_v2.mp4", poster="manufacturing-hero-poster.jpg",
    company="Contoso Manufacturing", person="Marcus Bell, Maintenance Supervisor",
    disclaimer="Illustrative scenario. Contoso Manufacturing is a fictional company. Mockups are illustrative.",
    title="Six failures predicted, six prevented",
    tagline="A winter maintenance window: the signal, the plan, the booking and the record.",
    tchips=[(I_COPILOT, "Copilot"), (I_FS, "Dynamics 365 Field Service"), (I_SCM, "Dynamics 365 Supply Chain Management"), (I_STUDIO, "Copilot Studio")],
    together=[(I_COPILOT, "Copilot", "Where people direct the work: the question, the plan and the approval for Line 2."),
              (I_STUDIO, "Agents", "Watch every machine around the clock, raise the request and book the work order."),
              (I_D365, "Dynamics 365", "Every alert, work order, spare part and asset record, in one system of record.")],
    tag2="People direct. Agents watch. One record.",
    scenes=[
        dict(id="title", kind="title", photo="a", cues=[
            "One winter morning at Contoso Manufacturing:",
            "a bearing on Line 2 is about to fail.",
        ]),
        dict(id="today", kind="story", photo="a", kicker="5:30 AM | TODAY", title="Today: alerts nobody reads, a repair nobody planned",
             sub="Marcus Bell, Maintenance Supervisor",
             body="Sensor alerts go unread, the part is found at the last minute, and the line stops before anyone can plan the fix.",
             cues=["Today, a failing bearing is found when the machine stops.",
                   "The sensor alerts go unread, and the part is found at the last minute.",
                   "Then it is overtime to catch up on the orders."]),
        dict(id="signal", kind="story", photo="b", kicker="5:50 AM | THE SIGNAL", title="The signal, watched around the clock",
             sub="Marcus Bell, Maintenance Supervisor",
             pane=d365(I_FS, "Dynamics 365 Field Service", "Maintenance request | Line 2", "Vibration drifting on two pumps",
                       [("Asset", "Pump P-204, bearing"), ("Risk", "Failure expected in about 6 days"), ("Second asset", "Pump P-311"), ("Raised", "5:50 AM, overnight")],
                       "Maintenance agent (with a Foundry model): reads the sensors around the clock and raises the maintenance request."),
             cues=["Overnight, a maintenance agent watches the sensors on Line 2.",
                   "Vibration on two pumps has started to drift,",
                   "and the bearing on pump P-204 is likely to fail within a week."]),
        dict(id="ask", kind="story", photo="c", kicker="9:40 AM | THE ASK", title="The ask, answered in one place",
             sub="Marcus Bell, Maintenance Supervisor",
             pane=cow("Which machines are likely to fail this week, and can we fix them without missing an order?", "Likely failures | Line 2",
                      [("Pump P-204", "Bearing, about 6 days"), ("Pump P-311", "Seal, about 9 days"), ("Orders at risk if they stop", "14 open orders"), ("Best window", "Thursday changeover, 2:00 AM")],
                      ["Sensor history", "Production plan", "Spare parts"]),
             cues=["At 9:40, Marcus asks Cowork which machines will fail this week,",
                   "and whether they can be fixed without missing an order.",
                   "Two pumps, and a window that fits."]),
        dict(id="plan", kind="story", photo="a", kicker="10:15 AM | THE PLAN", title="The repair, planned in minutes",
             sub="Marcus Bell, Maintenance Supervisor",
             pane=cow("Plan the repair for pump P-204 without touching an order.", "Repair plan | Pump P-204",
                      [("Window", "Thursday changeover, 2:00 to 4:30 AM"), ("Part", "Bearing 6310, in stock"), ("Technician", "On shift, certified"), ("Late orders caused", "0")],
                      None, '<div class="btn">Approve plan</div><div class="btn o">Edit</div>'),
             cues=["Copilot plans the repair: the Thursday changeover window,",
                   "the bearing already in stock, and a technician on shift.",
                   "Marcus approves it in one step."]),
        dict(id="booking", kind="story", photo="b", kicker="11:00 AM | THE BOOKING", title="Work booked around the production plan",
             sub="Marcus Bell, Maintenance Supervisor",
             pane=d365(I_SCM, "Dynamics 365 Supply Chain Management", "Work order | WO-44718", "Booked into the changeover",
                       [("Work order", "WO-44718, Pump P-204"), ("Spare part", "Bearing 6310, reserved"), ("Schedule", "Thursday 2:00 AM"), ("Customer orders", "None moved")],
                       "Maintenance agent (built in Copilot Studio): books the work order, reserves the part and updates the production schedule."),
             cues=["An agent books the work order around the production plan,",
                   "reserves the spare part, and updates the schedule.",
                   "No customer order is touched."]),
        dict(id="record", kind="story", photo="c", kicker="THURSDAY 2:00 AM | THE FIX", title="One record, kept as it happens",
             sub="Marcus Bell, Maintenance Supervisor",
             pane=d365(I_FS, "Dynamics 365 Field Service", "Asset | Pump P-204", "Fixed in the planned changeover",
                       [("Alert", "Vibration, 5:50 AM Monday"), ("Work order", "WO-44718, completed"), ("Part used", "Bearing 6310"), ("Downtime", "None unplanned")],
                       "Asset history updated from the completed work order."),
             cues=["Thursday at 2:00, the technicians fit the bearing in the changeover.",
                   "Dynamics 365 keeps the record: the alert, the work order,",
                   "the part and the asset history. Six failures predicted, six prevented."]),
        dict(id="together", kind="together", photo="blur", cues=[
            "Copilot is where people direct the work. Agents watch every machine.",
            "Dynamics 365 keeps every work order, part and asset record in one place.",
            "See every Manufacturing outcome on the Intelligent Business Process Hub.",
        ]),
    ])

# ------------------------------------------------------------------ Education: Sunita Raghavan
FILMS["education"] = dict(
    industry="Education", out="Education_Industry_Film_v1.mp4", poster="education-hero-poster.jpg",
    company="Contoso University", person="Sunita Raghavan, Director of Research Finance",
    disclaimer="Illustrative scenario. Contoso University is a fictional institution. Mockups are illustrative.",
    title="A new research award set up the day it arrives",
    tagline="One overnight award: the setup, the terms, every charge and the record.",
    tchips=[(I_COPILOT, "Copilot"), (I_FIN, "Dynamics 365 Finance"), (I_STUDIO, "Copilot Studio"), (I_D365, "Dynamics 365")],
    together=[(I_COPILOT, "Copilot", "Where people direct the work: the question, the terms check and the approval."),
              (I_STUDIO, "Agents", "Draft the setup overnight and watch every charge against the limit."),
              (I_D365, "Dynamics 365", "The grant, the limit, the budget, every charge and the effort statements, in one record.")],
    tag2="People direct. Agents watch. One record.",
    scenes=[
        dict(id="title", kind="title", photo="a", cues=[
            "One overnight email at Contoso University:",
            "a new research award has arrived.",
        ]),
        dict(id="today", kind="story", photo="a", kicker="7:15 AM | TODAY", title="Today: an award notice sitting in an inbox",
             sub="Sunita Raghavan, Director of Research Finance",
             body="The terms are retyped, unusual ones are caught from memory, and the researcher waits weeks for a project number.",
             cues=["Today, a new award notice sits in an inbox.",
                   "The terms are retyped, and unusual ones are caught from memory.",
                   "The researcher waits weeks for a project number."]),
        dict(id="award", kind="story", photo="b", kicker="7:40 AM | THE AWARD", title="The award, drafted overnight",
             sub="Sunita Raghavan, Director of Research Finance",
             pane=d365(I_FIN, "Dynamics 365 Finance", "Award notice | Woodgrove Research Foundation", "Award of $862,500, drafted",
                       [("Grant", "Drafted from the notice"), ("Contract", "Drafted"), ("Project", "Drafted"), ("Held for review", "1 unusual term")],
                       "Award setup agent (built in Copilot Studio): reads the notice overnight, drafts the setup and holds the unusual term."),
             cues=["Overnight, an $862,500 award notice arrives from Woodgrove Research Foundation.",
                   "An award setup agent drafts the grant, the contract and the project,",
                   "and holds one unusual term for review."]),
        dict(id="terms", kind="story", photo="c", kicker="8:20 AM | THE TERMS", title="The terms, checked in one place",
             sub="Sunita Raghavan, Director of Research Finance",
             pane=cow("A new research award just arrived. Set it up and check it against the terms.", "Sponsor terms vs standard setup",
                      [("Differences found", "4"), ("Indirect costs", "Capped at 15 percent"), ("Cost share", "Required, year 1"), ("Held term", "Equipment approval")],
                      ["Award notice", "Standard setup", "Sponsor terms"]),
             cues=["At 8:20, Sunita asks Cowork to check the award against the terms.",
                   "It compares the sponsor's terms with the standard setup",
                   "and finds four differences, including a 15 percent indirect cost cap."]),
        dict(id="setup", kind="story", photo="a", kicker="9:30 AM | THE SETUP", title="Set up before the first charge",
             sub="Sunita Raghavan, Director of Research Finance",
             pane=d365(I_FIN, "Dynamics 365 Finance", "Grant | Setup", "Funding limit and budget in place",
                       [("Funding limit", "$862,500"), ("Cost share", "Set up"), ("Year-1 budget", "Ready for approval"), ("Approved", "9:34 AM, Sunita")],
                       "Funding limit, cost share and year-one budget prepared from the checked terms."),
             cues=["The funding limit, cost share and year-one budget are in place",
                   "before the first charge. Sunita approves the budget.",
                   "The award is set up the day it arrives."]),
        dict(id="spend", kind="story", photo="b", kicker="3:40 PM | THE SPEND", title="Every charge watched against the limit",
             sub="Sunita Raghavan, Director of Research Finance",
             pane=d365(I_FIN, "Dynamics 365 Finance", "Purchase | Lab equipment", "Checked before it is ordered",
                       [("Charge", "First equipment purchase"), ("Budget line", "Equipment, within limit"), ("Sponsor approval", "Attached"), ("Status", "Ordered")],
                       "Award agent: checks every charge against the grant's budget line and the funding limit before it is ordered."),
             cues=["That afternoon, a lab orders equipment.",
                   "An agent checks the charge against the grant's budget line",
                   "before it is ordered, with the sponsor approval attached."]),
        dict(id="record", kind="story", photo="c", kicker="APRIL 9 | THE RECORD", title="One record, kept as it happens",
             sub="Sunita Raghavan, Director of Research Finance",
             pane=d365(I_FIN, "Dynamics 365 Finance", "Grant | Quarter close", "Invoice and report, three weeks early",
                       [("First invoice", "Posted, three weeks early"), ("Report", "Sent to the sponsor"), ("Effort statements", "3 of 3 confirmed"), ("Over the limit", "Never")],
                       "Invoice, report and effort statements drawn from the one grant record."),
             cues=["Dynamics 365 keeps the record: the grant, the limit, the budget,",
                   "every charge, and the effort statements.",
                   "The first invoice and report go out three weeks early."]),
        dict(id="together", kind="together", photo="blur", cues=[
            "Copilot is where people direct the work. Agents watch every charge.",
            "Dynamics 365 keeps the grant, the limit and the record in one place.",
            "See every outcome on the Intelligent Business Process Hub.",
        ]),
    ])

# ------------------------------------------------------------------ helpers
def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, text=True, **kw)

def dur(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).stdout.strip())

async def _tts_one(text, path, rate):
    import edge_tts
    for attempt in range(6):
        try:
            await edge_tts.Communicate(text, VOICE, rate=rate).save(path)
            return
        except Exception:
            await asyncio.sleep(2 + attempt * 2)
    raise RuntimeError("edge-tts failed for: " + text)

def work(film):
    d = os.path.join(WORKROOT, film)
    os.makedirs(d, exist_ok=True)
    return d

def tts_all(film, rate):
    W = work(film)
    os.makedirs(os.path.join(W, "tts"), exist_ok=True)
    tl, t = [], 0.0
    for si, sc in enumerate(FILMS[film]["scenes"]):
        start = t
        cur = LEAD_FIRST if si == 0 else LEAD
        cues = []
        for ci, text in enumerate(sc["cues"]):
            p = os.path.join(W, "tts", f"{sc['id']}_{ci}.mp3")
            if not (os.path.exists(p) and os.path.getsize(p) > 0):
                asyncio.run(_tts_one(text, p, rate))
            d = dur(p)
            cues.append(dict(text=text, file=p, rel_start=cur, dur=d))
            cur += d + CUE_GAP
        length = cur - CUE_GAP + TAIL
        tl.append(dict(id=sc["id"], start=start, length=length, cues=cues))
        t += length
    json.dump(dict(scenes=tl, total=t, rate=rate), open(os.path.join(W, "timeline.json"), "w"), indent=1)
    print(film, "scenes total", round(t, 2), "+ end card", END_CARD, "=", round(t + END_CARD, 2))

# ------------------------------------------------------------------ html
CSS = open(os.path.join(REPO, "tools", "fh159_hightech_hero_film.py"), encoding="utf-8").read().split('CSS = """')[1].split('"""')[0]
# FH161: the title card keeps the persona's face visible from the first frame, so its text is a left column (x < 1020)
# beside the sharp photo instead of FH159's full-width card over a blurred one.
CSS += """
.tcol{position:absolute;left:120px;top:110px;width:900px}
.tcol .tlogo2{height:62px;display:block}
.tcol .tk2{margin-top:34px;font-size:33px;font-weight:700;color:#5ed8e6;text-transform:uppercase;line-height:1.2}
.tcol .th2{margin-top:20px;font-size:60px;font-weight:700;letter-spacing:-.5px;line-height:1.12}
.tcol .ts2{margin-top:22px;font-size:36px;line-height:50px;color:#c9d2dd}
.tcol .tch2{margin-top:30px;display:flex;flex-wrap:wrap;gap:14px}
.tcol .tch2 span{display:flex;align-items:center;gap:10px;background:#f1f5f7;color:#101b27;border:3px solid #a8e4ec;border-radius:999px;padding:8px 22px 8px 16px;font-size:27px;font-weight:700;height:56px}
.tcol .tch2 img{width:32px;height:32px}
"""

def photo_variants(film):
    """Three framings of the single poster canvas. The head stays right of the fade (x>1080), clear of the
    title/pane (left) and the caption (y>=886), with real space above the hair."""
    spec = SPEC[FILMS[film]["poster"]]
    hx0, hy0, hx1, hy1 = spec["heads"][0]
    out = {}
    for name, h in (("a", 1280), ("b", 1400), ("c", 1520)):
        w = round(h * 1.5)
        left = min(0, max(1920 - w, 1460 - (hx0 + hx1) / 2 * w))
        top = min(0, max(1080 - h, 130 - hy0 * h))
        box = (left + hx0 * w, top + hy0 * h, left + hx1 * w, top + hy1 * h)
        assert box[0] >= 1060 and box[2] <= 1896 and box[1] >= 40 and box[3] <= 870, (film, name, box)
        out[name] = (h, round(left), round(top))
    out["blur"] = out["a"]
    return out

def icon(src, cls=""):
    return f'<img src="{src}" class="{cls}">'

def bg_html(film, variant):
    h, l, t = photo_variants(film)[variant]
    w = round(h * 1.5)
    cls = "bg blur" if variant == "blur" else "bg"
    img = FILE("next/assets/img/" + FILMS[film]["poster"])
    s = f'<div class="{cls}"><img src="{img}" style="height:{h}px;width:{w}px;left:{l}px;top:{t}px"></div>'
    if variant != "blur":
        s += '<div class="fade"></div><div class="vig"></div>'
    return s

def caption_html(text):
    if not text:
        return ""
    words = text.split()
    best, line1, line2 = None, text, ""
    if len(text) > 34:
        for i in range(1, len(words)):
            a, b = " ".join(words[:i]), " ".join(words[i:])
            sc = abs(len(a) - len(b))
            if best is None or sc < best:
                best, line1, line2 = sc, a, b
    inner = f"<span>{H.escape(line1)}</span>" + (f"<br><span>{H.escape(line2)}</span>" if line2 else "")
    return f'<div class="cap">{inner}</div>'

def frame_html(film, sc, cap):
    F = FILMS[film]
    k = sc["kind"]
    body = bg_html(film, sc["photo"])
    if k == "title":
        body += f'''<div class="tcol"><img class="tlogo2" src="{MSLOGO}">
<div class="tk2">{F["company"]} &nbsp;|&nbsp; The 90-second story</div>
<div class="th2">{H.escape(F["title"])}</div>
<div class="ts2">{H.escape(F["tagline"])}</div>
<div class="tch2">{"".join(f'<span>{icon(i)}{n}</span>' for i, n in F["tchips"])}</div></div>'''
    elif k == "together":
        body += '<div class="bt"><div class="lab">Better together</div>'
        for top, (ic, name, text) in zip((234, 390, 546), F["together"]):
            body += f'<div class="card" style="top:{top}px"><div class="t">{icon(ic)}{name}</div><div class="d">{text}</div></div>'
        body += f'<div class="tag2">{F["tag2"]}</div></div>'
    else:
        body += f'<div class="kick">{H.escape(sc["kicker"])}</div><div class="ttl">{H.escape(sc["title"])}</div><div class="sub">{H.escape(sc["sub"])}</div>'
        if sc.get("body"):
            body += f'<div class="body" style="top:250px">{H.escape(sc["body"])}</div>'
        body += sc.get("pane", "")
        body += f'<img class="mslogo" src="{MSLOGO}">'
    body += f'<div class="disc">{F["disclaimer"]}</div>'
    body += caption_html(cap)
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'

def write_html(film):
    d = os.path.join(work(film), "html")
    os.makedirs(d, exist_ok=True)
    for sc in FILMS[film]["scenes"]:
        for ci in range(-1, len(sc["cues"])):
            cap = sc["cues"][ci] if ci >= 0 else ""
            open(os.path.join(d, f"{sc['id']}_{ci + 1}.html"), "w", encoding="utf-8").write(frame_html(film, sc, cap))
    print(film, "html written", len(os.listdir(d)))

# ------------------------------------------------------------------ assemble
def fmt(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"

def assemble(film):
    W = work(film)
    F = FILMS[film]
    OUT = os.path.join(REPO, "Intelligent_Business_Process_Hub", F["industry"], F["out"])
    tl = json.load(open(os.path.join(W, "timeline.json")))
    png = lambda sid, i: os.path.join(W, "html", f"{sid}_{i}.png")
    clips = []
    for si, sc in enumerate(tl["scenes"]):
        timeline = []
        for ci, c in enumerate(sc["cues"]):
            nxt = sc["cues"][ci + 1]["rel_start"] if ci + 1 < len(sc["cues"]) else c["rel_start"] + c["dur"] + 0.1
            if ci == 0 and c["rel_start"] > 0:
                timeline.append((0, c["rel_start"]))
            timeline.append((ci + 1, nxt - c["rel_start"]))
        used = sum(d for _, d in timeline)
        timeline.append((0, sc["length"] - used))
        timeline[-1] = (timeline[-1][0], timeline[-1][1] + XF)  # xfade needs +XF of hold (rebuild_outcome_film.py convention)
        lst = os.path.join(W, f"{sc['id']}.txt")
        with open(lst, "w") as f:
            for idx, d in timeline:
                f.write(f"file '{png(sc['id'], idx).replace(chr(92), '/')}'\nduration {d:.3f}\n")
            f.write(f"file '{png(sc['id'], timeline[-1][0]).replace(chr(92), '/')}'\n")
        out = os.path.join(W, f"{sc['id']}.mp4")
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-vf", "fps=25,format=yuv420p",
             "-c:v", "libx264", "-crf", "10", "-preset", "fast", out])
        clips.append((out, sc["length"] + XF))
    endpng = os.path.join(W, "endcard.png")
    run(["ffmpeg", "-y", "-ss", ENDCARD_SS, "-i", ENDCARD_SRC, "-vframes", "1", endpng])
    endmp4 = os.path.join(W, "end.mp4")
    run(["ffmpeg", "-y", "-loop", "1", "-t", f"{END_CARD:.3f}", "-i", endpng, "-vf", "fps=25,format=yuv420p",
         "-c:v", "libx264", "-crf", "10", "-preset", "fast", endmp4])
    clips.append((endmp4, END_CARD))
    cmd = ["ffmpeg", "-y"]
    for p, _ in clips:
        cmd += ["-i", p]
    parts, label, cum = [], "0:v", clips[0][1]
    for i in range(1, len(clips)):
        o = f"v{i}" if i < len(clips) - 1 else "vout"
        parts.append(f"[{label}][{i}:v]xfade=transition=fade:duration={XF}:offset={cum - XF:.3f}[{o}]")
        label = o
        cum += clips[i][1] - XF
    total = cum
    ain, afilt, n = [], [], 0
    for sc in tl["scenes"]:
        for c in sc["cues"]:
            ain += ["-i", c["file"]]
            ms = int((sc["start"] + c["rel_start"]) * 1000)
            afilt.append(f"[{len(clips) + n}:a]aresample=44100,aformat=channel_layouts=mono,adelay={ms}[a{n}]")
            n += 1
    mix = "".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0:duration=longest,apad,atrim=0:{total:.3f}[aout]"
    cmd += ain + ["-filter_complex", ";".join(parts + afilt + [mix]), "-map", "[vout]", "-map", "[aout]",
                  "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "25",
                  "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "1", "-movflags", "+faststart", OUT]
    run(cmd)
    print("film", OUT, round(dur(OUT), 2))
    vtt, srt, k = ["WEBVTT", ""], [], 0
    for sc in tl["scenes"]:
        for c in sc["cues"]:
            a = sc["start"] + c["rel_start"]; b = a + c["dur"]
            words, txt = c["text"].split(), c["text"]
            if len(txt) > 34:
                best = None
                for i in range(1, len(words)):
                    x, y = " ".join(words[:i]), " ".join(words[i:])
                    s = abs(len(x) - len(y))
                    if best is None or s < best:
                        best, txt = s, x + "\n" + y
            k += 1
            vtt += [f"{fmt(a)} --> {fmt(b)}", txt, ""]
            srt += [str(k), f"{fmt(a).replace('.', ',')} --> {fmt(b).replace('.', ',')}", txt, ""]
    base = OUT[:-4]
    open(base + ".vtt", "w", encoding="utf-8").write("\n".join(vtt))
    open(base + ".srt", "w", encoding="utf-8").write("\n".join(srt))

if __name__ == "__main__":
    film, cmd = sys.argv[1], sys.argv[2]
    if cmd == "tts":
        tts_all(film, sys.argv[3] if len(sys.argv) > 3 else "+0%")
    elif cmd == "html":
        write_html(film)
    elif cmd == "assemble":
        assemble(film)
