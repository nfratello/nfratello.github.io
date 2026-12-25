"""FH172 item 5: merge lines found only in 'STATUS (conflicted *).md' into STATUS.md. Dry run unless --write."""
import glob, os, sys
D = r'C:\Users\nifra\OneDrive - Microsoft\Documents\Cowork\Frontier Hub\Handoff\From Scout'
main_path = os.path.join(D, 'STATUS.md')
rd = lambda p: open(p, encoding='utf-8').read().splitlines()
main = rd(main_path)
have = set(l.strip() for l in main)
copies = sorted(glob.glob(os.path.join(D, 'STATUS (conflicted *).md')))
extra = []
for c in copies:
    for l in rd(c):
        s = l.strip()
        if s and s not in have:
            have.add(s)
            extra.append(l)
print('copies', len(copies), 'unique lines only in copies', len(extra))
for l in extra[:40]:
    print('  +', l[:140])
if '--write' in sys.argv:
    if extra:
        with open(main_path, 'a', encoding='utf-8', newline='\n') as f:
            f.write('\n\n## Lines merged from conflicted copies (FH172 item 5)\n')
            for l in extra:
                f.write(l + '\n')
    for c in copies:
        os.remove(c)
    print('merged and deleted', len(copies))
