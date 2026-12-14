# Media Assets & Demo Recording Guide

Place manually captured media assets in this directory (`docs/` and `docs/screenshots/`) before referencing them in the root `README.md`.

## Demo GIF (`docs/demo.gif`)

Record a short screen capture (`demo.mp4`) demonstrating live hand tracking, chord recognition, and audio output, then convert it into an optimized GIF:

```bash
# 1. Generate a 256-color palette (12 fps, 960px wide)
ffmpeg -i demo.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,palettegen" palette.png

# 2. Encode the optimized GIF
ffmpeg -i demo.mp4 -i palette.png -lavfi "fps=12,scale=960:-1:flags=lanczos[x];[x][1:v]paletteuse" docs/demo.gif
```

## Screenshots (`docs/screenshots/`)

### Captured Live Webcam & UI Screenshots
- `docs/screenshots/main-studio.png` — Main studio view with live webcam feed
- `docs/screenshots/finger-mapping.png` — Finger-to-Note Mapping mode with active notes and chord recognition (`Cadd9`)
- `docs/screenshots/gesture-mode.png` — Gesture Mode recognizing Peace Sign (`D Major`)
- `docs/screenshots/circular-dial.png` — Circular Note Dial mode highlighting `B4`
- `docs/screenshots/main-studio-idle.png` — Main studio view in idle state (`1440×900`)
- `docs/screenshots/onboarding-overlay.png` — 3-step first-run onboarding modal (`1440×900`)
- `docs/screenshots/gesture-cheat-sheet.png` — Collapsible Gesture Cheat Sheet expanded (`1440×900`)
- `docs/screenshots/settings-modal.png` — Settings modal (`1440×900`)
- `docs/screenshots/about-credits-modal.png` — About & third-party credits modal (`1440×900`)

### Remaining Capture to Add Manually
- `docs/screenshots/instruments.png` — Instrument selector / Indian Classical Sitar mode with 3D sitar backdrop
