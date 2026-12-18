"""FH90 step 5 (revision): regenerate the 18 pack-card persona circles as a
face-centred crop of the SAME poster photo (same-photo-crop fallback,
documented in the FH90 report) - the earlier attempt tried to pull a second,
different storyboard scene per persona but several of those picks turned out
to be a different person entirely. Also fixes Professional Services outcome 3,
which had accidentally reused outcome 1's photo.
"""
import os
from PIL import Image

CAND = 'tools/fh90-assets/candidates'

# (industry_key, card_jpg_name, poster_cand_override_or_None, cx, cy, size_frac)
ROWS = [
    ('hightech', 'Contoso_HighTech_1_Quote_to_Cash_for_Subscriptions_Card.jpg', None, 0.78, 0.28, 0.50),
    ('hightech', 'Contoso_HighTech_2_Returns_and_Repairs_Card.jpg', None, 0.73, 0.30, 0.50),
    ('hightech', 'Contoso_HighTech_3_Partner_Deal_to_Order_Card.jpg', None, 0.68, 0.28, 0.55),
    ('energy', 'Contoso_Energy_1_Storm_Response_and_Restoration_Card.jpg', None, 0.74, 0.28, 0.45),
    ('energy', 'Contoso_Energy_2_Work_Order_to_Asset_Maintenance_Card.jpg', None, 0.68, 0.30, 0.45),
    ('energy', 'Contoso_Energy_3_Field_Materials_Procure_to_Pay_Card.jpg', None, 0.68, 0.30, 0.55),
    ('proservices', 'Contoso_ProfessionalServices_1_Opportunity_to_Project_Setup_Card.jpg', None, 0.51, 0.26, 0.45),
    ('proservices', 'Contoso_ProfessionalServices_2_Time_and_Expense_to_Invoice_Card.jpg', None, 0.68, 0.24, 0.50),
    ('proservices', 'Contoso_ProfessionalServices_3_Resource_Planning_and_Staffing_Card.jpg', 'cand_17_1280x719.jpg', 0.73, 0.26, 0.50),
    ('mobility', 'Contoso_Mobility_1_Parts_Order_to_Dealer_Delivery_Card.jpg', None, 0.70, 0.28, 0.45),
    ('mobility', 'Contoso_Mobility_2_Warranty_Claim_to_Supplier_Recovery_Card.jpg', None, 0.70, 0.30, 0.45),
    ('mobility', 'Contoso_Mobility_3_Inbound_Parts_Transport_Card.jpg', None, 0.74, 0.24, 0.45),
    ('education', 'Contoso_Education_1_Research_Grant_to_Spend_Card.jpg', None, 0.74, 0.28, 0.50),
    ('education', 'Contoso_Education_2_Campus_Facilities_Work_Orders_Card.jpg', None, 0.74, 0.30, 0.45),
    ('education', 'Contoso_Education_3_Student_Services_Case_to_Resolution_Card.jpg', None, 0.73, 0.22, 0.45),
    ('government', 'Contoso_Government_1_Resident_Request_to_Resolved_Case_Card.jpg', None, 0.74, 0.26, 0.45),
    ('government', 'Contoso_Government_2_Grant_to_Payment_Card.jpg', None, 0.74, 0.26, 0.50),
    ('government', 'Contoso_Government_3_Public_Asset_Maintenance_Card.jpg', None, 0.70, 0.24, 0.45),
]

for ind, card_name, poster_override, cx, cy, size_frac in ROWS:
    if poster_override:
        src = os.path.join(CAND, ind, poster_override)
        im = Image.open(src).convert('RGB')
        im.save(card_name, quality=88)

    im2 = Image.open(card_name).convert('RGB')
    w, h = im2.size
    side = int(h * size_frac)
    ccx, ccy = int(w * cx), int(h * cy)
    left = max(0, min(w - side, ccx - side // 2))
    top = max(0, min(h - side, ccy - side // 2))
    crop = im2.crop((left, top, left + side, top + side)).resize((256, 256), Image.LANCZOS)
    out_png = card_name.replace('_Card.jpg', '_Persona.png')
    crop.save(out_png)
    print(out_png)
