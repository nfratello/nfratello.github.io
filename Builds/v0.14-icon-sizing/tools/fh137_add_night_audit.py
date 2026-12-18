import json

with open('qa/device_audit.json') as f:
    entries = json.load(f)

new_entries = [
    {'file': 'Intelligent_Business_Process_Hub/Hospitality/assets/night/Hospitality_Night_1_The_Storm_Hits.jpg',
     'industry': 'Hospitality', 'scene': 'Amara\'s night moment 1 (FH137)', 'method': 'direct zoom review',
     'screenFacesUser': True, 'gazeOnScreen': True,
     'action': 'Pass: phone back/lens faces camera (same photo family as Daniel Reyes, previously corrected).'},
    {'file': 'Intelligent_Business_Process_Hub/Hospitality/assets/night/Hospitality_Night_2_The_Plan.jpg',
     'industry': 'Hospitality', 'scene': 'Amara\'s night moment 2 (FH137)', 'method': 'direct zoom review',
     'screenFacesUser': True, 'gazeOnScreen': True, 'action': 'Pass: laptop screen faces her, camera sees the back of the lid.'},
    {'file': 'Intelligent_Business_Process_Hub/Hospitality/assets/night/Hospitality_Night_3_The_Agent_Works.jpg',
     'industry': 'Hospitality', 'scene': 'Amara\'s night moment 3 (FH137)', 'method': 'direct zoom review',
     'screenFacesUser': True, 'gazeOnScreen': True, 'action': 'Pass: no electronic device in frame.'},
    {'file': 'Intelligent_Business_Process_Hub/Hospitality/assets/night/Hospitality_Night_4_The_Exceptions.jpg',
     'industry': 'Hospitality', 'scene': 'Amara\'s night moment 4 (FH137)', 'method': 'direct zoom review',
     'screenFacesUser': True, 'gazeOnScreen': True, 'action': 'Pass: camera sees the back of the front-desk monitor, screen faces the agent.'},
    {'file': 'Intelligent_Business_Process_Hub/Hospitality/assets/night/Hospitality_Night_5_The_Morning_After.jpg',
     'industry': 'Hospitality', 'scene': 'Amara\'s night moment 5 (FH137)', 'method': 'direct zoom review',
     'screenFacesUser': True, 'gazeOnScreen': True, 'action': 'Pass: tablet back faces camera, screen faces her.'},
]
entries.extend(new_entries)
with open('qa/device_audit.json', 'w') as f:
    json.dump(entries, f, indent=2)
print(len(new_entries), 'entries added,', len(entries), 'total')
