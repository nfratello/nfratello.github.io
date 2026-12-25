#!/usr/bin/env python3
"""FH174 helper: set manifest keys for one story-card image file.
usage: fh174_manifest_set.py <file> <key>=<json value> [...]"""
import json, os, sys
M = os.path.join(os.path.dirname(__file__), '..', 'next', 'assets', 'img', 'image-manifest.json')
m = json.load(open(M, encoding='utf-8'))
hit = [e for e in m['images'] if e['file'] == sys.argv[1] and e['slot'] == 'story-card']
assert len(hit) == 1, 'entry not found'
for kv in sys.argv[2:]:
    k, v = kv.split('=', 1)
    try:
        hit[0][k] = json.loads(v)
    except ValueError:
        hit[0][k] = v
open(M, 'w', encoding='utf-8').write(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
print('ok', sys.argv[1])
