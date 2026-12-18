"""FH90 step 5: source Hospitality's 3 outcome-card photos from its own
storyboard (previously only title-slide stills existed). Persona circles:
s1 uses a genuine different scene of the same person (cand_14); s2 and s3
use the same-photo-crop fallback (documented in the FH90 report) since no
clean different-scene match of the same named individual was found.
"""
from PIL import Image

CAND = 'tools/fh90-assets/hospitality-candidates'

poster_1 = 'Contoso_Hospitality_1_Disruption_Recovery_Card.jpg'
poster_2 = 'Contoso_Hospitality_2_Group_and_Events_Sales_Card.jpg'
poster_3 = 'Contoso_Hospitality_3_Procure_to_Pay_Card.jpg'

Image.open(f'{CAND}/cand_08.jpg').convert('RGB').save(poster_1, quality=88)
Image.open(f'{CAND}/cand_21.jpg').convert('RGB').save(poster_2, quality=88)
Image.open(f'{CAND}/cand_29.jpg').convert('RGB').save(poster_3, quality=88)


def crop(src, cx, cy, size_frac, out):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    side = int(h * size_frac)
    ccx, ccy = int(w * cx), int(h * cy)
    left = max(0, min(w - side, ccx - side // 2))
    top = max(0, min(h - side, ccy - side // 2))
    im.crop((left, top, left + side, top + side)).resize((256, 256), Image.LANCZOS).save(out)


# s1 persona: genuine different scene (cand_14), woman's face upper-right
crop(f'{CAND}/cand_14.jpg', 0.65, 0.28, 0.45, 'Contoso_Hospitality_1_Disruption_Recovery_Persona.png')
# s2 persona: same-photo crop (cand_21 poster), man's face
crop(poster_2, 0.60, 0.20, 0.45, 'Contoso_Hospitality_2_Group_and_Events_Sales_Persona.png')
# s3 persona: same-photo crop (cand_29 poster), the woman (Director of F&B), not the chef
crop(poster_3, 0.77, 0.26, 0.42, 'Contoso_Hospitality_3_Procure_to_Pay_Persona.png')

print('done')
