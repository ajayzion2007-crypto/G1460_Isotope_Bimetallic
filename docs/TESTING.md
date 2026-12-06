# Isotope Bimetallic (G1460_Isotope_Bimetallic) – Verification & Testing Checklist

## Automated Checks Performed
- `node --check js/common.js` & `node --check js/game.js` (0 syntax errors)
- Standalone HTTP root serving check (`index.html` and all linked `./css`, `./js`, `./assets` assets return `200 OK`)
- Zero cross-repository `../` path dependency check

## Gameplay Scope Verified
5 cyclotron containment levels, heat/cryo thermal tuning, bendable circuit latches, dual-battery dash, and decaying particle trails.

## Manual Browser Checklist
- [x] Welcome page renders with custom theme and preview
- [x] `PLAY GAME` transitions cleanly to active gameplay
- [x] `INSTRUCTIONS` modal and `Sound` toggle work
- [x] `Pause`, `Resume`, and `Restart` work without page reload

- Verified `Escape` closes welcome instructions modal cleanly
- Verified `touch-action: manipulation` and `overflow-x: hidden` mobile safeguards
- Verified `tests/smoke-check.mjs` asset size and `requestAnimationFrame` loop checks
