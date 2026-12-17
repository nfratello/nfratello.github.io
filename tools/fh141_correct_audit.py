import json

with open('qa/device_audit.json') as f:
    entries = json.load(f)

RECHECK_NOTE = "rechecked by Copilot, Dec 16"

# Targets that were wrongly flagged: overlay card content was misread as the
# device's own screen. The phone's back/lens actually faces the camera in
# all four; they pass.
withdrawn_fail_files = {
    'qa\\device_audit\\Hospitality\\Hospitality_1_Disruption_Recovery_scene03_t32.0.png',
    'qa\\device_audit\\AEC\\AEC_1_Client_Change_Governance_scene04_t39.5.png',
    'qa\\device_audit\\Telecom\\Telecommunications_Media_5_Failed_Payment_to_Kept_Subscriber_scene03_t24.8.png',
    'Intelligent_Business_Process_Hub/Hospitality/Day/images/guestS.jpg',
    'Intelligent_Business_Process_Hub/AEC/photos/why-microsoft.jpg',
}

fixed = 0
for e in entries:
    if e['file'] in withdrawn_fail_files:
        e['screenFacesUser'] = True
        e['gazeOnScreen'] = True
        e['action'] = (
            'Corrected: the legible content seen in this frame is the Dynamics 365 '
            'overlay card baked into the video/photo, not the device\'s own screen. '
            'The phone\'s back/lens faces the camera. Pass. ' + RECHECK_NOTE
        )
        e.pop('device', None)
        e.pop('person', None)
        fixed += 1

# Manufacturing_5: scene01 ("5:40 AM | THE SIGNAL") was wrongly marked as the
# failure - it is a different man, no tablet, and was never the issue. The
# real failure is scene02 ("6:10 AM | THE PLAN", Morgan Reed's tablet).
mfg5_scene01_file = 'qa\\device_audit\\Manufacturing\\Manufacturing_5_Installed_Equipment_Service_scene01_t11.5.png'
mfg5_scene02_file = 'qa\\device_audit\\Manufacturing\\Manufacturing_5_Installed_Equipment_Service_scene02_t20.5.png'

for e in entries:
    if e['file'] == mfg5_scene01_file:
        e['screenFacesUser'] = True
        e['gazeOnScreen'] = True
        e['action'] = (
            'Corrected: this is the "5:40 AM | THE SIGNAL" scene (different person, no tablet in frame) '
            '- it was wrongly identified as the failing scene. Pass. ' + RECHECK_NOTE
        )
        fixed += 1
    if e['file'] == mfg5_scene02_file:
        e['device'] = 'tablet'
        e['person'] = 'Morgan Reed'
        e['screenFacesUser'] = False
        e['gazeOnScreen'] = True
        e['action'] = (
            'Fail (confirmed, not an overlay misread): this is the "6:10 AM | THE PLAN" scene. '
            "Morgan Reed's tablet shows its own screen (chart content) facing the camera/colleague "
            'while she looks at and touches it. Flagged to Copilot; clean source saved to '
            'FH141_photos/Manufacturing_5_the-plan_SOURCE.png. ' + RECHECK_NOTE
        )
        fixed += 1

with open('qa/device_audit.json', 'w') as f:
    json.dump(entries, f, indent=2)

fails = [e for e in entries if e.get('screenFacesUser') is False]
print(fixed, 'entries corrected.', len(fails), 'failing entries remain:')
for e in fails:
    print(' -', e['file'])
