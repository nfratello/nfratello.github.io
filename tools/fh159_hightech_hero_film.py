#!/usr/bin/env python3
"""FH159: build the High Tech Account Executive hero film (Lucia Ferreira).

Same method as tools/rebuild_outcome_film.py: every scene is a FROZEN still
(HTML rendered by Playwright), scenes are chained with fixed 0.8s xfade
crossfades, so there is no camera motion by construction. Within a scene the
only thing that changes is the baked-in caption (identical stills otherwise,
hard-cut), so the picture itself never moves.

Lucia's face is only ever the approved photo next/assets/img/hightech-outcome1-card.jpg
(scaled / cropped, never regenerated).

Steps (run in order, from the repo root):
  python tools/fh159_hightech_hero_film.py tts        # narration clips + timeline.json
  python tools/fh159_hightech_hero_film.py html       # one HTML per (scene, caption)
  node   tools/fh159-render-frames.js <work>/html     # PNG per HTML
  python tools/fh159_hightech_hero_film.py assemble   # audio, video, .vtt, poster
"""
import asyncio, json, os, subprocess, sys, html as H

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.environ.get("FH159_WORK", os.path.join(os.path.dirname(REPO), "scratch159", "ht_film"))
OUTDIR = os.path.join(REPO, "Intelligent_Business_Process_Hub", "HighTech")
OUT = os.path.join(OUTDIR, "HighTech_Industry_Film_v2.mp4")
VOICE = "en-US-AndrewNeural"
XF = 0.8
PHOTO = "file:///" + os.path.join(REPO, "next", "assets", "img", "hightech-outcome1-card.jpg").replace("\\", "/")
ICON = lambda p: "file:///" + os.path.join(REPO, *p.split("/")).replace("\\", "/")
MSLOGO = ICON("brand/microsoft/Microsoft-logo_rgb_c-wht_trim.png")
I_COPILOT = ICON("icons/MicrosoftCopilot.png")
I_COWORK = ICON("icons/CopilotCowork.png")
I_STUDIO = ICON("icons/CopilotStudio_scalable.png")
I_SALES = ICON("tools/d365-icons-extracted/Dynamics 365 App Icons/Sales_scalable.svg")
I_FIN = ICON("tools/d365-icons-extracted/Dynamics 365 App Icons/Finance_scalable.svg")
I_D365 = ICON("tools/d365-icons-extracted/Dynamics 365 Product Family Icons/Dynamics365_scalable.svg")
DISCLAIMER = "Illustrative scenario. Contoso Software is a fictional company. Mockups are illustrative."

# ---------------------------------------------------------------- storyboard
# photo: crop variant of the single approved Lucia photo (a/b/c) or "blur"
SCENES = [
    dict(id="title", kind="title", photo="blur", cues=[
        "One morning at Contoso Software:",
        "Fabrikam wants 400 more seats before its renewal.",
    ]),
    dict(id="today", kind="story", photo="a", kicker="7:50 AM | TODAY",
         title="Today: a spreadsheet, an inbox and a wait",
         sub="Lucia Ferreira, Account Executive",
         body="The quote is a spreadsheet, the approval waits in email, the signature is chased by hand, and billing starts weeks later.",
         cues=[
             "Today, a quote like this starts in a spreadsheet.",
             "The approval waits in email, and the signature is chased by hand.",
             "Billing may not start for weeks.",
         ]),
    dict(id="ask", kind="story", photo="b", kicker="9:05 AM | THE ASK",
         title="The ask, answered in one place",
         sub="Lucia Ferreira, Account Executive", pane="ask",
         cues=[
             "At 9:05, Lucia asks Cowork about Fabrikam.",
             "It shows 600 seats today and a January 31 renewal,",
             "with no open cases and no unpaid invoices.",
         ]),
    dict(id="quote", kind="story", photo="c", kicker="9:20 AM | THE QUOTE",
         title="The quote, built in minutes",
         sub="Lucia Ferreira, Account Executive", pane="quote",
         cues=[
             "Copilot builds the quote from the live price book:",
             "400 seats at $22, lined up with the renewal,",
             "for $105,600 a year.",
         ]),
    dict(id="approval", kind="story", photo="a", kicker="10:05 AM | THE APPROVAL",
         title="Approval and signature, routed",
         sub="Lucia Ferreira, Account Executive", pane="approval",
         cues=[
             "An agent routes it to the deal desk for approval,",
             "approved at 10:12, then sends the contract for signature.",
             "Fabrikam signs at 11:40.",
         ]),
    dict(id="record", kind="story", photo="b", kicker="11:45 AM | THE RECORD",
         title="One record, kept as it happens",
         sub="Lucia Ferreira, Account Executive", pane="record",
         cues=[
             "Dynamics 365 keeps the record: the quote, the approval,",
             "the signed contract and the order, all in one place.",
         ]),
    dict(id="billing", kind="story", photo="c", kicker="2:00 PM | BILLING",
         title="Billing starts the same day",
         sub="Lucia Ferreira, Account Executive", pane="billing",
         cues=[
             "By 2:00, the billing schedule is built from the signed order,",
             "and the first invoice of $8,800 posts today.",
         ]),
    dict(id="together", kind="together", photo="blur", cues=[
        "Copilot is where people direct the work. Agents handle the volume.",
        "Dynamics 365 keeps every quote, contract and invoice in one record.",
        "See every High Tech outcome on the Intelligent Business Process Hub.",
    ]),
]
LEAD_FIRST, LEAD, TAIL, CUE_GAP = 0.15, 1.0, 0.7, 0.3
END_CARD = 5.0

# ---------------------------------------------------------------- helpers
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

def tts_all(rate):
    os.makedirs(os.path.join(WORK, "tts"), exist_ok=True)
    tl, t = [], 0.0
    for si, sc in enumerate(SCENES):
        start = t
        t_in = LEAD_FIRST if si == 0 else LEAD
        cur = t_in
        cues = []
        for ci, text in enumerate(sc["cues"]):
            p = os.path.join(WORK, "tts", f"{sc['id']}_{ci}.mp3")
            asyncio.run(_tts_one(text, p, rate))
            d = dur(p)
            cues.append(dict(text=text, file=p, rel_start=cur, dur=d))
            cur += d + CUE_GAP
        length = cur - CUE_GAP + TAIL
        tl.append(dict(id=sc["id"], start=start, length=length, cues=cues))
        t += length
    json.dump(dict(scenes=tl, total=t, rate=rate), open(os.path.join(WORK, "timeline.json"), "w"), indent=1)
    print("scenes total", round(t, 2), "+ end card", END_CARD, "=", round(t + END_CARD, 2))

# ---------------------------------------------------------------- html
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1920px;height:1080px;overflow:hidden;background:#0b1a2e;font-family:'Lato','Carlito','Segoe UI',sans-serif;color:#fff}
.bg{position:absolute;inset:0;overflow:hidden}
.bg img{position:absolute;display:block}
.blur img{filter:blur(34px) saturate(.8);transform:scale(1.15)}
.blur:after{content:'';position:absolute;inset:0;background:rgba(7,18,34,.86)}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#0d1b2c 0,#0d1b2c 760px,rgba(13,27,44,.82) 850px,rgba(13,27,44,0) 1080px)}
.vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,16,28,0) 62%,rgba(7,16,28,.78) 100%)}
.kick{position:absolute;left:72px;top:70px;font-size:28px;font-weight:700;letter-spacing:.3px;color:#5ed8e6;text-transform:uppercase}
.ttl{position:absolute;left:72px;top:112px;font-size:50px;font-weight:700;letter-spacing:-.2px;white-space:nowrap}
.sub{position:absolute;left:72px;top:182px;font-size:25px;color:#aeb8c4}
.body{position:absolute;left:72px;top:232px;width:780px;font-size:36px;line-height:1.42;color:#e6ecf2}
.pane{position:absolute;left:72px;top:235px;width:780px;border-radius:18px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.4);background:rgba(244,247,250,.97);color:#16222f}
.ph{height:72px;display:flex;align-items:center;padding:0 14px;gap:12px;font-size:26px;font-weight:700;color:#fff}
.ph img{width:42px;height:42px;background:#fff;border-radius:10px;padding:5px}
.ph.d{background:#0a2850}.ph.c{background:#121b2b}
.pb{padding:22px 26px 26px}
.eye{font-size:16px;font-weight:700;color:#4a5866;text-transform:uppercase;letter-spacing:.3px;margin-bottom:8px}
.h2{font-size:28px;font-weight:700;margin-bottom:12px;color:#101b27}
.bubble{background:#dfe5ec;border-radius:16px;padding:12px 18px;font-size:23px;color:#1b2836;margin:0 0 18px 70px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 28px}
.f label{display:block;font-size:17px;color:#5b6876;margin-bottom:2px}
.f div{font-size:24px;color:#14202c}
.rows .r{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #d5dce3;font-size:24px;color:#34414e}
.rows .r b{color:#0f6f82;font-weight:700}
.chips{display:flex;gap:10px;margin:16px 0 4px}
.chips span{border:1.5px solid #5ac2cf;border-radius:999px;padding:5px 12px;font-size:17px;color:#0f6f82;background:#eefafc;font-weight:700}
.btns{display:flex;gap:12px;margin-top:16px}
.btn{background:#126f82;color:#fff;border-radius:12px;padding:10px 20px;font-size:24px;font-weight:700}
.btn.o{background:#fff;color:#126f82;border:2px solid #126f82;padding:8px 18px}
.agent{margin-top:16px;border:1.5px solid #5ac2cf;background:#eefafc;border-radius:12px;padding:12px 14px;display:flex;gap:12px;align-items:flex-start;font-size:21px;color:#1c3a45;line-height:1.35}
.agent .tag{flex:none;display:flex;align-items:center;gap:6px;background:#fff;border-radius:999px;padding:3px 10px 3px 6px;font-weight:700;font-size:19px;color:#14202c}
.agent .tag img{width:24px;height:24px}
.cap{position:absolute;left:0;right:0;top:886px;text-align:center;font-size:37px;line-height:49px}
.cap span{background:rgba(0,0,0,.62);padding:2px 16px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.disc{position:absolute;left:60px;top:1030px;font-size:21px;color:#c1c9d3}
.mslogo{position:absolute;right:60px;top:1010px;height:38px}
.tlogo{position:absolute;left:120px;top:138px;height:62px}
.tk{position:absolute;left:120px;top:242px;font-size:33px;font-weight:700;color:#5ed8e6;text-transform:uppercase}
.th{position:absolute;left:120px;top:312px;font-size:72px;font-weight:700;letter-spacing:-.5px;white-space:nowrap}
.ts{position:absolute;left:120px;top:428px;width:1500px;font-size:38px;line-height:54px;color:#c9d2dd}
.tchips{position:absolute;left:120px;top:574px;width:1700px;display:flex;flex-wrap:wrap;gap:18px}
.tchips span{display:flex;align-items:center;gap:12px;background:#f1f5f7;color:#101b27;border:3px solid #a8e4ec;border-radius:999px;padding:12px 26px 12px 20px;font-size:30px;font-weight:700;height:60px}
.tchips img{width:36px;height:36px}
.bt .lab{position:absolute;left:120px;top:162px;font-size:31px;font-weight:700;color:#5ed8e6;text-transform:uppercase}
.card{position:absolute;left:120px;width:1682px;height:133px;border-radius:16px;background:rgba(48,60,76,.72);border-left:12px solid #5ed8e6;padding:12px 24px}
.card .t{display:flex;align-items:center;gap:14px;font-size:40px;font-weight:700}
.card .t img{width:54px;height:54px;background:#fff;border-radius:12px;padding:6px}
.card .d{margin-top:12px;font-size:28px;color:#c3cdd9}
.tag2{position:absolute;left:120px;top:728px;font-size:49px;font-weight:700}
"""

def icon(src, cls=""):
    return f'<img src="{src}" class="{cls}">'

def pane_html(name):
    if name == "ask":
        return f'''<div class="pane"><div class="ph c">{icon(I_COWORK)}Cowork</div><div class="pb">
<div class="bubble">Fabrikam wants 400 more seats before the renewal. What do they have today?</div>
<div class="h2">Fabrikam | subscription today</div>
<div class="rows"><div class="r"><span>Plan</span><b>Contoso Business Suite</b></div><div class="r"><span>Seats today</span><b>600 seats</b></div><div class="r"><span>Renewal</span><b>January 31</b></div><div class="r"><span>Open cases</span><b>None</b></div><div class="r"><span>Unpaid invoices</span><b>None</b></div></div>
<div class="chips"><span>Subscription record</span><span>Billing history</span><span>Case history</span></div></div></div>'''
    if name == "quote":
        return f'''<div class="pane"><div class="ph c">{icon(I_COWORK)}Cowork</div><div class="pb">
<div class="bubble">Quote 400 more seats for Fabrikam, lined up with the renewal.</div>
<div class="h2">Quote QUO-51207 | Fabrikam</div>
<div class="rows"><div class="r"><span>Business Suite seats</span><b>400 x $22.00 / month</b></div><div class="r"><span>Term</span><b>To the January 31 renewal, then 12 months</b></div><div class="r"><span>Annual value</span><b>$105,600</b></div><div class="r"><span>Payment terms</span><b>Net 30</b></div></div>
<div class="chips"><span>Live price book</span><span>Fabrikam contract</span></div>
<div class="btns"><div class="btn">Send for approval</div><div class="btn o">Edit</div></div></div></div>'''
    if name == "approval":
        return f'''<div class="pane"><div class="ph d">{icon(I_SALES)}Dynamics 365 Sales</div><div class="pb">
<div class="eye">Quote QUO-51207 | Approval and signature</div>
<div class="h2">Fabrikam, 400 seats | $105,600</div>
<div class="grid"><div class="f"><label>Rule</label><div>Over $100,000 needs deal desk</div></div><div class="f"><label>Approved</label><div>10:12 AM, deal desk</div></div><div class="f"><label>Sent for signature</label><div>10:15 AM</div></div><div class="f"><label>Signed by Fabrikam</label><div>11:40 AM</div></div></div>
<div class="agent"><span class="tag">{icon(I_STUDIO)}Agent</span><span>Approval flow (built in Copilot Studio): routes the quote to the deal desk, then sends the contract for signature.</span></div></div></div>'''
    if name == "record":
        return f'''<div class="pane"><div class="ph d">{icon(I_SALES)}Dynamics 365 Sales</div><div class="pb">
<div class="eye">Account | Fabrikam</div>
<div class="h2">Order SO-88214 | signed and booked</div>
<div class="grid"><div class="f"><label>Quote</label><div>QUO-51207, approved</div></div><div class="f"><label>Contract</label><div>Signed 11:40 AM</div></div><div class="f"><label>Seats</label><div>600 to 1,000</div></div><div class="f"><label>Renewal</label><div>January 31</div></div></div>
<div class="agent"><span class="tag">{icon(I_STUDIO)}Agent</span><span>Order created from the signed contract. Seats on the account updated.</span></div></div></div>'''
    if name == "billing":
        return f'''<div class="pane"><div class="ph d">{icon(I_FIN)}Dynamics 365 Finance</div><div class="pb">
<div class="eye">Billing schedule | Fabrikam</div>
<div class="h2">Subscription billing, 1,000 seats</div>
<div class="grid"><div class="f"><label>Added today</label><div>400 seats, $8,800 / month</div></div><div class="f"><label>First invoice</label><div>Today, $8,800</div></div><div class="f"><label>Then</label><div>Monthly, net 30</div></div><div class="f"><label>Source</label><div>Order SO-88214</div></div></div>
<div class="agent"><span class="tag">{icon(I_STUDIO)}Agent</span><span>Billing schedule prepared from the signed order and ready to post.</span></div></div></div>'''
    return ""

PHOTO_VARIANTS = {
    # (height px, left, top) -- Lucia's face stays on the right, clear of the pane, header and caption
    "a": (1080, 8, 0),
    "b": (1240, -196, -92),
    "c": (1160, -86, -42),
    "blur": (1080, 8, 0),
}

def bg_html(variant):
    h, l, t = PHOTO_VARIANTS[variant]
    w = round(h * 1360 / 768)
    cls = "bg blur" if variant == "blur" else "bg"
    s = f'<div class="{cls}"><img src="{PHOTO}" style="height:{h}px;width:{w}px;left:{l}px;top:{t}px"></div>'
    if variant != "blur":
        s += '<div class="fade"></div><div class="vig"></div>'
    return s

def caption_html(text):
    if not text:
        return ""
    # two balanced lines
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

def frame_html(sc, cap):
    k = sc["kind"]
    body = bg_html(sc["photo"])
    if k == "title":
        body += f'''<img class="tlogo" src="{MSLOGO}">
<div class="tk">Contoso Software &nbsp;|&nbsp; The 90-second story</div>
<div class="th" style="font-size:60px">An expansion quote approved, signed and billing the same day</div>
<div class="ts">One renewal at a software company: the quote, the approval, the signature and billing, run as one.</div>
<div class="tchips"><span>{icon(I_COPILOT)}Copilot</span><span>{icon(I_SALES)}Dynamics 365 Sales</span><span>{icon(I_FIN)}Dynamics 365 Finance</span><span>{icon(I_STUDIO)}Copilot Studio</span></div>'''
    elif k == "together":
        def card(top, ic, name, text):
            return f'<div class="card" style="top:{top}px"><div class="t">{icon(ic)}{name}</div><div class="d">{text}</div></div>'
        body += '<div class="bt"><div class="lab">Better together</div>'
        body += card(234, I_COPILOT, "Copilot", "Where people direct the work: the question, the quote and the answer for Fabrikam.")
        body += card(390, I_STUDIO, "Agents", "Route the approval and the signature, and prepare billing, around the clock.")
        body += card(546, I_D365, "Dynamics 365", "Every quote, contract, order and billing schedule, in one system of record.")
        body += '<div class="tag2">People direct. Agents do the volume. One record.</div></div>'
    else:
        body += f'<div class="kick">{H.escape(sc["kicker"])}</div><div class="ttl">{H.escape(sc["title"])}</div><div class="sub">{H.escape(sc["sub"])}</div>'
        if sc.get("body"):
            body += f'<div class="body" style="top:250px">{H.escape(sc["body"])}</div>'
        body += pane_html(sc.get("pane", ""))
        body += f'<img class="mslogo" src="{MSLOGO}">'
    body += f'<div class="disc">{DISCLAIMER}</div>'
    if k == "title":
        pass
    body += caption_html(cap)
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'

def write_html():
    d = os.path.join(WORK, "html")
    os.makedirs(d, exist_ok=True)
    for sc in SCENES:
        for ci in range(-1, len(sc["cues"])):  # -1 = no caption (lead/tail)
            cap = sc["cues"][ci] if ci >= 0 else ""
            name = f"{sc['id']}_{ci + 1}"
            open(os.path.join(d, name + ".html"), "w", encoding="utf-8").write(frame_html(sc, cap))
    print("html written", len(os.listdir(d)))

# ---------------------------------------------------------------- assemble
def fmt(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"

def assemble():
    tl = json.load(open(os.path.join(WORK, "timeline.json")))
    png = lambda sid, i: os.path.join(WORK, "html", f"{sid}_{i}.png")
    clips = []
    # per-scene clip: concat of stills with durations (hard cuts, only the caption changes)
    for si, sc in enumerate(tl["scenes"]):
        segs, cur = [], 0.0
        ev = [(0, 0.0)]
        for ci, c in enumerate(sc["cues"]):
            ev.append((ci + 1, c["rel_start"]))
        ev.append((None, sc["length"]))
        # caption stays on from cue start until the next cue starts; last cue ends with its audio
        timeline = []
        for ci, c in enumerate(sc["cues"]):
            nxt = sc["cues"][ci + 1]["rel_start"] if ci + 1 < len(sc["cues"]) else c["rel_start"] + c["dur"] + 0.1
            if ci == 0 and c["rel_start"] > 0:
                timeline.append((0, c["rel_start"]))
            timeline.append((ci + 1, nxt - c["rel_start"]))
        used = sum(d for _, d in timeline)
        timeline.append((0, sc["length"] - used))
        # xfade needs +XF of extra hold on every clip but the last (rebuild_outcome_film.py convention)
        if si < len(tl["scenes"]) - 1 or True:
            timeline[-1] = (timeline[-1][0], timeline[-1][1] + XF)
        lst = os.path.join(WORK, f"{sc['id']}.txt")
        with open(lst, "w") as f:
            for idx, d in timeline:
                f.write(f"file '{png(sc['id'], idx).replace(chr(92), '/')}'\nduration {d:.3f}\n")
            f.write(f"file '{png(sc['id'], timeline[-1][0]).replace(chr(92), '/')}'\n")
        out = os.path.join(WORK, f"{sc['id']}.mp4")
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-vf", "fps=25,format=yuv420p",
             "-c:v", "libx264", "-crf", "10", "-preset", "fast", out])
        clips.append((out, sc["length"] + XF))
    # end card: the logo-only final frame of the sibling HighTech v1 film (same official black card, no link line)
    endpng = os.path.join(WORK, "endcard.png")
    run(["ffmpeg", "-y", "-ss", "93.9", "-i", os.path.join(OUTDIR, "HighTech_Industry_Film_v1.mp4"), "-vframes", "1", endpng])
    endmp4 = os.path.join(WORK, "end.mp4")
    run(["ffmpeg", "-y", "-loop", "1", "-t", f"{END_CARD:.3f}", "-i", endpng, "-vf", "fps=25,format=yuv420p",
         "-c:v", "libx264", "-crf", "10", "-preset", "fast", endmp4])
    clips.append((endmp4, END_CARD))
    # xfade chain (same maths as rebuild_outcome_film.py)
    cmd = ["ffmpeg", "-y"]
    for p, _ in clips:
        cmd += ["-i", p]
    parts, label, cum = [], "0:v", clips[0][1]
    for i in range(1, len(clips)):
        out = f"v{i}" if i < len(clips) - 1 else "vout"
        parts.append(f"[{label}][{i}:v]xfade=transition=fade:duration={XF}:offset={cum - XF:.3f}[{out}]")
        label = out
        cum += clips[i][1] - XF
    total = cum
    # audio: narration at absolute times
    ain, afilt = [], []
    n = 0
    for sc in tl["scenes"]:
        for c in sc["cues"]:
            ain += ["-i", c["file"]]
            ms = int((sc["start"] + c["rel_start"]) * 1000)
            afilt.append(f"[{len(clips) + n}:a]aresample=44100,aformat=channel_layouts=mono,adelay={ms}[a{n}]")
            n += 1
    mix = "".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0:duration=longest,apad,atrim=0:{total:.3f}[aout]"
    fc = ";".join(parts + afilt + [mix])
    cmd += ain + ["-filter_complex", fc, "-map", "[vout]", "-map", "[aout]",
                  "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "25",
                  "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "1", "-movflags", "+faststart", OUT]
    run(cmd)
    print("film", OUT, round(dur(OUT), 2))
    # captions
    lines = ["WEBVTT", ""]
    srt = []
    k = 0
    for sc in tl["scenes"]:
        for c in sc["cues"]:
            a = sc["start"] + c["rel_start"]; b = a + c["dur"]
            words = c["text"].split(); txt = c["text"]
            if len(txt) > 34:
                best = None
                for i in range(1, len(words)):
                    x, y = " ".join(words[:i]), " ".join(words[i:])
                    s = abs(len(x) - len(y))
                    if best is None or s < best:
                        best, txt = s, x + "\n" + y
            k += 1
            lines += [f"{fmt(a)} --> {fmt(b)}", txt, ""]
            srt += [str(k), f"{fmt(a).replace('.', ',')} --> {fmt(b).replace('.', ',')}", txt, ""]
    base = OUT[:-4]
    open(base + ".vtt", "w", encoding="utf-8").write("\n".join(lines))
    open(base + ".srt", "w", encoding="utf-8").write("\n".join(srt))

if __name__ == "__main__":
    os.makedirs(WORK, exist_ok=True)
    cmd = sys.argv[1]
    if cmd == "tts":
        tts_all(sys.argv[2] if len(sys.argv) > 2 else "+0%")
    elif cmd == "html":
        write_html()
    elif cmd == "assemble":
        assemble()
