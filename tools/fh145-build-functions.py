#!/usr/bin/env python3
"""tools/fh145-build-functions.py — FH145: build the six next/functions/
<name>/index.html pages. Each is "a simple page listing every Hub outcome
for that function in the same role-led table as the industry page" (FH145
pages #1). Scope note: the only outcomes with real, built content in this
preview round are Hospitality's three (FH145 only rebuilds Hospitality);
each function page lists whichever of those three outcomes that function's
own Dynamics 365 app runs, using the identical table markup/classes from
the Hospitality industry page so the look matches exactly. A function with
no built Hospitality outcome says so plainly instead of inventing content.
"""
import sys

REPO = sys.argv[1]

ROW_DR = (
    '<tr class="" style="cursor:pointer" onclick="location.href=\'{to}Hospitality/Outcomes/disruption-recovery/\'">'
    '<td><div style="display:flex;gap:12px;align-items:center"><img src="{to}assets/img/industry-4d77a72566053130.jpg" '
    'style="width:52px;height:52px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff,0 0 0 4px #c026d3">'
    '<div><div style="font-weight:600">Duty manager</div><div style="color:#64748b;font-size:13px">Hotel operations &middot; Hospitality and travel</div></div></div></td>'
    '<td><span class="ul" style="--c:#c026d3;font-weight:600;font-size:17px">Disruption recovery</span>'
    '<div style="color:#475569;font-size:14px;margin-top:6px">212 stranded guests rehoused in minutes, not hours</div></td>'
    '<td><div style="display:flex;gap:4px"><div class="prod"><span>Cowork</span></div>'
    '<div class="prod"><span>Agents</span></div><div class="prod"><span>Customer Service</span></div></div></td>'
    '<td><span class="chip" style="border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,'
    'linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;font-weight:600">1:00</span></td></tr>'
)
ROW_GES = (
    '<tr class="" style="cursor:pointer" onclick="location.href=\'{to}Hospitality/Outcomes/group-events-sales/\'">'
    '<td><div style="display:flex;gap:12px;align-items:center"><img src="{to}assets/img/hubhome-ce249d7cef120b54.jpg" '
    'style="width:52px;height:52px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff,0 0 0 4px #8b5cf6">'
    '<div><div style="font-weight:600">Group sales manager</div><div style="color:#64748b;font-size:13px">Sales and events &middot; Hospitality and travel</div></div></div></td>'
    '<td><span class="ul" style="--c:#8b5cf6;font-weight:600;font-size:17px">Group and events sales</span>'
    '<div style="color:#475569;font-size:14px;margin-top:6px">RFP to proposal in one morning, a clean master bill</div></td>'
    '<td><div style="display:flex;gap:4px"><div class="prod"><span>Cowork</span></div>'
    '<div class="prod"><span>Sales</span></div><div class="prod"><span>Agents</span></div></div></td>'
    '<td><span class="chip" style="border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,'
    'linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;font-weight:600">1:00</span></td></tr>'
)
ROW_PTP = (
    '<tr class="" style="cursor:pointer" onclick="location.href=\'{to}Hospitality/Outcomes/procure-to-pay/\'">'
    '<td><div style="display:flex;gap:12px;align-items:center"><img src="{to}assets/img/industry-e5702d90b64e998f.jpg" '
    'style="width:52px;height:52px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff,0 0 0 4px #3b82f6">'
    '<div><div style="font-weight:600">Director of food and beverage</div><div style="color:#64748b;font-size:13px">Procurement and finance &middot; Hospitality and travel</div></div></div></td>'
    '<td><span class="ul" style="--c:#3b82f6;font-weight:600;font-size:17px">Procure to pay and prime cost</span>'
    '<div style="color:#475569;font-size:14px;margin-top:6px">Short shipments caught at the dock, prime cost ready Monday</div></td>'
    '<td><div style="display:flex;gap:4px"><div class="prod"><span>Cowork</span></div>'
    '<div class="prod"><span>Supply chain</span></div><div class="prod"><span>Finance</span></div></div></td>'
    '<td><span class="chip" style="border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,'
    'linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box;font-weight:600">1:00</span></td></tr>'
)

FUNCTIONS = [
    ("sales", "Sales", "Dynamics 365 Sales", [ROW_GES]),
    ("customer-service", "Customer service", "Dynamics 365 Customer Service", [ROW_DR]),
    ("field-service", "Field service", "Dynamics 365 Field Service", []),
    ("finance", "Finance", "Dynamics 365 Finance", [ROW_GES, ROW_PTP]),
    ("supply-chain-and-operations", "Supply chain and operations", "Dynamics 365 Supply Chain Management", [ROW_PTP]),
    ("projects", "Projects", "Dynamics 365 Project Operations", []),
]

TABLE_HEAD = (
    '<thead><tr style="background:#f8fafc;color:#475569;font-size:13px;text-align:left">'
    '<th style="padding:10px 18px;font-weight:600;width:27%">Role</th>'
    '<th style="font-weight:600">Outcome and result</th>'
    '<th style="font-weight:600;width:24%">Runs on</th>'
    '<th style="font-weight:600;width:9%">Film</th></tr></thead>'
)
TABLE_CSS = ('<style>td{padding:16px 18px;border-top:1px solid #e2e8f0;vertical-align:middle} '
             'tbody tr{transition:background .2s} tbody tr:hover,tbody tr.rh{background:#faf5ff} '
             'tbody tr:hover .ul,tbody tr.rh .ul{border-bottom-width:4px}</style>')


def build(slug, label, app, rows):
    to = "../../"
    rows_html = "".join(r.format(to=to) for r in rows)
    if rows:
        table = (
            f'<div class="card" style="overflow:hidden;position:relative"><div class="gline" style="border-radius:0"></div>'
            f'<table style="width:100%;border-collapse:collapse">{TABLE_HEAD}<tbody>{rows_html}</tbody></table></div>'
        )
        note = (
            f'<div style="color:#64748b;font-size:13px;margin-top:10px">Showing the Hospitality and travel outcome(s) '
            f'that run on {app}. This preview has only rebuilt Hospitality so far &mdash; other industries\' {label} '
            f'outcomes will appear here as they are rebuilt.</div>'
        )
    else:
        table = (
            '<div class="card" style="padding:28px;text-align:center;color:#64748b">No rebuilt outcome runs on '
            f'{app} yet in this preview. Hospitality and travel is the only industry rebuilt so far; '
            'check back as more industries are added.</div>'
        )
        note = ""

    body = f'''<div class="top"><div class="brand"><span class="ms"><i style="background:#f25022"></i><i style="background:#7fba00"></i><i style="background:#00a4ef"></i><i style="background:#ffb900"></i></span><b>Microsoft</b>Becoming Frontier</div>
<div class="nav"><span>The Brief</span><span class="on">The Hub</span><span>Demos</span><span>The Coach</span></div></div><div class="sub"><b>The Hub</b><span class="sep">/</span><b>{label}</b><span class="sep">|</span><span>Functions</span></div><div class="msbar"></div>
<div class="wrap" style="padding:34px 32px 34px"><div class="eyebrow">Functions &middot; {app}</div><h1 style="font-size:36px;margin:8px 0 10px">{label}</h1>
<div style="color:#475569;font-size:17px;max-width:720px">Every Hub outcome that runs on {app}, role first, the same way the industry pages show it.</div>
<div style="margin-top:22px">{table}</div>{note}
<div style="margin-top:28px"><a class="link" href="../../">&larr; Back to The Hub</a></div>
</div>
'''
    head = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{label} (preview) | Functions | The Hub</title>
<link rel="stylesheet" href="../../hub.css">
</head><body>'''
    foot = TABLE_CSS + "</body></html>"

    out_path = REPO + f"\\next\\functions\\{slug}\\index.html"
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(head + body + foot)
    print("wrote", out_path, len(body))


for slug, label, app, rows in FUNCTIONS:
    build(slug, label, app, rows)
