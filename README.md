# TERMINAL QUEST — 3D macOS Terminal & zsh Keyboard Mastery

**TERMINAL QUEST** is an interactive 3D educational game designed to build muscle memory for **macOS Terminal**, **zsh**, the **Zsh Line Editor (ZLE)**, **text selection**, **process control**, and **`bindkey`** workflows — using your real physical keyboard.

---

## Features Implemented

### 1. Interactive 3D Command Center & WebGL Fallback
- Built with **Three.js**, **React Three Fiber**, and **@react-three/drei**.
- Procedurally textured PBR mechanical keyboard with individually animated keycaps, spring key travel, and real-time emissive illumination (pressed keys, target hints, success flashes, and error highlights).
- Floating 3D holographic terminal monitor, 3D command text, animated 3D progress ring, and particle ambiance.
- Automatic **2D Vector Keyboard Fallback** if WebGL is unavailable or disabled in Settings.

### 2. Real Keyboard Detection & macOS Accuracy
- Uses modern `KeyboardEvent.key` and `KeyboardEvent.code` (no deprecated `keyCode`).
- Reliably resolves macOS `Option` (`Alt`) combinations like `Option + B`, `Option + F`, `Option + D` via physical key codes even when macOS produces characters such as `∫`, `ƒ`, or `∂`.
- Supports multi-step sequences (`Ctrl + Space` → `Option + B` / `Option + F` / `Ctrl + A` / `Ctrl + E`).
- Prevents browser defaults only while actively capturing shortcuts; releases modifier states on `keyup`, `blur`, and tab visibility changes.
- Includes a live **Keyboard Tester** showing logical key, physical code, modifier flags, and support status.

### 3. Complete 6-Level macOS + zsh Curriculum
- **Level 1 — Basic Navigation**: `Ctrl + A`, `Ctrl + E`, `Ctrl + B`, `Ctrl + F`, `Option + B`, `Option + F`
- **Level 2 — Text Selection**: Stateful ZLE mark selection via `Ctrl + Space` followed by `Option + B`, `Option + F`, `Ctrl + A`, or `Ctrl + E`
- **Level 3 — Text Deletion**: `Ctrl + H`, `Ctrl + W`, `Option + D`, `Ctrl + U`, `Ctrl + K`, `Ctrl + D`
- **Level 4 — Command Editing**: `Ctrl + T`, `Ctrl + Y`, `Ctrl + L`, `Ctrl + R`, `Ctrl + P`, `Ctrl + N`
- **Level 5 — Process Control**: Simulated tty signals `Ctrl + C` (SIGINT), `Ctrl + Z` (SIGTSTP), `Ctrl + D` (EOF), `Ctrl + S` (XOFF), `Ctrl + Q` (XON)
- **Level 6 — zsh & bindkey**: `bindkey`, `bindkey -e`, `bindkey -v`, `bindkey -L`, `bindkey '^R'`, `echo $SHELL`, `history`, `fc -l`, `source ~/.zshrc`, `nano ~/.zshrc`, plus clear explanations of ZLE, keymaps, Emacs vs Vi mode, and `bindkey` vs Terminal.app scrollback behavior.

### 4. Game Modes & Progression
- **Mode A — Learn**: Guided one-shortcut-at-a-time lessons with animated 3D key demonstrations and mandatory hands-on verification.
- **Mode B — Practice Arena**: Untimed sandbox with 6 preset scenarios.
- **Mode C — Time Attack**: 60-second sprint with streak multipliers and accuracy tracking.
- **Mode D — Mission Mode**: 10 progressive missions from basic cursor movement to `bindkey` and `~/.zshrc` workflows.
- **Mode E — Keyboard Memory**: Randomized blind recall challenges.
- **Custom Key Mapping**: Profiles (`macOS Terminal + zsh`, `zsh Emacs`, `zsh Vi`, `Custom`), live key recorder, conflict detector, and JSON import/export.
- **Persistence & Audio**: LocalStorage persistence for XP, levels, achievements, streaks, and stats; Web Audio API synthesizer with per-channel volume controls.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4
- **3D Engine**: Three.js, React Three Fiber v9, @react-three/drei v10
- **State**: Zustand v5 (LocalStorage persisted)
- **Audio**: Web Audio API
- **Testing**: Vitest, React Testing Library, Playwright

---

## Getting Started

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Typecheck & build production bundle
npm run build

# Run unit & integration tests
npm test

# Run Playwright E2E keyboard tests (requires Playwright Chromium browser)
npx playwright test
```

---

## Known Limitations & Platform Notes

- **Browser Keyboard Restrictions**: Browsers do not allow web apps to intercept certain OS-level shortcuts (e.g., `Cmd + Q`, `Cmd + W`, `Cmd + Tab` on macOS, or `Ctrl + Space` if bound globally to macOS Input Source switching). Use the **Keyboard Tester** page to confirm your OS isn't intercepting `Ctrl + Space`, and use **Key Mapping** if you prefer a custom binding.
- **macOS Option as Meta**: In real Apple Terminal, enable *Settings → Profiles → Keyboard → Use Option as Meta key* for `Option + B`, `Option + F`, and `Option + D` to work in `zsh`.
- **Simulated Shell Environment**: The virtual terminal simulates ZLE editing, tty signals, and `bindkey` output safely inside the browser without spawning a host shell process.

# GameCoding
Just a simple games for typing users on mac as well as for non mac user as well ,as need some improvement 
