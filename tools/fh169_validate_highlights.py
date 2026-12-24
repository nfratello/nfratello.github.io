import json
data = json.load(open('next/Activate/peer-highlights.json', encoding='utf-8'))
print(f'total entries: {len(data)}')
over = [(d['company'], len(d['highlight']), d['highlight']) for d in data if len(d['highlight']) > 60]
print(f'over 60 chars: {len(over)}')
for c, n, h in over:
    print(f'  {c}: {n} chars -- {h}')
names = [d['company'] for d in data]
print('duplicates:', [n for n in set(names) if names.count(n) > 1])
