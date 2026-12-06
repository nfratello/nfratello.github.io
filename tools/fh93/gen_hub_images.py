import json, os, re
from PIL import Image

SRC_BASE = r"C:\Users\nifra\OneDrive - Microsoft\FH93_Sean_Packs"
HUB = r"C:\Users\nifra\source\nfratello.github.io\Intelligent_Business_Process_Hub"

PACKS = [
    ('Legal', 'Contoso_Legal_Pack', 'Legal'),
    ('OfficeOfTheCFO', 'Contoso_OfficeOfTheCFO_Pack', 'Office_of_the_CFO'),
    ('Marketing', 'Contoso_Marketing_Pack', 'Marketing'),
    ('HR', 'Contoso_HR_Pack', 'HR'),
    ('ITDevelopers', 'Contoso_ITDevelopers_Pack', 'IT_and_Developers'),
    ('Security', 'Contoso_Security_Pack', 'Security'),
]

def square_crop_right(im):
    w, h = im.size
    side = min(w, h)
    left = w - side
    top = 0
    return im.crop((left, top, left + side, top + side))

results = []  # collect per-outcome computed data for the HTML generator step

for key, folder, hubfolder in PACKS:
    base = os.path.join(SRC_BASE, folder)
    jf = os.path.join(base, f'Contoso_{key}_Hub_Content.json')
    d = json.load(open(jf, encoding='utf-8'))
    img_extracted = os.path.join(base, '_extracted')
    outdir = os.path.join(HUB, hubfolder)
    os.makedirs(outdir, exist_ok=True)
    for o in d['outcomes']:
        n = o['outcome']
        persona_photo_rel = o['persona']['photo']
        persona_name = o['persona']['name']
        card_image = o['card_image']
        stem = re.sub(r'_Card\.jpg$', '', card_image)
        new_stem = stem.replace(f'Contoso_{key}_', f'{key}_')

        # ---- Poster: persona's own photo (wide, shows them using tech) ----
        poster_path = os.path.join(img_extracted, persona_photo_rel)
        im = Image.open(poster_path).convert('RGB')
        card_filename = f'{new_stem}_Card.jpg'
        im.save(os.path.join(outdir, card_filename), 'JPEG', quality=82, optimize=True)

        # ---- Persona circle: a DIFFERENT scene photo of the same persona ----
        same_persona_scenes = [s['photo'] for s in o['scenes']
                                if s.get('who', '').split(',')[0].strip() == persona_name]
        circle_src_rel = None
        for s in same_persona_scenes:
            if s != persona_photo_rel:
                circle_src_rel = s
                break
        if circle_src_rel is None:
            circle_src_rel = persona_photo_rel  # fallback, shouldn't happen
        circle_path = os.path.join(img_extracted, circle_src_rel)
        cim = Image.open(circle_path).convert('RGB')
        cropped = square_crop_right(cim)
        cropped = cropped.resize((256, 256), Image.LANCZOS)
        persona_filename = f'{new_stem}_Persona.png'
        cropped.save(os.path.join(outdir, persona_filename), 'PNG', optimize=True)

        results.append({
            'key': key, 'hubfolder': hubfolder, 'n': n,
            'card_filename': card_filename, 'persona_filename': persona_filename,
            'circle_src': circle_src_rel,
        })
        print('OK', key, n, '-> poster:', circle_src_rel != persona_photo_rel, 'circle from', circle_src_rel)

print('Done,', len(results), 'outcomes processed.')
