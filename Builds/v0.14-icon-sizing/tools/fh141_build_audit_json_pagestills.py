import json

with open('qa/device_audit.json') as f:
    entries = json.load(f)

# Hospitality page stills (17), already reviewed earlier in this session.
hosp = [
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/amara.jpg', True, True, 'Pass: close-up face, no device in frame.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/amaraS.jpg', True, True, 'Pass: no device in frame.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/desk.jpg', True, True, 'Pass: no device in frame.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/elenaS.jpg', True, True, 'Pass: tablet back faces camera, screen faces her.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/gsS.jpg', True, True, 'Pass: UI tile graphic, not a photo of a person with a device.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/guest.jpg', True, True, 'Pass: UI screenshot mockup, not a device-in-hand photo.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/guestS.jpg', False, True, 'Fail: phone screen faces camera (selfie-angle, legible chat UI) while he looks at it. Same photo as Hospitality_1 outcome video scene03 (Daniel Reyes). Flagged to Copilot; fix covers both uses.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/leader.jpg', True, True, 'Pass: close-up face, no device in frame.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/images/meiS.jpg', True, True, 'Pass: camera sees back of monitor, screen faces her.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Day/poster.jpg', True, True, 'Pass: UI screenshot mockup, not a device-in-hand photo.'),
    ('Intelligent_Business_Process_Hub/Hospitality/air-india-plane.jpg', True, True, 'Pass: no person/device, aircraft only.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Hospitality_Industry_Film_poster.jpg', True, True, 'Pass: text/graphic card, no device photo.'),
    ('Intelligent_Business_Process_Hub/Hospitality/Hospitality_Vision_Poster.jpg', True, True, 'Pass: person on a phone call (not looking at a screen); no screen-facing issue.'),
    ('Intelligent_Business_Process_Hub/Hospitality/assets/photos/whitbread-premier-inn.jpg', True, True, 'Pass: hotel room, no device.'),
    ('Intelligent_Business_Process_Hub/Hospitality/assets/photos/why-microsoft.jpg', True, True, 'Pass: tablet back faces camera, screen faces both people.'),
    ('Intelligent_Business_Process_Hub/Hospitality/assets/logos/air-india.png', True, True, 'Pass: logo, no device photo.'),
    ('Intelligent_Business_Process_Hub/Hospitality/assets/logos/sno-hotels.png', True, True, 'Pass: logo, no device photo.'),
]
for file, sf, gaze, action in hosp:
    entries.append({'file': file, 'industry': 'Hospitality', 'scene': 'page still',
                     'method': 'direct zoom review', 'screenFacesUser': sf, 'gazeOnScreen': gaze, 'action': action})

# Whitbread logo had no third tuple entry for logos count mismatch; add the missing premier-inn logo.
entries.append({'file': 'Intelligent_Business_Process_Hub/Hospitality/assets/logos/whitbread-premier-inn.png',
                 'industry': 'Hospitality', 'scene': 'page still', 'method': 'direct zoom review',
                 'screenFacesUser': True, 'gazeOnScreen': True, 'action': 'Pass: logo, no device photo.'})

# Remaining 12 industries' page stills (41 images), reviewed via contact sheet + targeted zoom.
with open('qa/device_audit/_pagestills_remaining_list.json') as f:
    remaining = json.load(f)

fail_files = {
    'Intelligent_Business_Process_Hub\\AEC\\photos\\why-microsoft.jpg',
    'Intelligent_Business_Process_Hub/AEC/photos/why-microsoft.jpg',
}

for p in remaining:
    norm = p.replace('\\', '/')
    industry = norm.split('/')[1]
    is_fail = norm in fail_files or p in fail_files
    if is_fail:
        entries.append({'file': norm, 'industry': industry, 'scene': 'page still',
                         'method': 'direct zoom review', 'device': 'phone', 'person': 'unnamed construction worker',
                         'screenFacesUser': False, 'gazeOnScreen': True,
                         'action': 'Fail: phone screen faces camera with legible content while he looks down at it. Flagged to Copilot; original saved to FH141_photos/AEC_pagestill_why-microsoft.jpg.'})
    else:
        entries.append({'file': norm, 'industry': industry, 'scene': 'page still',
                         'method': 'contact sheet review + targeted zoom on handheld-device frames',
                         'screenFacesUser': True, 'gazeOnScreen': True,
                         'action': 'Pass: no device, or device back/edge faces camera with screen facing the user.'})

with open('qa/device_audit.json', 'w') as f:
    json.dump(entries, f, indent=2)

fails = [e for e in entries if e.get('screenFacesUser') is False]
print(len(entries), 'total entries,', len(fails), 'fails')
for e in fails:
    print(' -', e['file'])
