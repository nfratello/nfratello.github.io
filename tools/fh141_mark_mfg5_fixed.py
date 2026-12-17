import json

with open('qa/device_audit.json') as f:
    entries = json.load(f)

target = 'qa\\device_audit\\Manufacturing\\Manufacturing_5_Installed_Equipment_Service_scene02_t20.5.png'
fixed = 0
for e in entries:
    if e['file'] == target:
        e['screenFacesUser'] = True
        e['gazeOnScreen'] = True
        e['fixed'] = True
        e['action'] = (
            "Fixed Dec 16, 2026: Copilot's approved replacement photo "
            "(Handoff/To Scout/FH141_fixed/Manufacturing_5_the-plan.png, 1920x1080) "
            "swapped into the '6:10 AM | THE PLAN' scene. Zoom-checked: tablet's "
            "plain back faces the camera, Morgan's eyes are on the screen side, "
            "same Morgan Reed and colleague, same background. Dynamics 365 Field "
            "Service overlay card reconstructed onto the new photo (feathered "
            "composite from the prior frame) to keep the scene content identical. "
            "Film rebuilt once (Manufacturing_5_Installed_Equipment_Service.mp4, "
            "cache-bust v=fh141); duration unchanged (60.84s)."
        )
        fixed += 1

with open('qa/device_audit.json', 'w') as f:
    json.dump(entries, f, indent=2)

fails = [e for e in entries if e.get('screenFacesUser') is False]
print(fixed, 'entry marked fixed.', len(fails), 'failing entries remain.')
