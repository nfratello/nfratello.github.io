import json

with open('qa/device_audit/_scene_manifest.json') as f:
    scenes = json.load(f)

fails = {
    ('Manufacturing', 'Intelligent_Business_Process_Hub\\Manufacturing\\Outcomes\\Manufacturing_5_Installed_Equipment_Service.mp4', 1):
        dict(device='tablet', person='Morgan Reed',
             action='Screen faced camera/colleague while she looked at and touched it. Flagged to Copilot for fix; original saved to Handoff/From Scout/FH141_photos/Manufacturing_5_the-plan.png.'),
    ('Hospitality', 'Intelligent_Business_Process_Hub\\Hospitality\\Outcomes\\Hospitality_1_Disruption_Recovery.mp4', 3):
        dict(device='phone', person='Daniel Reyes',
             action='Screen faced camera while he looked at and touched it (selfie-angle, legible chat UI). Flagged to Copilot; original saved to FH141_photos/Hospitality_1_the-agent.png. Same photo reused as Day/images/guestS.jpg page still.'),
    ('AEC', 'Intelligent_Business_Process_Hub\\AEC\\Outcomes\\AEC_1_Client_Change_Governance.mp4', 4):
        dict(device='phone', person='Marcus Lee',
             action='Screen faced camera with legible content while he looked at and touched it. Flagged to Copilot; original saved to FH141_photos/AEC_1_the-approval.png.'),
    ('Telecom', 'Intelligent_Business_Process_Hub\\Telecom\\Outcomes\\Telecommunications_Media_5_Failed_Payment_to_Kept_Subscriber.mp4', 3):
        dict(device='phone', person='Jordan Ellis',
             action='Screen faced camera with legible content while he looked down at it. Flagged to Copilot; original saved to FH141_photos/Telecom_5_the-reminder.png.'),
}

entries = []
for s in scenes:
    key = (s['industry'], s['video'], s['scene_index'])
    fail = fails.get(key)
    entry = {
        'file': s['still'],
        'industry': s['industry'],
        'video': s['video'],
        'scene': f"scene{s['scene_index']:02d}",
        'timecode': s['timecode'],
        'method': 'contact sheet review + targeted zoom on every person+device frame',
    }
    if fail:
        entry.update(device=fail['device'], person=fail['person'],
                      screenFacesUser=False, gazeOnScreen=True,
                      action=fail['action'])
    else:
        entry.update(screenFacesUser=True, gazeOnScreen=True,
                      action='Pass: no device, or device back/edge faces camera with screen facing the user.')
    entries.append(entry)

with open('qa/device_audit.json', 'w') as f:
    json.dump(entries, f, indent=2)
fail_count = sum(1 for e in entries if e.get('screenFacesUser') is False)
print(len(entries), 'video-scene entries written, fails:', fail_count)
