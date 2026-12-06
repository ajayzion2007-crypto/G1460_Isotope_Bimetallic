# Isotope Bimetallic (G1460) – Development Guide

## Architecture

- `index.html` — Standalone welcome page + gameplay HUD shell.
- `css/common.css` — Base UI components, overlays, and responsive layout.
- `css/style.css` — Custom visual theme for Isotope Bimetallic.
- `js/common.js` — `GameStorage` (`localStorage`) and procedural Web Audio `GameAudio`.
- `js/game.js` — `requestAnimationFrame` game loop, physics, state machine, and Canvas rendering.

## Running Locally

```bash
python -m http.server 5500
```

Open `http://localhost:5500/` in any modern browser.
