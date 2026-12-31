#!/usr/bin/env python3
"""FH158: builds next/Salesforce/index.html and next/Activate/index.html from
next/logos/logos.json, and wires the entry points (Hub home band, every
industry page's Why Microsoft card and Success stories link). Idempotent:
re-running regenerates the two pages and skips entry points already present.
Usage (from the repo root): python tools/fh158_build_pages.py"""
import html
import json
import os
import re
import sys

from PIL import Image, ImageChops

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
NEXT = os.path.join(ROOT, 'next')
LOGO_H = 26  # visible artwork height of every customer logo on both pages (px)

# ---------------------------------------------------------------- data
INDUSTRIES = [
    # slug, Hub label, logos.json industry, folder
    ('hospitality', 'Hospitality and travel', 'Hospitality and Travel', 'Hospitality'),
    ('manufacturing', 'Manufacturing', 'Manufacturing', 'Manufacturing'),
    ('hightech', 'High tech', 'High Tech', 'HighTech'),
    ('telecom', 'Telecom and media', 'Telecom and Media', 'Telecom'),
    ('health', 'Health and life sciences', 'Health and Life Sciences', 'Health'),
    ('financialservices', 'Financial services', 'Financial Services', 'FinancialServices'),
    ('retail', 'Retail and consumer goods', 'Retail and Consumer Goods', 'Retail'),
    ('energy', 'Energy and utilities', 'Energy', 'Energy'),
    ('professionalservices', 'Professional services', 'Professional Services', 'ProfessionalServices'),
    ('education', 'State, local and education', 'State, Local and Education', 'Education'),
]
SLUG_BY_JSON = {j: s for s, _, j, _ in INDUSTRIES}
LABEL_BY_SLUG = {s: l for s, l, _, _ in INDUSTRIES}

BLOG = 'https://www.microsoft.com/en-us/dynamics-365/blog/business-leader/2026/09/09/accelerate-your-move-to-agentic-business-applications-with-dynamics-365-activate/'
IGNITE = 'https://www.microsoft.com/en-us/dynamics-365/blog/business-leader/2026/11/17/microsoft-ignite-2026-introducing-dynamics-365-in-copilot/'
SOURCE_NEWS = 'https://news.microsoft.com/source/2026/11/17/microsoft-and-salesforce-announce-copilotforce-bringing-trusted-customer-context-and-action-into-microsoft-ai-experiences/'
LEARN_CONNECTOR = 'https://learn.microsoft.com/en-us/microsoft-365/copilot/connectors/salesforce-admin-published-federated-connector'
LEARN_ACTIVATE = 'https://learn.microsoft.com/en-us/dynamics365/dynamics-365-activate/migrate-salesforce-to-dynamics-365-overview'
SIGNUP = 'https://aka.ms/Dynamics365activatesignup'

# Switch stories. Facts verified against each Microsoft story page on 2026-12-21
# (every "Switched" card's page names Salesforce as the system it replaced).
# name -> display data; industry/logo/story URL come from logos.json.
SWITCH = [
    dict(name='FRP Advisory', place='UK', badge='sw', fig='34%', figl='lower licensing costs; CRM adoption 42% to 62%',
         frm='Salesforce', to='Dynamics 365 Sales and Customer Insights - Journeys', time='3 months'),
    dict(name='Barona', place='Finland', badge='sw', fig='Under 5 months', figl='for every business unit to go live on one CRM',
         frm='Salesforce, used since 2009', to='Dynamics 365 Sales and Customer Service', time=None),
    dict(name='Eide Bailly', place='US', badge='sw', fig='6 months', figl='to complete the move from Salesforce to Dynamics 365',
         frm='Salesforce', to='Dynamics 365 Customer Service', time='6 months'),
    dict(name='RWDI', place='Engineering', badge='sw', fig='2,000 to 3,000', figl='hours saved a year in project management',
         frm='Salesforce', to='Dynamics 365 Sales and Project Operations', time=None),
    dict(name='Union Financière de France', place='France', badge='sw', fig='3 to 5 min', figl='to organize complex client meetings, down from 10',
         frm='Salesforce', to='Dynamics 365 Sales', time='750 users'),
    dict(name='Lexmark', place='US', badge='sw', fig='43%', figl='fewer quote revisions',
         frm='Salesforce and Siebel', to='Dynamics 365 Sales, Customer Service and Field Service', time=None),
    dict(name='Elior Group', place='Food service', badge='sw', fig='8 months', figl='to one CRM across 12 countries',
         frm='Salesforce', to='Dynamics 365 Sales', time='8 months'),
    dict(name='Apollo', place=None, badge='sw', fig='5x', figl='email clickthrough',
         frm='Salesforce Marketing Cloud', to='Dynamics 365 Customer Insights', time=None),
    dict(name='Sony Europe', place='Europe', badge='sw', fig='Under 5 days', figl='for quote approvals, down from weeks',
         frm='Salesforce and Marketo', to='Dynamics 365 Sales and Customer Insights - Journeys', time=None),
    dict(name='Gardens Alive', place='US', badge='sw', fig='50% to 31%', figl='of bot chats escalated to a live agent',
         frm='Salesforce', to='Dynamics 365 Customer Service', time='Mid-2023'),
    dict(name='Comcast', place='US', badge='as', fig='Assessing', figl='Salesforce landscape mapped with Activate discovery',
         frm='Salesforce', to='Dynamics 365, with Activate discovery', time=None),
    dict(name='Ziwi Pets', place=None, badge='mf', fig='Moving forward', figl='faster time-to-value was the compelling factor, in its CEO\'s words',
         frm='Salesforce', to='Dynamics 365, with Activate', time=None),
]
BADGE = {
    'sw': ('Switched', 'b-ok'),
    'as': ('Assessing with Activate', 'b-am'),
    'mf': ('Moving forward with Activate', 'b-am'),
}

# Inline Lucide icons (stroke style, same as the search icon already inlined on every industry page).
def lucide(body):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>')

L_SEARCH = lucide('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>')
L_MAP = lucide('<path d="M14.1 5.9 9 3 3 5.7v15l6-2.7 6 3 6-2.7v-15l-6 2.7"/><path d="M9 3v15"/><path d="M15 6v15"/>')
L_DB = lucide('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>')
L_CHECK = lucide('<path d="M21.8 10A10 10 0 1 1 17 3.3"/><path d="m9 11 3 3L22 4"/>')
L_GRID = lucide('<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>')
L_USERS = lucide('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>')
L_SHIELD = lucide('<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>')
L_LAYERS = lucide('<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>')
L_REFRESH = lucide('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>')

esc = html.escape


# ---------------------------------------------------------------- shared chrome
def read(p):
    with open(p, encoding='utf8') as f:
        return f.read()


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf8', newline='\n') as f:
        f.write(s)


HOSP = read(os.path.join(NEXT, 'Hospitality', 'index.html'))
# Byte-for-byte shared header (brand + nav) copied from the existing industry page.
HEADER = re.search(r'<div class="top">.*?<div class="nav">.*?</div></div>', HOSP, re.S).group(0)


def chrome_top(title, crumb, subs, extra_head):
    sub = ''.join('<span>%s</span>' % s for s in subs)
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">\n'
            '<meta name="robots" content="noindex">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>%s</title>\n<link rel="stylesheet" href="../hub.css">\n%s</head><body>%s'
            '<div class="sub"><b>The Hub</b><span class="sep">/</span><b>%s</b><span class="sep">|</span>%s</div>'
            '<div class="msbar"></div>\n') % (title, extra_head, HEADER, crumb, sub)


def chip_primary(label, href, ext=False):
    t = ' target="_blank" rel="noopener"' if ext else ''
    return ('<a class="chip" href="%s"%s style="background:#fff;color:#0f172a;border:0;font-weight:600;padding:8px 16px">%s</a>'
            % (href, t, label))


def chip_ghost(label, href, ext=False):
    t = ' target="_blank" rel="noopener"' if ext else ''
    return ('<a class="chip" href="%s"%s style="background:transparent;color:#fff;border-color:#475569;padding:8px 16px">%s</a>'
            % (href, t, label))


def chip_dark(label, href, ext=False):
    t = ' target="_blank" rel="noopener"' if ext else ''
    return ('<a class="chip" href="%s"%s style="background:#0f172a;color:#fff;border:0;font-weight:600;padding:8px 16px">%s</a>'
            % (href, t, label))


def kpi(big, text, href):
    return ('<div class="card kpi"><b>%s</b><span>%s</span>'
            '<a class="link" href="%s" target="_blank" rel="noopener">See the source</a></div>' % (big, text, href))


# ---------------------------------------------------------------- logos
LOGOS = json.load(open(os.path.join(NEXT, 'logos', 'logos.json'), encoding='utf8'))['customers']
BY_NAME = {c['name']: c for c in LOGOS}


def art_box(file):
    """Visible-artwork bounding box of a logo (pixels that differ from the corner
    background on a white flatten), so every logo can be shown at one visible height.
    The outer 5px ring is ignored for the vertical extent: a few downloaded logos carry a
    hairline scan edge there (e.g. Azerbaijan Airlines) that is not part of the artwork."""
    im = Image.open(os.path.join(NEXT, 'logos', file)).convert('RGBA')
    flat = Image.alpha_composite(Image.new('RGBA', im.size, (255, 255, 255, 255)), im).convert('RGB')
    diff = ImageChops.difference(flat, Image.new('RGB', flat.size, flat.getpixel((0, 0)))).convert('L').point(lambda v: 255 if v > 24 else 0)
    full = diff.getbbox()
    w, h = im.size
    ring = 5
    inner = diff.crop((ring, ring, w - ring, h - ring)).getbbox()
    ix0, iy0, ix1, iy1 = inner[0] + ring, inner[1] + ring, inner[2] + ring, inner[3] + ring
    y0, y1 = (iy0, iy1) if (full[1] < ring or full[3] > h - ring) else (full[1], full[3])
    x0, x1 = (full[0], full[2]) if (ix0 - full[0] <= ring and full[2] - ix1 <= ring) else (ix0, ix1)
    return im.size, (x0, y0, x1, y1)



def logo_class(aspect):
    """FH161 optical size class, from the visible-artwork aspect ratio (width / height)."""
    if aspect > 3.0:
        return 'w'   # wide wordmark: fit to width, at most 70% of the tile (and inside the 56% height safe box)
    if aspect >= 1.5:
        return 'm'   # medium: about 34px tall at 1024px
    return 's'       # square or crest: about 44px tall


def logo_window(c):
    """FH161: each logo is shown through a window cut to its measured visible artwork (empty padding is
    never drawn, the file itself is untouched), sized by class so equal-class marks read at equal size:
    wide wordmarks one shared width (<=70% of the tile), medium marks 34px tall, square marks and crests 44px tall.
    Sizes are CSS (percent insets), so the same markup holds at every viewport width."""
    (cw, ch), (x0, y0, x1, y1) = art_box(c['logo_file'])
    aw, ah = float(x1 - x0), float(y1 - y0)
    k = logo_class(aw / ah)
    return ('<span class="lg lg-%s" style="--ar:%.4f"><img src="../logos/%s" alt="%s logo" loading="lazy" '
            'style="width:%.4f%%;height:%.4f%%;left:%.4f%%;top:%.4f%%"></span>'
            % (k, aw / ah, c['logo_file'], esc(c['name']), cw / aw * 100, ch / ah * 100, -x0 / aw * 100, -y0 / ah * 100))


def logo_tile(c):
    """Wall/switch-card tile content: the sized logo, or the customer's name when its only official file cannot be read at tile size."""
    if c.get('wall_display') == 'name' or not c.get('logo_file'):
        return '<span class="lgn">%s</span>' % esc(c['name'])
    return logo_window(c)


# ---------------------------------------------------------------- Salesforce page
def build_salesforce():
    head_style = '''<style>
/* FH160: narrow-width (<900px) stacked hero photo band crop, tuned to keep the whole face in frame. */
@media (max-width:1199px){
  .herophoto{object-position:90% 20% !important}
}
/* FH158 */
.kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.kpi{padding:18px 20px;display:flex;flex-direction:column;gap:6px}
.kpi b{font-size:34px;font-weight:600;color:#0f172a;line-height:1.1}
.kpi span{color:#475569;font-size:14px;flex:1}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:20px}
.path{display:flex;flex-direction:column;padding:26px 28px;border:2px solid #e2e8f0}
.path.go{border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(90deg,#e879f9,#8b5cf6,#3b82f6) border-box}
.ptag{align-self:flex-start;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:3px 10px;background:#e0f2fe;color:#075985}
.path.go .ptag{background:#fae8ff;color:#86198f}
.path h3{font-size:24px;font-weight:600;margin:10px 0 0}
.lockimg{display:block;width:100%;max-width:380px;height:auto;margin:14px 0 18px}
.pts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:22px;flex:1;align-content:start}
.pt{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#334155}
.pt .ic{flex:none;width:34px;height:34px;border-radius:9px;background:#eef2ff;color:#1e3a8a;display:flex;align-items:center;justify-content:center}
.pt .ic svg{width:20px;height:20px}
.pt b{display:block;color:#0f172a}
.cmp{width:100%;border-collapse:collapse;font-size:15px}
.cmp th{background:#f8fafc;color:#475569;font-size:13px;font-weight:600;text-align:left;padding:12px 18px}
.cmp td{padding:14px 18px;border-top:1px solid #e2e8f0;vertical-align:top;text-align:left}
.cmp td:first-child{font-weight:600;width:22%}
.cmp th .hd2{display:flex;align-items:center;gap:8px}
.cmp th img{width:20px;height:20px}
@media (max-width:900px){.kpis,.two{grid-template-columns:minmax(0,1fr)}}
@media (max-width:520px){.pts{grid-template-columns:minmax(0,1fr)}}
/* the shared nav runs 9px past a 360px viewport; tighten its gap on these two pages only */
@media (max-width:420px){.nav{gap:6px}}
.sub{white-space:nowrap}
</style>
'''
    subs = ['Two paths', 'Comparison', 'Activate']
    out = chrome_top('Already on Salesforce? (preview) | The Hub', 'Already on Salesforce?', subs, head_style)
    out += '''<div class="hd"><div class="wrap" style="padding:30px 32px 44px;position:relative">
<div class="eyebrow"><span class="dot" style="background:#0e7490;box-shadow:0 0 0 3px color-mix(in srgb,#0e7490 35%%,transparent)"></span>Already on Salesforce</div>
<div class="hdgrid" style="display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:36px;align-items:center;margin-top:14px"><div>
<h1 style="font-size:42px">Your sellers live in Outlook and Teams. Copilot now brings Salesforce to them.</h1>
<div style="font-size:18px;color:#e2e8f0;line-height:1.5;margin-top:12px">Copilotforce puts Salesforce customer context and 38+ prebuilt sales skills inside Microsoft&nbsp;365 Copilot. And when you want one platform, Dynamics&nbsp;365 Activate helps you move.</div>
<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px"><img src="../logos/lockup-copilot-salesforce.png" alt="Copilot and Salesforce" width="271" height="40" style="height:40px;width:auto;display:block"><img src="../logos/lockup-copilot-dynamics365.png" alt="Copilot and Dynamics 365" width="271" height="40" style="height:40px;width:auto;display:block"></div>
<div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap">%s%s</div></div></div>
</div>
<div class="heropill" style="position:absolute;right:24px;bottom:16px;background:rgba(8,22,40,.75);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px 13px;font-size:13px;color:#e2e8f0">Account Executive, Contoso Software</div><img class="herophoto" src="../assets/img/hightech-outcome1-card.jpg" alt="" style="width:46%%;object-position:80%% 20%%"><div class="herofade" style="width:46%%"></div></div>
<div class="dark" style="padding:0 0 34px"><div class="wrap"><div class="kpis">%s%s%s</div></div></div>
''' % (chip_primary('See your two paths', '#paths'),
       chip_ghost('Join the Activate public preview', SIGNUP, True),
       kpi('38+', 'prebuilt sales skills in Salesforce in Copilot (public preview)', SOURCE_NEWS),
       kpi('57+', 'business skills in the Dynamics&nbsp;365 Sales and Customer Service plugins (generally available)', IGNITE),
       kpi('About 5 months', 'for one large enterprise to move 20,000 users from Salesforce, vs the 12 to 18 months these projects typically take', IGNITE))

    def pts(items):
        return '<div class="pts">' + ''.join(
            '<div class="pt"><div class="ic">%s</div><span><b>%s</b>%s</span></div>' % (ic, b, t) for ic, b, t in items) + '</div>'

    p1 = pts([
        (L_GRID, 'Sales skills in Copilot', 'Pipeline Review, Close Planning, Deal Review, Call Follow-Up'),
        (L_USERS, 'Work IQ context', 'Teams meetings, Outlook, SharePoint and OneDrive'),
        (L_SHIELD, 'Split governance', 'Salesforce for CRM; Microsoft for documents and mail'),
        (L_CHECK, 'Seller confirms', 'Every write back to Salesforce waits for approval'),
    ])
    p2 = pts([
        (L_LAYERS, '57+ CRM and 39+ ERP skills', 'Sales, Customer&nbsp;Service and finance in one Copilot'),
        (L_USERS, 'Built into Work IQ', 'Dynamics 365 data is native context'),
        (L_SHIELD, 'One governance model', 'CRM, documents and agents, with Agent 365'),
        (L_REFRESH, 'Moved with Activate', 'Assess, map, migrate and reconcile'),
    ])
    out += '''<div id="paths" style="background:#f4f7fb;padding:40px 0 44px"><div class="wrap"><div class="eyebrow">Two paths</div><h2 style="margin-top:6px">Keep Salesforce and add Copilot, or move to one platform</h2>
<div style="color:#475569;margin-top:4px">Both paths put sellers in Microsoft&nbsp;365 Copilot. The difference is where the customer record lives and who governs it.</div>
<div class="two">
<div class="card path"><span class="ptag">Path 1 · Keep and extend</span><h3>Salesforce in Copilot</h3><img class="lockimg" src="../logos/lockup-copilot-salesforce.png" alt="Copilot and Salesforce" width="380" height="56">%s<div>%s</div></div>
<div class="card path go"><span class="ptag">Path 2 · One platform</span><h3>Dynamics&nbsp;365, moved with Activate</h3><img class="lockimg" src="../logos/lockup-copilot-dynamics365.png" alt="Copilot and Dynamics 365" width="380" height="56">%s<div>%s</div></div>
</div></div></div>
''' % (p1, chip_dark('See the connector on Microsoft Learn', LEARN_CONNECTOR, True),
       p2, chip_dark('Join the Activate public preview', SIGNUP, True))

    out += '''<div id="compare" class="wrap" style="padding:38px 32px 34px"><div class="eyebrow">Side by side</div><h2 style="margin:6px 0 16px">What changes between the two paths</h2>
<div class="card tablewrap" style="overflow:hidden;position:relative"><div class="gline" style="border-radius:0"></div><table class="cmp"><thead><tr><th></th><th>Salesforce in Copilot</th><th>Dynamics&nbsp;365 in Copilot</th></tr></thead><tbody>
<tr><td>Status</td><td>Public preview</td><td>Generally available</td></tr>
<tr><td>Prebuilt skills</td><td>38+ sales skills</td><td>57+ sales and service skills, plus 39+ finance and operations skills</td></tr>
<tr><td>How CRM data reaches Copilot</td><td>Authenticated Salesforce MCP access through the connector</td><td>Dynamics&nbsp;365 data natively integrated with Work IQ</td></tr>
<tr><td>Who governs</td><td>Salesforce for CRM; Microsoft for communications and documents</td><td>Microsoft across CRM, documents and agents, with Agent&nbsp;365</td></tr>
<tr><td>Sources</td><td><a class="link" href="%s" target="_blank" rel="noopener">Microsoft Source</a> · <a class="link" href="%s" target="_blank" rel="noopener">Microsoft Learn</a></td><td><a class="link" href="%s" target="_blank" rel="noopener">Dynamics 365 blog</a></td></tr></tbody></table></div>
<div style="color:#64748b;font-size:13px;margin-top:10px">Public information only, as published by Microsoft. Salesforce is a trademark of Salesforce, Inc.; named here for factual comparison only.</div></div>
<div id="activate" class="dark" style="padding:0"><div class="gline" style="border-radius:0"></div><div class="wrap" style="padding:28px 32px;display:flex;align-items:center;gap:24px;flex-wrap:wrap">
<div><div class="eyebrow">Thinking about one platform?</div><div style="font-weight:600;font-size:20px;margin-top:2px">See who already moved from Salesforce, by industry, and how Activate gets you there in months.</div></div>
<div style="margin-left:auto">%s</div></div></div>
<script src="../next.js"></script>
</body></html>
''' % (SOURCE_NEWS, LEARN_CONNECTOR, IGNITE, chip_primary('See Dynamics 365 Activate', '../Activate/'))
    return out


# ---------------------------------------------------------------- Activate page
def build_activate():
    head_style = '''<style>
/* FH158 */
[hidden]{display:none!important}
.akpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:26px}
@media (max-width:899px){.akpis{grid-template-columns:minmax(0,1fr);gap:14px}}
.kpi{padding:16px 20px;display:flex;flex-direction:column;gap:4px}
.kpi b{font-size:30px;font-weight:600;color:#0f172a;line-height:1.1}
.kpi span{color:#475569;font-size:14px}
.steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;position:relative;margin-top:26px}
.steps:before{content:"";position:absolute;left:12.5%;right:12.5%;top:22px;height:3px;border-radius:3px;background:var(--layer-line)}
.st{position:relative;text-align:center}
.st .ic{width:46px;height:46px;border-radius:50%;margin:0 auto 12px;background:#fff;border:2px solid #8b5cf6;color:#6d28d9;display:flex;align-items:center;justify-content:center;position:relative;z-index:1}
.st .ic svg{width:22px;height:22px}
.st h4{font-size:17px;font-weight:600;margin-bottom:4px}
.st p{font-size:14px;color:#475569}
.shots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:30px}
.shot{padding:14px;background:#e8edf4;border:0}
.shot img{display:block;width:100%;height:auto;border-radius:10px}
.shot .cap{font-size:13px;color:#475569;margin-top:10px}
.shot .cap b{display:block;color:#0f172a;font-size:15px}
.honest{margin-top:22px;padding:14px 18px;font-size:14px;color:#334155}
.quotes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:20px}
.qt{background:#0d1f3a;border:1px solid #23395c;border-radius:14px;padding:20px 22px}
.qt p{font-size:20px;line-height:1.35;color:#fff}
.qt .who{margin-top:12px;font-size:14px;color:#cbd5e1}
.fchips{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.fchip{font:inherit;font-size:13px;cursor:pointer}
.fchip.on{background:#0f172a;color:#fff;border-color:#0f172a}
.fchip .n{color:#64748b;margin-left:2px}.fchip.on .n{color:#cbd5e1}
.sws{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 16px;margin-top:18px}
/* FH161: each card is a subgrid of 7 rows (logo tile, place, badge, figure, figure label, footer, link), so in a row of cards
   the dividers, the "From ... to ..." blocks and the links all line up whatever the text length. */
.sw{padding:18px 20px;display:grid;grid-row:span 7;grid-template-rows:subgrid;row-gap:8px;margin-bottom:16px}
.sw>.ft{align-self:start}
.lt{display:flex;align-items:center;justify-content:center;height:80px;border:1px solid #e2e8f0;border-radius:12px;background:#fff;overflow:hidden}
.lt .lgn{font-weight:700;font-size:18px;color:#334155;text-align:center;padding:0 8px}
/* FH161 optical sizing: tile safe box = 70% of tile width x 56% of tile height (80px tile -> 44.8px tall). Wide wordmarks
   (aspect > 3:1) share one width (137px = 44.8px x the narrowest wide mark's 3.06 ratio, always <= 70% of the tile),
   medium marks (1.5:1 to 3:1) are 34px tall, square marks and crests (< 1.5:1) 44px tall. --ar = visible-artwork aspect ratio. */
.lg{position:relative;display:block;overflow:hidden;flex:none;aspect-ratio:var(--ar)}
.lg img{position:absolute;max-width:none;display:block}
.lg-w{width:min(70%,137px)}
.lg-m{height:34px}
.lg-s{height:44px}
.kk{font-size:12px;letter-spacing:.06em;font-weight:700;text-transform:uppercase;color:#0e7490;display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}
.badge{font-size:11px;font-weight:700;letter-spacing:.02em;padding:2px 8px;border-radius:999px;text-transform:none}
.b-ok{background:#dcfce7;color:#166534}.b-am{background:#fef9c3;color:#854d0e}
.fig{font-size:32px;font-weight:600;line-height:1.1;color:#0f172a}
.figl{font-size:14px;color:#475569}
.ft{font-size:13px;color:#475569;border-top:1px solid #e2e8f0;padding-top:8px}
.ft b{color:#0f172a}
.empty{margin-top:18px;padding:18px 22px;color:#334155}
.ind{margin-top:22px}
.ind h3{font-size:18px;font-weight:600;display:flex;align-items:baseline;gap:8px}
.ind h3 .n{font-size:13px;color:#475569;font-weight:500}
.lw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:10px}
.lw a.lt:hover{border-color:#8b5cf6;box-shadow:0 6px 18px rgba(139,92,246,.18)}
@media (max-width:900px){.sws{grid-template-columns:repeat(2,minmax(0,1fr))}.lw{grid-template-columns:repeat(3,minmax(0,1fr))}.shots,.quotes{grid-template-columns:minmax(0,1fr)}}
@media (max-width:760px){.steps{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:24px}.steps:before{display:none}}
@media (max-width:700px){.lw{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:620px){.sws{grid-template-columns:minmax(0,1fr)}}
@media (max-width:540px){.lw{grid-template-columns:minmax(0,1fr)}.steps{grid-template-columns:minmax(0,1fr)}}
/* the shared nav runs 9px past a 360px viewport; tighten its gap on these two pages only */
@media (max-width:420px){.nav{gap:6px}}
.sub{white-space:nowrap}
</style>
'''
    subs = ['How it works', 'Who switched', 'On Dynamics 365', 'Join the preview']
    out = chrome_top('Dynamics 365 Activate (preview) | The Hub', 'Activate', subs, head_style)

    def irow_item(img, label, cls=''):
        return '<div class="it"><span class="bx"><img%s src="../assets/img/%s" alt=""></span>%s</div>' % (
            (' class="%s"' % cls) if cls else '', img, label)

    out += '''<div class="hd"><div class="wrap" style="padding:30px 32px 44px;position:relative">
<div class="eyebrow"><span class="dot" style="background:#0e7490;box-shadow:0 0 0 3px color-mix(in srgb,#0e7490 35%%,transparent)"></span>Dynamics 365 Activate · Salesforce to Dynamics 365</div>
<div class="hdgrid" style="display:grid;grid-template-columns:minmax(0,1fr);gap:0;align-items:center;margin-top:14px"><div>
<h1 style="font-size:42px">Move to Dynamics&nbsp;365 in months, not years</h1>
<div style="font-size:18px;color:#e2e8f0;line-height:1.5;margin-top:12px">Activate is Microsoft's AI-assisted way to understand what you run today, decide what to keep, simplify or redesign, and move it to Dynamics&nbsp;365 with guardrails. It starts with Salesforce CRM; SAP ECC is in private preview.</div>
<div class="irow">%s<span class="sep"></span>%s<span class="sep"></span>%s</div>
<div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap">%s%s</div></div>
<div class="akpis">%s%s%s</div></div>
</div></div>
''' % (irow_item('hubhome-62b95f9c2cc91b32.svg', 'Sales'),
       irow_item('hubhome-0027a7a3ae702f49.svg', 'Customer&nbsp;Service', 'ao1'),
       irow_item('activate-dataverse.svg', 'Dataverse', 'ao2'),
       chip_primary('Join the Activate public preview', SIGNUP, True),
       chip_ghost('See who switched', '#who'),
       kpi('20,000 users', 'one large enterprise on track to move from Salesforce in about five months', IGNITE),
       kpi('12 to 18 months', 'what these projects typically take', IGNITE),
       kpi('6 billion+', 'data records processed by Activate in early customer engagements', BLOG))

    steps = [
        (L_SEARCH, 'Assess', 'Scans objects, fields, flows, Apex, Lightning pages, ISV packages, integrations and licenses.'),
        (L_MAP, 'Plan', 'A readiness report with complexity scores. Keep, simplify, redesign or leave behind.'),
        (L_DB, 'Migrate', 'Maps objects and fields to Dataverse, deploys the schema, then moves records, files, users and roles.'),
        (L_CHECK, 'Reconcile', 'Compares record counts between Salesforce and Dynamics&nbsp;365, with logs for every run.'),
    ]
    out += '<div id="how" class="wrap" style="padding:38px 32px 34px"><div class="eyebrow">How it works</div><h2 style="margin-top:6px">Four steps, from discovery to a reconciled go-live</h2>'
    out += '<div style="color:#475569;margin-top:4px">Activate connects to Salesforce in read-only mode, so nothing in the source org changes while you plan.</div>'
    out += '<div class="steps">' + ''.join('<div class="st"><div class="ic">%s</div><h4>%s</h4><p>%s</p></div>' % s for s in steps) + '</div>'
    credit = ('<div class="cap">Image: <a class="link" href="%s" target="_blank" rel="noopener">Microsoft, Dynamics 365 blog, Sept 9, 2026</a></div>' % BLOG)
    out += '<div id="screens" class="shots">'
    out += '<figure class="card shot"><img src="../assets/img/activate-salesforce-discovery.webp" width="1875" height="927" loading="lazy" alt="Dynamics 365 Activate Salesforce Discovery screen with category cards for Objects and Relationships, Flows and Automation, Apex Code, Business Processes, Lightning Pages, ISV Packages, Integrations and Localization and Currency"><figcaption class="cap"><b>Activate: Salesforce Discovery</b></figcaption>%s</figure>' % credit
    out += '<figure class="card shot"><img src="../assets/img/activate-discovery-results.webp" width="1856" height="921" loading="lazy" alt="Dynamics 365 Activate Discovery Results screen with object assessment metrics and a complexity score per object"><figcaption class="cap"><b>Activate: Discovery Results</b></figcaption>%s</figure>' % credit
    out += '</div>'
    out += '<div class="card honest"><b>What stays with your team and partner:</b> flows, Process Builder, workflow rules and Apex are assessed for effort, not converted automatically. <a class="link" href="%s" target="_blank" rel="noopener">See Microsoft Learn</a></div></div>\n' % LEARN_ACTIVATE

    out += '''<div class="dark" style="padding:38px 0 40px"><div class="wrap"><div class="eyebrow">In their words</div><h2 style="margin-top:6px">Customers and partners on Activate</h2><div class="quotes">
<div class="qt"><p>&ldquo;...helped accelerate our migration assessment...&rdquo;</p><div class="who">Sathish Arumugam, Manager, Software Dev and Engineering, Comcast · <a class="link" style="color:#7dd3fc" href="%s" target="_blank" rel="noopener">See the source</a></div></div>
<div class="qt"><p>&ldquo;...we could deliver core finance setup 25%% faster...&rdquo;</p><div class="who">John Scandar, SVP Microsoft Practice, Alithya · Activate for ERP · <a class="link" style="color:#7dd3fc" href="%s" target="_blank" rel="noopener">See the source</a></div></div></div>
<div style="color:#94a3b8;font-size:13px;margin-top:14px">Partners named in Microsoft's Activate posts: congruentX, Fusion5, Alithya. Ziwi Pets is also moving forward with Activate.</div></div></div>
''' % (BLOG, IGNITE)

    # They made the switch
    counts = {s: 0 for s, *_ in INDUSTRIES}
    cards = []
    for d in SWITCH:
        c = BY_NAME[d['name']]
        assert c['switched_from_salesforce'] not in (False, None), d['name']
        slugs = [SLUG_BY_JSON[c['industry']]]
        if c.get('industry_secondary'):
            slugs.append(SLUG_BY_JSON[c['industry_secondary']])
        for s in slugs:
            counts[s] += 1
        tile = logo_tile(c)
        label, bcls = BADGE[d['badge']]
        kk = esc(LABEL_BY_SLUG[slugs[0]])
        if d['place']:
            kk += ' · ' + esc(d['place'])
        ft = '<b>From</b> %s <b>to</b> %s' % (esc(d['frm']), esc(d['to']))
        if d['time']:
            ft += ' · <b>%s</b>' % esc(d['time'])
        cards.append(
            '<div class="card sw" data-ind="%s"><div class="lt">%s</div><div class="kk">%s</div><div><span class="badge %s">%s</span></div>'
            '<div class="fig">%s</div><div class="figl">%s</div><div class="ft">%s</div>'
            '<a class="link" href="%s" target="_blank" rel="noopener">See the story</a></div>'
            % (' '.join(slugs), tile, kk, bcls, esc(label), esc(d['fig']), esc(d['figl']), ft, c['story_url']))
    chips = ['<button type="button" class="chip fchip on" data-ind="all" aria-pressed="true">All <span class="n">%d</span></button>' % len(cards)]
    for s, label, _, _ in INDUSTRIES:
        if counts[s] == 0:
            continue  # FH161: an industry with no published switch story gets no filter chip (it would lead to an empty grid)
        chips.append('<button type="button" class="chip fchip" data-ind="%s" aria-pressed="false">%s <span class="n">%d</span></button>' % (s, label, counts[s]))
    out += '''<div id="who" style="background:#f4f7fb;padding:40px 0 44px"><div class="wrap"><div class="eyebrow">They made the switch</div><h2 style="margin-top:6px">Companies that moved from Salesforce to Dynamics&nbsp;365</h2>
<div style="color:#475569;margin-top:4px">Each card is a public Microsoft customer story or post. Filter by industry.</div>
<div class="fchips" id="whoChips" role="group" aria-label="Filter by industry">%s</div>
<div class="sws" id="whoGrid">%s</div>
<div class="card empty" id="whoEmpty" hidden><b id="whoEmptyT">No published Salesforce switch story for this industry yet.</b> <a class="link" id="whoEmptyL" href="#on365">See its Dynamics 365 customers</a></div>
<div style="color:#64748b;font-size:13px;margin-top:14px">Figures as published on each story page. Gardens Alive, Apollo, Comcast and Ziwi Pets show the name only because no company logo is published on their Microsoft pages.</div></div></div>
''' % (''.join(chips), ''.join(cards))

    # Already on Dynamics 365
    out += '<div id="on365" class="wrap" style="padding:38px 32px 34px"><div class="eyebrow">Already on Dynamics 365</div><h2 style="margin-top:6px">Your peers, by industry</h2>'
    total = 0
    blocks = []
    for s, label, jname, _ in INDUSTRIES:
        ents = [c for c in LOGOS if c['industry'] == jname and c['logo_file'] and not c.get('wall_exclude')]
        total += len(ents)
        tiles = ''.join('<a class="lt" href="%s" target="_blank" rel="noopener" title="%s">%s</a>' % (c['story_url'], esc(c['name']), logo_tile(c)) for c in ents)
        blocks.append('<div class="ind" id="wall-%s"><h3>%s <span class="n">%d</span></h3><div class="lw">%s</div></div>' % (s, label, len(ents), tiles))
    out += '<div style="color:#475569;margin-top:4px">%d public customer stories across all ten industries. Each logo links to its Microsoft customer story.</div>' % total
    out += ''.join(blocks)
    out += '<div style="color:#64748b;font-size:13px;margin-top:14px">Weetabix and Ooredoo Qatar show the name only: the only logo file published on their Microsoft story pages is too detailed to read at this size.</div></div>\n'

    out += '''<div id="join" class="dark" style="padding:0"><div class="gline" style="border-radius:0"></div><div class="wrap" style="padding:28px 32px;display:flex;align-items:center;gap:24px;flex-wrap:wrap">
<div><div class="eyebrow">Ready to see your own Salesforce org mapped?</div><div style="font-weight:600;font-size:20px;margin-top:2px">Join the public preview, or talk to your Microsoft account team or partner about an Activate project.</div></div>
<div style="margin-left:auto;display:flex;gap:12px;flex-wrap:wrap">%s%s</div></div></div>
''' % (chip_primary('Join the Activate public preview', SIGNUP, True), chip_ghost('See Copilot with Salesforce', '../Salesforce/'))

    names = json.dumps({s: l for s, l, _, _ in INDUSTRIES})
    out += '''<script src="../next.js"></script>
<script>
/* FH158: industry filter. Deep link from an industry page: ../Activate/?industry=<slug>#who (slug = the industry's folder name, lower case). */
(function(){
  var NAMES=%s;
  var chips=[].slice.call(document.querySelectorAll('#whoChips .fchip')),cards=[].slice.call(document.querySelectorAll('#whoGrid .sw'));
  var empty=document.getElementById('whoEmpty'),et=document.getElementById('whoEmptyT'),el=document.getElementById('whoEmptyL');
  function apply(key){
    var shown=0;
    chips.forEach(function(c){var on=c.getAttribute('data-ind')===key;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on?'true':'false');});
    cards.forEach(function(c){var m=key==='all'||(' '+c.getAttribute('data-ind')+' ').indexOf(' '+key+' ')>-1;c.hidden=!m;if(m)shown++;});
    empty.hidden=shown>0;
    if(!shown){et.textContent='No published Salesforce switch story for '+NAMES[key].toLowerCase()+' yet.';el.setAttribute('href','#wall-'+key);}
  }
  chips.forEach(function(c){c.addEventListener('click',function(){
    var k=c.getAttribute('data-ind');apply(k);
    if(window.history&&history.replaceState){history.replaceState(null,'',location.pathname+(k==='all'?'':'?industry='+k)+location.hash);}
  });});
  var q=new URLSearchParams(location.search).get('industry');
  apply(q&&NAMES[q]?q:'all');
})();
</script>
</body></html>
''' % names
    return out


# ---------------------------------------------------------------- entry points
def wire_entry_points():
    changed = []
    # Hub home band, under the industry grid (outside the tab panels so it shows on both tabs).
    p = os.path.join(NEXT, 'index.html')
    t = read(p)
    if 'fh158-band' not in t:
        anchor = '<div style="margin-top:34px;background:#f4f7fb"><div class="gline"></div>'
        assert t.count(anchor) == 1
        band = ('<div class="wrap fh158-band" style="padding:20px 32px 0"><div class="card" style="display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;padding:18px 22px">'
                '<div style="flex:none"><div class="eyebrow">Already on Salesforce?</div><div style="font-weight:600;font-size:18px">Two paths to Copilot, and who has already moved to Dynamics&nbsp;365</div></div>'
                '<div style="margin-left:auto;display:flex;gap:10px;flex-wrap:wrap">'
                '<a class="chip" href="Salesforce/" style="background:#0f172a;color:#fff;border:0;font-weight:600;padding:8px 16px">See the two paths</a>'
                '<a class="chip" href="Activate/" style="padding:8px 16px">See Dynamics&nbsp;365 Activate</a></div></div></div>\n')
        t = t.replace(anchor, band + anchor)
        write(p, t)
        changed.append(p)
    for slug, _, _, folder in INDUSTRIES:
        p = os.path.join(NEXT, folder, 'index.html')
        t = read(p)
        orig = t
        if 'Already on Salesforce? Two paths' not in t:
            pat = re.compile(r'(<div class="mv" [^\n]*)\n</div>(</div></div></div></div></div></div>)\n')
            assert len(pat.findall(t)) == 1, folder
            card = ('<a class="mv" href="../Salesforce/" style="margin:18px 0 0;--c:#0e7490;--c2:#67e8f9"><span class="mi"><img src="../assets/img/hubhome-49b5b6959909a09a.svg" alt=""></span>'
                    '<div><div style="font-weight:600">Already on Salesforce? Two paths</div>'
                    '<div style="color:#cbd5e1;font-size:14px">Keep Salesforce and add Copilot, or move to Dynamics&nbsp;365 with Activate. Both put sellers in Microsoft&nbsp;365 Copilot.</div>'
                    '<div style="color:#7dd3fc;font-size:14px;font-weight:600;margin-top:2px">See the two paths</div></div></a>')
            # the last .mv line leaves its right column open; the 7 closers that follow are: right column,
            # .mvgrid, then the five wrappers. The card goes between .mvgrid's close and the wrappers.
            t = pat.sub(lambda m: m.group(1) + '\n</div></div>' + card + m.group(2)[len('</div>'):] + '\n', t)
        if 'See who switched' not in t:
            old = '<span class="link">See more customer stories on Microsoft.com</span>'
            assert t.count(old) == 1, folder
            new = ('<div style="display:flex;flex-wrap:wrap;gap:6px 22px;justify-content:flex-end"><a class="link" href="../Activate/?industry=%s#who">See who switched</a>%s</div>' % (slug, old))
            t = t.replace(old, new)
        if t != orig:
            write(p, t)
            changed.append(p)
    return changed


PRODUCT_NAMES = ['Dynamics 365', 'Microsoft 365', 'Microsoft Copilot', 'Copilot Studio', 'Agent 365', 'Customer Service',
                 'Field Service', 'Contact Center', 'Business Central']


def nbsp_names(s):
    """Design Standards: product names stay on one line (tools/product-name-check.js)."""
    for n in PRODUCT_NAMES:
        s = s.replace(n, n.replace(' ', '&nbsp;'))
    return s


if __name__ == '__main__':
    write(os.path.join(NEXT, 'Salesforce', 'index.html'), nbsp_names(build_salesforce()))
    write(os.path.join(NEXT, 'Activate', 'index.html'), nbsp_names(build_activate()))
    for c in wire_entry_points():
        print('wired', os.path.relpath(c, ROOT))
    print('built Salesforce and Activate pages')
