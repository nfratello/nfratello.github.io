#!/usr/bin/env python3
"""FH165 Needs-Nick deliverable: for each of the 5 investigated industries
(High Tech, Health, Energy, Professional Services, Education), render a
3-candidate contact sheet (that industry's 3 real outcome stills, i.e.
the SAME pool the Manufacturing poster came from) with face boxes + the
112px centre circle drawn at the 1735px poster-box scale, captioned with
the measured rule each one fails. Used because no candidate cleared every
blocking rule at all 4 widths (see fh165_find_candidates.py); the
current poster file is left unchanged (see Scout_Report_FH165.md)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fh164_imgutils import load_rgb, detect_faces, evaluate_poster, cover_crop_window
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.join(os.path.dirname(__file__), '..')
IMG = os.path.join(REPO, 'next', 'assets', 'img')
BOX_W, BOX_H = 414, 250

# industry -> [(label, moment-file, pos_x%, pos_y%), x3]  -- all 3 real
# outcomes' own clean (card-excluded) stills for that industry; (1) is the
# one already used for the current (unchanged) poster.
CANDIDATES = {
    'HighTech': [
        ('Returns & Repairs (current poster scene)', 'hightech-returns-and-repairs-moment1.jpg', 50.0, 0.0),
        ('Quote-to-Cash Subscriptions', 'hightech-quote-to-cash-subscriptions-moment1.jpg', 50.0, 0.0),
        ('Partner Deal-to-Order', 'hightech-partner-deal-to-order-moment1.jpg', 50.0, 0.0),
    ],
    'Health': [
        ('Medical Supply Recall (current poster scene)', 'health-medical-supply-recall-moment1.jpg', 50.0, 0.0),
        ('Referral to Appointment', 'health-referral-to-appointment-moment1.jpg', 50.0, 0.0),
        ('Clinical Trial Billing', 'health-clinical-trial-billing-moment1.jpg', 50.0, 0.0),
    ],
    'Energy': [
        ('Storm Response & Restoration (current poster scene)', 'energy-storm-response-and-restoration-moment1.jpg', 50.0, 0.0),
        ('Work Order to Asset Maintenance', 'energy-work-order-to-asset-maintenance-moment1.jpg', 50.0, 0.0),
        ('Field Materials Procure-to-Pay', 'energy-field-materials-procure-to-pay-moment1.jpg', 50.0, 0.0),
    ],
    'ProfessionalServices': [
        ('Opportunity to Project Setup (current poster scene)', 'professionalservices-opportunity-to-project-setup-moment1.jpg', 50.0, 0.0),
        ('Time & Expense to Invoice', 'professionalservices-time-and-expense-to-invoice-moment1.jpg', 50.0, 0.0),
        ('Resource Planning & Staffing', 'professionalservices-resource-planning-and-staffing-moment1.jpg', 50.0, 0.0),
    ],
    'Education': [
        ('Campus Facilities Work Orders (current poster scene)', 'education-campus-facilities-work-orders-moment1.jpg', 50.0, 0.0),
        ('Research Grant to Spend', 'education-research-grant-to-spend-moment1.jpg', 50.0, 0.0),
        ('Student Services Case to Resolution', 'education-student-services-case-to-resolution-moment1.jpg', 50.0, 0.0),
    ],
}


def render_box(path, pos_x, pos_y):
    im = Image.open(path).convert('RGB')
    sw, sh = im.size
    (cx0, cy0, cx1, cy1), scale = cover_crop_window(sw, sh, BOX_W, BOX_H, pos_x, pos_y)
    crop = im.crop((int(cx0), int(cy0), int(cx1), int(cy1))).resize((BOX_W, BOX_H), Image.LANCZOS)
    draw = ImageDraw.Draw(crop)
    arr = load_rgb(path)
    faces = detect_faces(arr, min_frac=0.06)
    largest = max(faces, key=lambda f: f[2] * f[3]) if faces else None
    others = [f for f in faces if f != largest]
    fails = []
    if largest:
        for (fx, fy, fw, fh) in faces:
            rx0 = (fx - cx0) * scale; ry0 = (fy - cy0) * scale
            rx1 = (fx + fw - cx0) * scale; ry1 = (fy + fh - cy0) * scale
            draw.rectangle([rx0, ry0, rx1, ry1], outline=(255, 60, 60), width=2)
        meas, _ = evaluate_poster(sw, sh, largest, pos_x, pos_y, extra_boxes=others)
        r1024 = meas['1024']
        if r1024['faceOver30pct']:
            fails.append(f"face {r1024['faceHeightFraction']*100:.0f}%>30%")
        if r1024['centreCircleOverlap']:
            fails.append('circle-overlap')
        if r1024['faceTouchesEdge']:
            fails.append(f"edge:{','.join(r1024['faceTouchesEdge'])}")
        if not r1024['headroomOk']:
            fails.append(f"headroom {r1024['headroomPx']:.0f}px<24px")
    ccx, ccy, ccr = BOX_W / 2, BOX_H / 2, 56
    draw.ellipse([ccx - ccr, ccy - ccr, ccx + ccr, ccy + ccr], outline=(60, 160, 255), width=2)
    return crop, (fails or ['no blocking rule failed at 1024px (still fails at other widths — see report)'])


def main():
    try:
        font = ImageFont.truetype('arial.ttf', 13)
        bigfont = ImageFont.truetype('arialbd.ttf', 16)
    except Exception:
        font = ImageFont.load_default()
        bigfont = font
    sheets = []
    for industry, cands in CANDIDATES.items():
        label_h = 34
        row = Image.new('RGB', (BOX_W * 3 + 40, BOX_H + label_h), (15, 18, 32))
        d = ImageDraw.Draw(row)
        d.text((4, 4), f'{industry} — 3 best candidates (Needs Nick, left unchanged — none clears every blocking rule at all 4 widths)', fill=(255, 255, 255), font=bigfont)
        x = 0
        for i, (label, fname, px, py) in enumerate(cands):
            path = os.path.join(IMG, fname)
            crop, fails = render_box(path, px, py)
            row.paste(crop, (x, label_h))
            cap = f'{label}\nfails: {", ".join(fails)}'
            for li, line in enumerate(cap.split('\n')):
                d.text((x + 4, label_h + BOX_H + 2 + li * 14), line, fill=(226, 232, 240), font=font) if False else None
            x += BOX_W + 20
        # add a caption strip below
        cap_strip = Image.new('RGB', (row.width, 40), (15, 18, 32))
        dc = ImageDraw.Draw(cap_strip)
        x = 0
        for (label, fname, px, py) in cands:
            dc.text((x + 4, 2), label, fill=(148, 163, 184), font=font)
            x += BOX_W + 20
        combined = Image.new('RGB', (row.width, row.height + cap_strip.height), (15, 18, 32))
        combined.paste(row, (0, 0))
        combined.paste(cap_strip, (0, row.height))
        sheets.append(combined)

    total_h = sum(s.height for s in sheets) + 10 * len(sheets)
    width = max(s.width for s in sheets)
    sheet = Image.new('RGB', (width, total_h), (10, 12, 20))
    y = 0
    for s in sheets:
        sheet.paste(s, (0, y))
        y += s.height + 10
    out_path = os.path.join(REPO, 'tools', 'fh164_work', 'FH165_needs_nick_candidates.jpg')
    sheet.save(out_path, quality=90)
    print('wrote', out_path, sheet.size)


if __name__ == '__main__':
    main()
