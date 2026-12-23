#!/usr/bin/env python3
"""FH165 item 2/3: blocking wrapper around the five-moment face-edge audit
(tools/fh163_moment_facecut_audit.py's Haar detector) across all 34
outcome pages' five-moment stills. Hard-fails on any flagged file that is
NOT in the small, explicit, documented allowlist below (both are
confirmed, reviewed Haar false positives -- no actual face at the flagged
location -- re-verified by direct visual inspection this round, same as
FH164's own review)."""
import json, os, sys, subprocess

REPO = os.path.join(os.path.dirname(__file__), '..')

# file -> one-line reason. Both re-confirmed by direct visual inspection
# this round (FH165): the flagged box in each case sits on background/
# accessory content, not a real face at that location.
ALLOWLIST = {
    'hospitality-outcome2-moment2.jpg':
        "Haar false positive on a window reflection near the right edge; "
        "the one real face in the frame (the man drinking coffee) is whole "
        "and centred, nowhere near any edge -- reviewed in FH163 and again "
        "in FH165.",
    'telecom-failed-payment-to-kept-subscriber-moment1.jpg':
        "Haar false positive on his watch/wrist near the right edge; the "
        "one real face in the frame is whole and left-of-centre -- this is "
        "the replacement photo FH164 already swapped in for the genuine cut "
        "found in that same round; reviewed again in FH165.",
}


def main():
    out = subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'fh163_moment_facecut_audit.py')],
                          cwd=REPO, capture_output=True, text=True)
    print(out.stdout)
    if out.returncode != 0 and not out.stdout.strip():
        print(out.stderr)
        return 1
    # the audit prints a JSON array followed by a summary line
    try:
        json_text = out.stdout[:out.stdout.index('\n\n')]
        flagged = json.loads(json_text)
    except Exception as e:
        print('could not parse audit output:', e)
        return 1
    genuine = [f for f in flagged if f['file'] not in ALLOWLIST]
    print('=== FH165 five-moment face-edge audit: BLOCKING (all 34 outcome pages) ===')
    print(f'{len(flagged)} flagged total, {len(ALLOWLIST)} allowlisted (printed below), {len(genuine)} genuine failure(s)')
    print('\nAllowlist (explicit, printed per item 3 -- also listed in Scout_Report_FH165.md):')
    for fname, reason in ALLOWLIST.items():
        print(f' - {fname}: {reason}')
    if genuine:
        print('\nGenuine failures (not allowlisted):')
        for f in genuine:
            print(' -', f)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
