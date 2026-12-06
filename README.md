# Isotope Bimetallic (`G1460`)

> **MASTER THE THERMAL REACTION.**

**Genre:** Simulation  
**Difficulty:** Easy  
**Live Game URL:** [https://ajayzion2007-crypto.github.io/G1460_Isotope_Bimetallic/](https://ajayzion2007-crypto.github.io/G1460_Isotope_Bimetallic/)  
**GitHub Repository:** [https://github.com/ajayzion2007-crypto/G1460_Isotope_Bimetallic](https://github.com/ajayzion2007-crypto/G1460_Isotope_Bimetallic)

---

## Description

Operate a half-life bimetallic thermal rig inside high-energy cyclotron containment rings. Absorb heat or cryo energy, bend thermal strips to trip circuit latches at exact heat thresholds, and dash past decaying particle trails while managing your dual-battery gauge.

---

## Screenshots

The welcome page features an interactive custom SVG preview and theme tailored to **Isotope Bimetallic**, transitioning directly into the 60 FPS HTML5 Canvas arena.

---

## Features

- 5 cyclotron containment levels with sequential circuit latches
- Dynamic rig temperature tuning via Heat (+) and Cryo (-) nodes
- Dual-battery dash system (Battery A & Battery B) with recharge
- Decaying isotope particle trail obstacles and rotating barriers

---

## Gameplay Instructions

Tune your rig temperature at Heat Coils or Cryo Vents, then press E near an unlocked circuit latch to bend its bimetallic strip into the target temperature range.

## Controls

| Input | Action |
|-------|--------|
| `WASD / Arrow Keys` | Move thermal rig |
| `Space` | High-speed dash (consumes dual battery) |
| `E` | Bend thermal strip / trip nearby circuit latch |
| `R` | Restart level |

---

## Technologies Used

- **HTML5 & HTML5 Canvas**
- **CSS3** (Custom theme, animations, responsive layout)
- **Vanilla JavaScript (ES6+)**
- **Web Audio API** (Procedural sound effects)
- **localStorage** (Persistent high scores and progress)

---

## Project Folder Structure

```text
G1460_Isotope_Bimetallic/
├── index.html
├── README.md
├── LICENSE
├── .gitignore
├── assets/
│   └── icons/
│       └── gamehub.svg
├── css/
│   ├── common.css
│   └── style.css
├── js/
│   ├── common.js
│   └── game.js
├── docs/
│   ├── GAMEPLAY.md
│   └── DEVELOPMENT.md
└── .github/
    └── workflows/
        └── deploy.yml
```

---

## Installation & Local Setup

1. Clone this repository:
   ```bash
   git clone https://github.com/ajayzion2007-crypto/G1460_Isotope_Bimetallic.git
   cd G1460_Isotope_Bimetallic
   ```
2. Start a local static server (or use **VS Code Live Server**):
   ```bash
   python -m http.server 5500
   ```
3. Open `http://localhost:5500/` in your browser.

---

## GitHub Pages Deployment

This repository deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main` (and supports manual `workflow_dispatch`).

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/improvement`)
3. Commit your changes and open a Pull Request

## Credits

Developed by **Team T113**. Licensed under the [MIT License](./LICENSE).

---

## Automated Smoke Test & Scripts

- Start local server: `npm start` (or `python -m http.server 5500`)
- Run standalone smoke test: `npm test`
- Press `Escape` or `P` anytime during gameplay to pause/resume (auto-pauses when switching browser tabs).
