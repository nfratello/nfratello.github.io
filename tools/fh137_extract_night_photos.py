import re, base64, os

html = open(r'C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\To Scout\FH137_assets\Hub_Hospitality_Reference_FH137_v5.html', encoding='utf-8', errors='ignore').read()

start = html.find('id="night"')
end = html.find('id="products"')
section = html[start:end]

out_dir = 'Intelligent_Business_Process_Hub/Hospitality/assets/night'
os.makedirs(out_dir, exist_ok=True)

pattern = re.compile(r'data:image/(jpeg|png);base64,([A-Za-z0-9+/=]+)')
count = 0
for m in pattern.finditer(section):
    ext = 'jpg' if m.group(1) == 'jpeg' else m.group(1)
    data = m.group(2)
    try:
        raw = base64.b64decode(data)
    except Exception as e:
        print('decode fail', e)
        continue
    if len(raw) < 5000:
        continue  # skip tiny icons
    count += 1
    path = os.path.join(out_dir, f'moment{count}.{ext}')
    with open(path, 'wb') as f:
        f.write(raw)
    print(path, len(raw), 'bytes')

print('total extracted:', count)
