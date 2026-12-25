# Scout Report FH172b: blank demo preview on industry pages

**FH172b done 17:21 ET · took 35 min (estimate 30) · FIXED, pushed 700c99d (live-verified) · approvals 0 · context 105K/200K**

## Cause (not bd8d2ba)
- Hospitality is the only /next/ page that auto-creates the preview iframe. `createFrame()` ended with `pv.insertBefore(frame, exBtn)`.
- FH170 item 4 (072066c) moved the Full screen button (`#dEx`) out of `#dPv`, so `insertBefore` threw "node is not a child" and the iframe was never inserted. The poster was already hidden, so the box was blank.
- bd8d2ba is innocent: all its CSS is `:not(.mini)`, and the mini iframe measures identical on all 9 pages. Reproduced live at 1024 and 1440 (pageerror, no iframe).
- The other 8 pages are click-to-open (poster, then `pv.appendChild`), so they were never broken. Live checked, all render.

## Fix
- `next/Hospitality/index.html`: `pv.insertBefore(frame, exBtn)` changed to `pv.appendChild(frame)`. The one touched industry page; no demo CSS/JS reverted.

## Check
- `tools/fh172-demo-fit-check.js` (already in check-all) now also opens all 9 `/next/<Industry>/` pages at 1024x768 and 1440x900 with `?cb=`, creates the preview (scroll or poster click) and fails if the iframe is missing, has no size, is not `body.mini`, has `.dl`/`#scr` at zero size, or has no visible text.
- Proven: with the old line it FAILS on Hospitality ("iframe never created"); with the fix, PASS 58 combinations.
- `tools/fh172b-repro.js` is the live repro (LOCAL=1 for local server).

## Live result (700c99d, cache-busted, 9 pages x 2 sizes)
All mini, `.dl` > 0, `#scr` > 0, 2.3K chars visible text. Hospitality frame body 1600x900 scaled to the box.
Screenshots: `Handoff/From Scout/FH172b/Hospitality_1024.png`, `ProfessionalServices_1024.png`.

## Notes
- Professional Services (and the other 7 click-to-open pages) show the mini demo unscaled in the box, so the caption is cropped at 1024. Same as before this fix; not blank, not touched. Flag if you want it scaled like Hospitality.
- Committed by explicit path; `git pull --ff-only` clean, ls-remote = 700c99d.
