#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""tools/fh145-build-outcomes-23.py — FH145: build the group-events-sales
and procure-to-pay outcome pages using the EXACT same markup skeleton as
the disruption-recovery reference port (same classes, same section order:
hero/header option B, 5 moments, before/after, 3 lanes, 4 numbers, see for
yourself, next-outcome footer). Content (title, problem, KPI, moments,
before/after, lanes, numbers, film) is taken from the live Hospitality
Outcomes page's #s2/#s3 sections, mapped onto this layout, per FH145.
"""
import json
import sys

REPO = sys.argv[1]
MAP_PATH = sys.argv[2]

with open(MAP_PATH, "r", encoding="utf-8") as f:
    full_map = json.load(f)

S2_SRC = REPO + r"\Intelligent_Business_Process_Hub\Hospitality\Outcomes\EXTRACT_s2.html"
S3_SRC = REPO + r"\Intelligent_Business_Process_Hub\Hospitality\Outcomes\EXTRACT_s3.html"


def img(prefix_map, key):
    """Look up an already-extracted image's real repo-relative path by its
    original data-URI substring recorded in the map (we re-derive by hash
    match on the mapping values, keyed by insertion order index)."""
    return prefix_map[key]


def ordered_images(src):
    """Return the list of {{IMG}}/filename replacement values for a source,
    in the order they first appear in that source file (so index 0 = first
    photo referenced, etc.) — used to pick specific photos by position."""
    with open(src, "r", encoding="utf-8") as f:
        txt = f.read()
    mapping = full_map[src]
    # mapping keys are the ORIGINAL data-uri strings; find each one's
    # position in txt to get first-appearance order.
    ordered = sorted(mapping.items(), key=lambda kv: txt.find(kv[0]))
    return [v.split("/")[-1].strip('")') for _, v in ordered]


IMG2 = ordered_images(S2_SRC)
IMG3 = ordered_images(S3_SRC)


def moment_card(time, title, text, tag_label, tag_icon, color, photo):
    return (
        f'<div class="mc" style="--c:{color}"><span class="dt"></span><div class="cd">'
        f'<img class="ph2" src="{{{{IMG}}}}/{photo}"><div class="tx">'
        f'<div style="font-size:12px;font-weight:700;letter-spacing:.08em;color:#64748b">{time}</div>'
        f'<div style="font-weight:600;font-size:16px;line-height:1.25;margin:2px 0 4px">{title}</div>'
        f'<div style="color:#475569;font-size:14px;line-height:1.4;min-height:58px">{text}</div>'
        f'<div style="margin-top:8px"><span class="pill" style="--c:{color}">'
        f'<img src="{{{{IMG}}}}/{tag_icon}">{tag_label}</span></div></div></div></div>'
    )


def lane(label_upper, icon, title, items, footnote, color):
    checks = "".join(
        f'<div class="st"><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-width="3" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg></span>{it}</div>'
        for it in items
    )
    return (
        f'<div class="lane" style="--c:{color}"><div style="display:flex;gap:8px;align-items:center;'
        f'font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:{color}">'
        f'<img src="{{{{IMG}}}}/{icon}" style="width:20px;height:20px">{label_upper}</div>'
        f'<div style="font-weight:600;font-size:18px;margin:8px 0 6px">{title}</div>{checks}'
        f'<div style="color:#94a3b8;font-size:13px;margin-top:8px">{footnote}</div></div>'
    )


def number_card(color, value, label, sub):
    return (
        f'<div class="card" style="padding:16px;position:relative;overflow:hidden">'
        f'<div style="position:absolute;left:0;right:0;top:0;height:3px;background:{color}"></div>'
        f'<div style="font-size:32px;font-weight:600;color:{color}"><span class="ev">{value}</span></div>'
        f'<div style="font-weight:600">{label}</div>'
        f'<div style="color:#64748b;font-size:13px">{sub}</div></div>'
    )


def build_page(cfg):
    moments_html = "".join(moment_card(*m) for m in cfg["moments"])
    today_html = "<br>".join(cfg["ba_today"])
    after_html = "<br>".join(cfg["ba_after"])
    lanes_html = "".join(lane(*l) for l in cfg["lanes"])
    numbers_html = "".join(number_card(*n) for n in cfg["numbers"])

    body = f'''<div class="top"><div class="brand"><span class="ms"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span><b>Microsoft</b>Becoming Frontier</div>
<div class="nav"><span>The Brief</span><span class="on">The Hub</span><span>Demos</span><span>The Coach</span></div></div><div class="msbar"></div><div class="oh"><div class="ph"></div><div class="wrap in" style="padding:20px 32px 40px">
<div class="crumb"><a href="../../../">The Hub</a><span>/</span><a href="../../">Hospitality and travel</a><span>/</span><b>{cfg["crumb_label"]}</b>
<div class="pn"><span>Outcome {cfg["n"]} of 3</span><a href="{cfg["prev_href"]}">Previous</a><a href="{cfg["next_href"]}">{cfg["next_label"]}</a></div></div>
<div style="display:grid;grid-template-columns:1fr 440px;gap:40px;align-items:center;margin-top:26px;max-width:1010px">
<div><div class="rail"><div class="ln"></div><div><h1 style="font-size:42px">{cfg["title_html"]}</h1>
<div style="margin-top:14px;font-size:13px;color:#94a3b8;font-weight:600">The problem today</div><div style="font-size:18px;color:#e2e8f0">{cfg["problem"]}</div>
<div style="margin-top:14px;font-size:13px;color:#94a3b8;font-weight:600">KPI it moves</div><div style="font-size:20px;font-weight:600"><span class="ev">{cfg["kpi_headline"]}</span></div>
<div style="font-size:15px;color:#cbd5e1;margin-top:2px">{cfg["kpi_sub"]}</div></div></div>
<div class="irow" style="margin-left:17px"><div class="it"><span class="bx"><img src="{{{{IMG}}}}/hubhome-5d8b792c3b05cc6d.png" style="width:26px;height:26px"></span>Copilot</div><span class="sep"></span><div class="it"><span class="bx"><img src="{{{{IMG}}}}/hubhome-7d7988f5d29d3d3b.svg" style="width:19px;height:19px"></span>Agents</div><span class="sep"></span><div class="it"><span class="bx"><img src="{{{{IMG}}}}/hubhome-49b5b6959909a09a.svg" style="width:20px;height:20px"></span>Dynamics 365</div></div></div>
<div><div class="vframe" style="cursor:pointer" onclick="playFilm('{cfg["film_key"]}')"><div class="vi"><img src="{{{{IMG}}}}/{cfg["poster"]}" style="height:250px;object-position:60% 35%"><div class="play"><span><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span></div>
<div style="position:absolute;left:12px;bottom:12px;background:rgba(15,23,42,.88);color:#fff;border-radius:8px;padding:5px 10px;font-weight:600;font-size:14px">Watch how it works &middot; 1:00</div></div></div></div>
</div></div>
<div style="position:absolute;right:28px;bottom:16px;z-index:2;background:rgba(8,22,40,.75);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px 13px;font-size:13px;color:#e2e8f0">{cfg["persona_caption"]}</div></div>
<div class="story">
<div class="sec"><div class="wrap"><div class="sh"><span class="num">1</span><h2>{cfg["moments_title"]}</h2></div><div class="sd">{cfg["moments_sub"]}</div>
<div class="body" style="position:relative"><div class="mo">{moments_html}</div></div></div></div>

<div class="sec alt"><div class="wrap"><div class="sh"><span class="num">2</span><h2>Before and after</h2></div><div class="sd">{cfg["ba_sub"]}</div>
<div class="body" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
<div class="card" style="padding:18px 20px;background:#fff"><div style="font-size:13px;font-weight:600;letter-spacing:.08em;color:#64748b">TODAY</div>
<div style="margin-top:8px;line-height:1.9;color:#475569">{today_html}</div></div>
<div style="border-radius:16px;padding:2px;background:linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6)"><div style="background:#fff;border-radius:14px;padding:16px 20px;height:100%"><div style="font-size:13px;font-weight:600;letter-spacing:.08em;color:#8b5cf6">WITH COPILOT AND DYNAMICS 365</div>
<div style="margin-top:8px;line-height:1.9">{after_html}</div></div></div></div></div></div>

<div class="sec dk"><div class="wrap"><div class="sh"><span class="num">3</span><h2>How the work gets done</h2></div><div class="sd">People direct it in Copilot, agents do the volume, Dynamics 365 keeps the record.</div>
<div class="body" style="display:grid;grid-template-columns:.85fr 1fr 1fr 1fr;gap:14px;align-items:start">
<div><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><img src="{{{{IMG}}}}/{cfg["asker_photo"]}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #081628,0 0 0 4px #c026d3"><div style="font-size:13px;color:#cbd5e1"><b style="color:#fff">{cfg["asker_name"]} asks</b><br>in Copilot</div></div>
<div style="background:linear-gradient(135deg,#c026d3,#8b5cf6);color:#fff;border-radius:16px 16px 16px 4px;padding:14px 16px;font-size:17px">{cfg["ask_text"]}</div>
<div style="margin-top:10px;padding:8px 12px;border-radius:999px;display:flex;gap:8px;align-items:center;color:#94a3b8;font-size:14px;border:1px solid #334155"><img src="{{{{IMG}}}}/hubhome-5d8b792c3b05cc6d.png" style="width:18px;height:18px">Ask Cowork</div></div>
{lanes_html}
</div></div></div>

<div class="sec" style="z-index:3"><div class="wrap"><div class="sh"><span class="num">4</span><h2>What you get back</h2></div><div class="sd">Each number opens its evidence: the calculation and the source.</div>
<div class="body" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;position:relative">
{numbers_html}
</div></div></div>

<div class="sec alt"><div class="wrap"><div class="sh"><span class="num">5</span><h2>See it for yourself</h2></div><div class="sd">Open the same process in the Contoso demo, or try the Copilot step with your own data.</div>
<div class="body" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
<div class="card" style="padding:16px 18px;display:flex;gap:14px;align-items:center"><img src="{cfg["demo_icon"]}" style="width:34px;height:34px"><div><div style="font-weight:600">{cfg["demo_title"]}</div><div style="color:#475569;font-size:14px">{cfg["demo_sub"]}</div></div><span class="link" style="margin-left:auto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></div>
<div class="card" style="padding:16px 18px;display:flex;gap:14px;align-items:center"><img src="{{{{IMG}}}}/hubhome-5d8b792c3b05cc6d.png" style="width:34px;height:34px"><div><div style="font-weight:600">Copy the Cowork prompt</div><div style="color:#475569;font-size:14px">"{cfg["ask_text"]}"</div></div><span class="link" style="margin-left:auto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span></div>
</div></div></div>
</div>
<div style="background:#081628;color:#fff"><div class="gline" style="border-radius:0"></div><div class="wrap" style="padding:22px 32px;display:flex;align-items:center;gap:20px">
<span style="color:#94a3b8;font-size:14px">{cfg["footer_label"]}</span>
<a class="tile" href="{cfg["footer_tile_href"]}" style="background:#0d1f3a;border-color:#23395c;color:#fff;flex:1;max-width:560px;text-decoration:none"><div class="tp" style="width:84px;height:56px"><img src="{{{{IMG}}}}/{cfg["footer_tile_photo"]}"></div><div><div style="font-size:13px;color:#94a3b8">{cfg["footer_tile_role"]}</div><div style="font-weight:600">{cfg["footer_tile_text"]}</div></div><span class="go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></a>
<a class="link" href="../../" style="margin-left:auto;color:#7dd3fc">Back to Hospitality and travel</a></div></div>
<div class="wrap foot" style="border:0">Contoso Hospitality and the people shown are fictional. Screens are re-created. What is real: available today, configurable or in preview, listed on each outcome.</div>
'''
    body = body.replace("{{IMG}}", "../../../assets/img")

    head = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{cfg["page_title"]} (preview) | Hospitality and travel | The Hub</title>
<link rel="stylesheet" href="../../../hub.css">
</head><body>'''
    foot = '<script src="../../../next.js"></script></body></html>'

    out_path = REPO + "\\next\\Hospitality\\Outcomes\\" + cfg["slug"] + "\\index.html"
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(head + body + foot)
    print("wrote", out_path, len(body))


# ---------------------------------------------------------------------
# Outcome 2: Group and events sales (from live #s2)
# IMG2 order (first-appearance): [0]=video poster, [1]=Kevin persona photo,
# [2]=scene1 Kevin photo (same as persona), [3]=scene2 Kevin (same),
# [4]=scene3 Kevin+Denise, [5]=scene4 Rosa, [6]=scene5 James
OUTCOME2 = dict(
    slug="group-events-sales",
    page_title="Group and events sales",
    crumb_label="Group and events sales",
    n=2,
    prev_href="../disruption-recovery/",
    next_href="../procure-to-pay/",
    next_label="Next: Procure to pay and prime cost",
    title_html='Group and events sales:<br>RFP to the master bill',
    problem=(
        "Groups and events are among a hotel's largest revenue streams, yet RFPs sit in shared "
        "inboxes, proposals are rebuilt by hand, event orders change in email threads, and the "
        "master bill turns into weeks of disputes."
    ),
    kpi_headline="Same day RFP response",
    kpi_sub="Also moves: proposal drafted in minutes, one place for event changes, bill reconciled before checkout",
    poster=IMG2[0],
    persona_caption="Group Sales Manager, Contoso Downtown",
    film_key="outcome2",
    moments_title="The deal in five moments",
    moments_sub="From the RFP landing in the inbox to the reconciled bill. Each moment shows what does the work.",
    moments=[
        ("8:00 AM", "The RFP", "The RFP is already an opportunity when Kevin sits down.",
         "Agents", "hubhome-7d7988f5d29d3d3b.svg", "#8b5cf6", IMG2[2]),
        ("8:20 AM", "The proposal", "Cowork builds the proposal. Kevin sends it before nine.",
         "Copilot", "hubhome-5d8b792c3b05cc6d.png", "#c026d3", IMG2[2]),
        ("2:00 PM", "The site visit", "Denise walks the ballroom and signs.",
         "Dynamics 365", "hubhome-49b5b6959909a09a.svg", "#3b82f6", IMG2[3]),
        ("Event week", "The changes", "Changes fly. Every team knows what changed.",
         "Copilot", "hubhome-5d8b792c3b05cc6d.png", "#c026d3", IMG2[4]),
        ("Checkout", "The bill", "The master bill is reconciled before the planner sees it.",
         "Dynamics 365", "hubhome-49b5b6959909a09a.svg", "#3b82f6", IMG2[5]),
    ],
    ba_sub="The same deal, two ways.",
    ba_today=[
        "RFPs wait in a shared inbox",
        "Proposals rebuilt from old documents",
        "Event changes lost in email",
        "Bill disputes take weeks",
    ],
    ba_after=[
        'Every RFP becomes an opportunity <span class="ev">right away</span>',
        'Proposal drafted in <b>minutes</b>',
        "Every team sees what changed",
        "Bill reconciled before checkout",
    ],
    asker_photo=IMG2[1],
    asker_name="Kevin",
    ask_text="Draft the Fabrikam proposal. Is this group worth the displacement?",
    lanes=[
        ("COPILOT &middot; COWORK", "hubhome-5d8b792c3b05cc6d.png", "Plans the proposal",
         ["Checks space and weighs the group against demand", "Drafts the proposal from past Fabrikam events and pricing rules",
          "Reads the signed contract into the handoff brief", "Waits for approval"],
         "Approved by Kevin in one step.", "#c026d3"),
        ("AGENTS", "hubhome-7d7988f5d29d3d3b.svg", "Qualifies every RFP",
         ["Reads the RFP email", "Creates the opportunity in Dynamics 365 Sales", "Adds the planner contact and dates",
          "Flags it for same-day response"],
         "Built in Copilot Studio.", "#8b5cf6"),
        ("DYNAMICS 365", "hubhome-49b5b6959909a09a.svg", "Keeps the deal and the bill",
         ["Holds the opportunity, quote and room block", "Tracks deposit and attrition", "Reconciles the master bill against event orders",
          "Feeds Finance at checkout"],
         "Sales and Finance.", "#3b82f6"),
    ],
    numbers=[
        ("#c026d3", "Same day", "RFP response", "Instead of days in a shared inbox"),
        ("#8b5cf6", "Minutes", "To a proposal draft", "Checked against space and pricing rules"),
        ("#3b82f6", "1 place", "For event changes", "Every team sees what changed"),
        ("#0f172a", "Before checkout", "Bill reconciled", "2 differences caught and fixed"),
    ],
    demo_icon="https://nfratello.github.io/icons/Sales_scalable.png",
    demo_title="Open the Dynamics 365 demo",
    demo_sub="Sales and Finance, Contoso tenant. Starts with the Fabrikam opportunity.",
    footer_label="Next outcome &middot; 3 of 3",
    footer_tile_href="../procure-to-pay/",
    footer_tile_photo=ordered_images(S3_SRC)[1],
    footer_tile_role="Director of food and beverage",
    footer_tile_text="Procure to pay and prime cost: short shipments caught at the dock",
)

# ---------------------------------------------------------------------
# Outcome 3: Procure-to-pay and prime cost (from live #s3)
# IMG3 order: [0]=video poster, [1]=Sofia persona photo, [2]=scene1 Sofia+Marco,
# [3]=scene2 Grace, [4]=scene3 Grace (same photo reused), [5]=scene4 Tom,
# [6]=scene5 Sofia (same as persona photo)
OUTCOME3 = dict(
    slug="procure-to-pay",
    page_title="Procure to pay and prime cost",
    crumb_label="Procure to pay and prime cost",
    n=3,
    prev_href="../group-events-sales/",
    next_href="../../",
    next_label="Next: Back to Hospitality and travel",
    title_html='Procure to pay and prime cost:<br>the dock to the GM&rsquo;s Monday',
    problem=(
        "Food, beverage and labor are a hotel's largest controllable costs. Purchase orders, "
        "deliveries and invoices rarely line up, accounts payable spends days matching paper, "
        "and the GM sees the variance weeks after it happened."
    ),
    kpi_headline="136 of 142 invoices matched by the agent",
    kpi_sub="Also moves: supplier issues resolved the same morning, prime cost every Monday, the GM acts on this week",
    poster=IMG3[0],
    persona_caption="Director of Food and Beverage, Contoso Downtown",
    film_key="outcome3",
    moments_title="The week in five moments",
    moments_sub="From the receiving dock to the Monday review. Each moment shows what does the work.",
    moments=[
        ("6:30 AM", "The dock", "The delivery is checked against the order on the dock.",
         "Dynamics 365", "hubhome-49b5b6959909a09a.svg", "#3b82f6", IMG3[2]),
        ("9:00 AM", "The match", "The agent matched the paper. Grace sees only the exceptions.",
         "Agents", "hubhome-7d7988f5d29d3d3b.svg", "#8b5cf6", IMG3[3]),
        ("9:20 AM", "The fix", "Cowork explains the exception and drafts the supplier note.",
         "Copilot", "hubhome-5d8b792c3b05cc6d.png", "#c026d3", IMG3[3]),
        ("Monday 8:00 AM", "The review", "The GM starts Monday with last week, not last month.",
         "Copilot", "hubhome-5d8b792c3b05cc6d.png", "#c026d3", IMG3[4]),
        ("Monday 8:30 AM", "The action", "Sofia approves new par levels. Next orders update.",
         "Dynamics 365", "hubhome-49b5b6959909a09a.svg", "#3b82f6", IMG3[1]),
    ],
    ba_sub="The same week, two ways.",
    ba_today=[
        "Paper invoices matched by hand",
        "Price changes found after payment",
        "Cost reports weeks after month end",
        "GM reacts to last month",
    ],
    ba_after=[
        'Most invoices matched <span class="ev">without a person</span>',
        "Every exception arrives with evidence",
        '<b class="ev">Prime cost every Monday</b>',
        "GM acts on this week",
    ],
    asker_photo=IMG3[3],
    asker_name="Grace",
    ask_text="Explain the Northwind exception and draft the supplier note.",
    lanes=[
        ("COPILOT &middot; COWORK", "hubhome-5d8b792c3b05cc6d.png", "Explains and drafts the fix",
         ["Explains the Northwind shortage", "Drafts the supplier note for Grace to approve",
          "Builds the Monday prime cost dashboard", "Suggests the next 3 produce actions"],
         "Approved by Grace, Sofia and Tom.", "#c026d3"),
        ("AGENTS", "hubhome-7d7988f5d29d3d3b.svg", "Matches every invoice",
         ["Matches 142 vendor invoices to orders and receipts", "Clears 136 of them automatically",
          "Flags the other 6 with their evidence", "Hands exceptions to accounts payable"],
         "Built in Copilot Studio, works inside Finance.", "#8b5cf6"),
        ("DYNAMICS 365", "hubhome-49b5b6959909a09a.svg", "Holds supply chain and finance",
         ["Purchase orders and receipts in Supply Chain Management", "Vendor invoices and payments in Finance",
          "Pays approved invoices on terms", "Feeds the Monday dashboard"],
         "Supply Chain Management and Finance.", "#3b82f6"),
    ],
    numbers=[
        ("#c026d3", "136 of 142", "Invoices matched by the agent", "6 exceptions, each with evidence"),
        ("#8b5cf6", "Same morning", "Supplier issues resolved", "Before the invoice is paid"),
        ("#3b82f6", "Every Monday", "Prime cost by outlet", "Food and labor cost, with actions"),
        ("#0f172a", "This week", "Not last month", "The GM acts on it, not reacts to it"),
    ],
    demo_icon="https://nfratello.github.io/icons/SupplyChainManagement_scalable.png",
    demo_title="Open the Dynamics 365 demo",
    demo_sub="Supply Chain Management and Finance, Contoso tenant. Starts on the receiving dock.",
    footer_label="Start over &middot; 1 of 3",
    footer_tile_href="../disruption-recovery/",
    footer_tile_photo=ordered_images(S2_SRC)[1],
    footer_tile_role="Duty manager",
    footer_tile_text="Disruption recovery: 212 stranded guests rehoused in minutes, not hours",
)

build_page(OUTCOME2)
build_page(OUTCOME3)
