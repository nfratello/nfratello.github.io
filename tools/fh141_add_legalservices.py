import json

with open('qa/device_audit.json') as f:
    entries = json.load(f)

with open('qa/device_audit/_scene_manifest.json') as f:
    scenes = json.load(f)

for s in scenes:
    entries.append({
        'file': s['still'],
        'industry': 'LegalServices',
        'video': s['video'],
        'scene': f"scene{s['scene_index']:02d}",
        'timecode': s['timecode'],
        'method': 'direct zoom review (FH141 audit correction, PASTE 14 - missed folder found and added)',
        'screenFacesUser': True,
        'gazeOnScreen': True,
        'action': 'Pass: no device, or device back/edge faces camera with screen facing the user (laptops throughout; one scene is paper documents, not a device).',
    })

entries.append({
    'file': 'Intelligent_Business_Process_Hub/LegalServices/photos/why-microsoft.jpg',
    'industry': 'LegalServices',
    'scene': 'page still',
    'method': 'direct zoom review (FH141 audit correction, PASTE 14 - missed folder found and added)',
    'screenFacesUser': True,
    'gazeOnScreen': True,
    'action': 'Pass: no electronic device in frame (paper clipboard only).',
})

with open('qa/device_audit.json', 'w') as f:
    json.dump(entries, f, indent=2)

fails = [e for e in entries if e.get('screenFacesUser') is False]
print(len(entries), 'total entries,', len(fails), 'fails')
