# Gesture Tune (Chordture)

Real-time, browser-based musical instrument and chord recognizer powered by webcam hand tracking, computer vision geometry, and Web Audio synthesis.

**Live Demo:** [https://gesture-tune-zeta.vercel.app](https://gesture-tune-zeta.vercel.app)

> **Note:** The repository is named `gesture-tune`, while the in-app studio interface is branded **Chordture** (*"Play music with your hands"*). All video processing, landmark inference, chord recognition, and audio synthesis run **100% client-side in your browser**.

[![Try it live](https://img.shields.io/badge/Try_it_live-Vercel-000000?logo=vercel&logoColor=white)](https://gesture-tune-zeta.vercel.app)
[![CI](https://github.com/Aniket-git10/gesture-tune/actions/workflows/ci.yml/badge.svg)](https://github.com/Aniket-git10/gesture-tune/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.2.11-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.4-61DAFB?logo=react&logoColor=black)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Tasks_Vision_0.10.35-0097A7)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

---

## Quick Start for Recruiters

1. **Open the live app**: Visit [https://gesture-tune-zeta.vercel.app](https://gesture-tune-zeta.vercel.app) in a desktop browser.
2. **Allow camera access**: Grant webcam permission when prompted and click through the 3-step onboarding overlay.
3. **Try Finger-to-Note Mapping** *(default mode)*: Extend individual fingers to trigger notes and see live chord recognition in the right sidebar.
4. **Switch to Gesture Mode**: Select **Gesture Mode** from the top-left mode dropdown — for example, a **closed fist** plays **C Major**, and a **peace sign** (index + middle) plays **D Major**.

> **HTTPS Requirement:** Browser webcam capture (`getUserMedia`) requires a secure context (`HTTPS` or `localhost`), so use the live Vercel link above or run locally on `http://localhost:3000`.

---

## Features

- **Real-Time Two-Hand Tracking**: Tracks up to 2 hands (21 3D landmarks per hand) in the browser using MediaPipe `HandLandmarker` (pinned WASM `0.10.35`, GPU delegate with CPU fallback) and an optional skeleton and fingertip canvas overlay.
- **3 Implemented Input Modes**:
  1. **Finger-to-Note Mapping (Default)**: Maps each of the 10 fingers across Left and Right hands to individual musical pitches, includes 4 built-in scale/song presets persisted in `localStorage`, and derives live notes, intervals, and chords.
  2. **Gesture Mode (9 Open Guitar Chords)**: Matches single-hand 5-finger extension patterns to 9 open guitar chord voicings (`C`, `G`, `D`, `A`, `E`, `Am`, `Em`, `Dm`, `F`) with optional **Capo Fret transposition (Frets 1–12)**.
  3. **Circular Note Dial**: Tracks the index fingertip (`landmark[8]`) around a 360° HUD divided into 12 chromatic sectors (`C4`–`B4`) with a center neutral zone.
- **Music Theory Chord Engine**: Identifies single notes, 12 two-note intervals, and 16 chord templates (`Major`, `Minor`, `Diminished`, `Augmented`, `Sus2`, `Sus4`, `Maj7`, `7`, `m7`, `m7♭5`, `dim7`, `6`, `m6`, `add9`, `9`, `Maj9`), plus extended/cluster fallbacks.
- **5 Playable Instruments**:
  - Acoustic Grand Piano (`piano`)
  - Acoustic Guitar (`guitar`)
  - Indian Classical Sitar (`sitar`) — accompanied by a Three.js 3D `.glb` sitar backdrop
  - Orchestral Violin (`violin`)
  - Cyber Lead Synth (`synth`)
- **Polyphonic Web Audio Engine**: Uses `DynamicsCompressorNode` limiting, nearest-neighbor pitch interpolation over FluidR3_GM soundfont samples, anti-click attack/release envelopes (5 ms attack / 350 ms release), and a multi-harmonic oscillator fallback.
- **Studio UX & Accessibility**: Viewport-contained (`100dvh`) studio layout with compact `< 900px` stacked mode, viewport-clamped keyboard-navigable dropdowns, dismissible 3-step first-run onboarding (`localStorage`), collapsible **Gesture Cheat Sheet**, About & Third-Party Credits modal, clear camera/model error & no-hand-detected hints, and an optional toggleable **Performance HUD** (live FPS & tracking-loop latency via `performance.now()`, off by default).
- **Reliability & Testing**: React `ErrorBoundary`, guarded MediaPipe/soundfont failure fallbacks, and Vitest unit tests (`chordEngine.ts`, `noteMapping.ts`, `fingerExtension.ts`) verified via GitHub Actions CI.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.2.11` (App Router), React `19.2.4`, TypeScript `^5` |
| Computer Vision | `@mediapipe/tasks-vision` `^0.10.35` (`HandLandmarker` WASM `0.10.35`, GPU delegate with CPU fallback) |
| Audio Engine | Browser Web Audio API (`AudioContext`, `AudioBufferSourceNode`, `DynamicsCompressorNode`, oscillator fallback) |
| 3D & Visualization | Three.js `^0.185.1` (`GLTFLoader`), HTML5 Canvas (hand skeleton & oscilloscope waveform) |
| Styling & UI | Tailwind CSS `^4`, Framer Motion `^12.42.2`, Lucide React `^1.26.0` |
| Testing & CI | Vitest `^3`, ESLint `^9`, GitHub Actions (`.github/workflows/ci.yml`) |

---

## How It Works

Every frame stays local in the browser—no webcam frames or audio streams leave your device:

1. **Webcam Capture (`useHandTracking`)**: Requests a webcam stream (`getUserMedia`, ideal `1280×720`) and steps through frames via `requestAnimationFrame` whenever `video.currentTime` advances.
2. **Landmark Inference (`handDetection.ts`)**: Runs MediaPipe `HandLandmarker` in `VIDEO` mode (GPU delegate, falling back to CPU if unsupported) to extract 21 3D landmarks per hand.
3. **Handedness & Finger Geometry (`fingerExtension.ts`)**:
   - `correctHandedness` disambiguates Left vs. Right hand spatially using wrist `x` coordinates, `mirrorVideo`, and `swapHandedness`.
   - `detectFingerExtensions` computes 3D joint angles (PIP/DIP for fingers; IP/MCP and palm-normalized tip spans for the thumb) rather than brittle 2D vertical thresholds.
   - `FingerStateDebouncer` holds active finger states across up to 3 noisy drop frames.
4. **Input Mode Processing (`inputModes/registry.ts`)**:
   - **Finger-to-Note Mapping**: Maps extended fingers to notes and stabilizes chord changes with `ChordHysteresisStabilizer`.
   - **Gesture Mode**: Stabilizes 5-finger boolean patterns over 3 consecutive frames (`TemporalGestureStabilizer`) and transposes voicings by the selected Capo fret.
   - **Circular Note Dial**: Maps the index fingertip's polar angle around `(0.5, 0.5)` into one of 12 chromatic sectors (`30°` each).
5. **Polyphonic Audio & Rendering (`audioSynth.ts`)**: Diffs active notes (`noteOn` / `noteOff`), plays pitch-shifted soundfont buffers (or multi-harmonic oscillators if samples are unavailable), and updates the macOS-style studio UI.

```mermaid
flowchart LR
    Cam["Webcam Stream (getUserMedia)"] --> MP["MediaPipe HandLandmarker (WASM)"]
    MP --> Hand["Handedness & 3D Finger Angles"]
    Hand --> Debounce["FingerStateDebouncer (3 frames)"]
    Debounce --> Mode{"Input Mode"}
    Mode -->|"finger-mapping"| Notes["Note Mapping + ChordHysteresisStabilizer"]
    Mode -->|"gesture-mode"| Gest["9 Guitar Chords + TemporalGestureStabilizer"]
    Mode -->|"circular-keyboard"| Dial["12-Sector Polar Angle Mapping"]
    Notes --> Audio["Web Audio Engine (FluidR3_GM / Oscillator Fallback)"]
    Gest --> Audio
    Dial --> Audio
    Notes --> UI["Canvas Skeleton, Waveform & Studio Inspector"]
    Gest --> UI
    Dial --> UI
```

---

## Requirements & Runtime Notes

- **Client-Side Execution**: All computer vision inference and audio synthesis execute locally in the browser; there is no backend server or database.
- **Hardware & Browser**: A desktop/laptop browser with WebAssembly, WebGL, Web Audio API, and webcam access (`navigator.mediaDevices.getUserMedia`).
- **Internet Connection Required at Runtime**: Although processing is local, the app fetches the following external assets on load:
  - MediaPipe Vision WASM runtime (`cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm`)
  - MediaPipe `hand_landmarker.task` model (`storage.googleapis.com`)
  - FluidR3_GM MP3 soundfonts (`gleitz.github.io/midi-js-soundfonts/FluidR3_GM/`) — falls back to synthesized multi-harmonic oscillators if offline/blocked
  - Google Fonts (`Inter`)

---

## Installation & Running Locally

### Prerequisites

- **Node.js** (tested with `v24.12.0`) and **npm** (tested with `v11.6.2`)
- A working **webcam**

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/Aniket-git10/gesture-tune.git
cd gesture-tune

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser and allow webcam access when prompted. Click anywhere on the page or toggle sound if browser autoplay policies suspend the `AudioContext`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server (`next dev`) |
| `npm run build` | Builds the production bundle and runs TypeScript checks (`next build`) |
| `npm run start` | Serves the production build (`next start`) |
| `npm run lint` | Runs ESLint across the project (`eslint`) |
| `npm test` | Runs Vitest unit tests (`vitest run`) |

---

## Usage & Supported Gestures

### 1. Finger-to-Note Mapping (Default)
Extend individual fingers on either hand to trigger their assigned notes. Built-in presets (`C Major Diatonic`, `Avicii — The Nights`, `Pop 4-Chords`, `Pentatonic Chill Vibe`) can be selected from the toolbar, or customized per finger inside **Settings → Note Mapping** (saved to `localStorage`).

### 2. Gesture Mode (9 Open Guitar Chords)
Form any of the following single-hand shapes (optionally transpose up to 12 semitones using the **Capo** dropdown):

| Gesture | Extended Fingers | Chord | Notes (No Capo) |
| --- | --- | --- | --- |
| Closed Fist | None | **C Major (`C`)** | `C3, G3, C4, E4, G4` |
| Index Finger | Index | **G Major (`G`)** | `G2, B2, D3, G3, B3, G4` |
| Peace Sign | Index + Middle | **D Major (`D`)** | `D3, A3, D4, F#4, A4` |
| Three Fingers | Index + Middle + Ring | **A Major (`A`)** | `A2, E3, A3, C#4, E4` |
| Four Fingers | Index + Middle + Ring + Pinky | **E Major (`E`)** | `E2, B2, E3, G#3, B3, E4` |
| Thumbs Up | Thumb | **A Minor (`Am`)** | `A2, E3, A3, C4, E4` |
| Thumb + Index | Thumb + Index | **E Minor (`Em`)** | `E2, B2, E3, G3, B3, E4` |
| Call Me | Thumb + Pinky | **D Minor (`Dm`)** | `D3, A3, D4, F4, A4` |
| Five Fingers Up | All 5 fingers | **F Major (`F`)** | `F3, C4, F4, A4, C5` |

### 3. Circular Note Dial
Point your index finger (`landmark[8]`) into any of the 12 outer 30° sectors around the dial (`C4` at 12 o'clock clockwise through `B4`). Moving your fingertip into the center hub stops note output.

---

## Measured Metrics

> Benchmark placeholders — toggle the optional **Perf HUD** in the footer or Settings to measure live FPS and tracking-loop latency on your hardware:

- **End-to-End Audio Latency**: `[ADD METRIC]`
- **Hand Tracking Throughput (FPS)**: `[ADD METRIC]`
- **Chord Gesture Recognition Accuracy**: `[ADD METRIC]`

---

## Project Structure

```text
gesture-tune/
├── .github/
│   └── workflows/
│       └── ci.yml                             # GitHub Actions CI (lint, test, build)
├── docs/
│   ├── README.md                              # Media capture guide
│   └── screenshots/                           # Screenshot placeholders
├── public/
│   ├── classical_musical_instrument_-_sitar.glb
│   └── images/
│       ├── sitar_bg.jpg
│       └── violin_bg.jpg
├── src/
│   ├── app/
│   │   ├── globals.css                        # Studio theme & control styles
│   │   ├── layout.tsx                         # SEO, favicon & Open Graph metadata
│   │   └── page.tsx                           # Main Chordture studio shell
│   ├── components/
│   │   ├── AboutModal.tsx                     # Author & third-party credits modal
│   │   ├── AudioControl.tsx                   # Mode, instrument, preset, capo & audio toolbar
│   │   ├── CameraFeed.tsx                     # Webcam video, skeleton canvas, Perf HUD & states
│   │   ├── CircularDialHUD.tsx                # Sidebar chromatic dial indicator
│   │   ├── CircularDialOverlay.tsx            # 12-sector on-canvas dial overlay
│   │   ├── ErrorBoundary.tsx                  # React error boundary fallback
│   │   ├── GestureCheatSheet.tsx              # Collapsible gesture & mode reference
│   │   ├── InputModeSelector.tsx              # Viewport-clamped portal dropdown
│   │   ├── MappingLegend.tsx                  # Finger slots / chord grid / dial guide
│   │   ├── NoteDisplay.tsx                    # Animated active note pills
│   │   ├── OnboardingOverlay.tsx              # 3-step first-run onboarding modal
│   │   ├── SettingsPanel.tsx                  # Note mapping, camera & audio settings modal
│   │   ├── Sitar3DModel.tsx                   # Three.js GLB sitar renderer
│   │   ├── SitarBackground.tsx                # Sitar backdrop wrapper
│   │   └── ViolinBackground.tsx               # Staff-line backdrop for violin
│   ├── hooks/
│   │   └── useHandTracking.ts                 # Camera lifecycle, tracking loop & audio sync
│   ├── lib/
│   │   ├── __tests__/
│   │   │   ├── chordEngine.test.ts            # Unit tests for chord recognition & hysteresis
│   │   │   ├── fingerExtension.test.ts        # Unit tests for 3D geometry & debouncer
│   │   │   └── noteMapping.test.ts            # Unit tests for note parsing & transposition
│   │   ├── audioSynth.ts                      # Web Audio soundfont + oscillator engine
│   │   ├── chordEngine.ts                     # 16 chord templates, intervals & hysteresis
│   │   ├── fingerExtension.ts                 # 3D joint-angle extension & handedness logic
│   │   ├── gestureStabilizer.ts               # Multi-frame temporal gesture stabilizer
│   │   ├── handDetection.ts                   # MediaPipe HandLandmarker singleton loader
│   │   ├── noteMapping.ts                     # Presets, note parsing, transposition & storage
│   │   ├── theme.ts                           # Instrument theme configuration
│   │   ├── inputModes/
│   │   │   ├── circularDialMode.ts            # 12-sector chromatic dial handler
│   │   │   ├── fingerMappingMode.ts           # Finger-to-note mode handler
│   │   │   ├── gestureMode.ts                 # 9 open guitar chord gesture handler
│   │   │   ├── registry.ts                    # Active & planned input mode registry
│   │   │   └── types.ts
│   │   └── instruments/
│   │       ├── registry.ts                    # 5 instrument definitions
│   │       └── types.ts
│   └── types/
│       └── index.ts                           # Shared TypeScript interfaces
├── LICENSE
├── next.config.ts
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## Demo & Screenshots

### Live App UI (Captured at 1440×900)

| Main Studio View (Idle) | First-Run Onboarding |
| --- | --- |
| ![Main Studio View (Idle)](docs/screenshots/main-studio-idle.png) | ![Onboarding Overlay](docs/screenshots/onboarding-overlay.png) |

| Gesture Cheat Sheet | Settings Modal |
| --- | --- |
| ![Gesture Cheat Sheet](docs/screenshots/gesture-cheat-sheet.png) | ![Settings Modal](docs/screenshots/settings-modal.png) |

| About & Third-Party Credits |
| --- |
| ![About and Credits Modal](docs/screenshots/about-credits-modal.png) |

### Live Hand-Tracking Captures (Webcam Required)

Place live webcam captures in [`docs/`](docs/README.md) using the filenames below:

- **Demo Recording**: `[ADD DEMO GIF: docs/demo.gif]`
- **Finger-to-Note Mapping (Active Hands)**: `[ADD SCREENSHOT: docs/screenshots/finger-mapping.png]`
- **Gesture Mode (9 Chords + Capo)**: `[ADD SCREENSHOT: docs/screenshots/gesture-mode.png]`
- **Circular Note Dial**: `[ADD SCREENSHOT: docs/screenshots/circular-dial.png]`

---

## Challenges & What I Learned

- **Scale- and Rotation-Invariant Finger Detection**: Simple 2D `tip.y < pip.y` checks fail whenever a hand tilts or rotates. Computing 3D PIP/DIP joint angles alongside palm-width-normalized tip-to-MCP ratios in `fingerExtension.ts` made extension detection resilient across hand orientations and camera distances.
- **Handedness & Mirroring Disambiguation**: Mirrored webcam feeds often invert MediaPipe's raw handedness predictions. Combining spatial wrist-`x` positioning with explicit `mirrorVideo` and `swapHandedness` controls prevented left/right note assignments from flipping unexpectedly.
- **Preventing Flicker & Audio Glitches**: Raw frame-by-frame landmark predictions jitter during hand transitions. Layering a 3-frame `FingerStateDebouncer`, `TemporalGestureStabilizer`, configurable `ChordHysteresisStabilizer` (`100–400 ms`), and 5 ms attack / 350 ms exponential release envelopes with a `DynamicsCompressorNode` eliminated clicks and false chord triggers.
- **Graceful Client-Side Fallbacks**: WebGL delegates or external soundfont fetches can fail depending on browser/network conditions, so implementing a MediaPipe GPU-to-CPU fallback and a multi-harmonic oscillator fallback ensured the instrument remains usable.

---

## Roadmap / Future Improvements

The following input modes are defined in [`src/lib/inputModes/registry.ts`](src/lib/inputModes/registry.ts) as **planned** (`isAvailable: false`) and are not yet implemented:

- **Virtual Piano (`virtual-piano`)**: Planned — air-piano key trigger lines positioned in a 3D webcam viewport.
- **Scale Mode (`scale-mode`)**: Planned — lock hand gestures to custom musical scales and modal intervals.
- **Custom Finger Mapping (`custom-mapping`)**: Planned — user-definable note patterns per individual finger combination.

Additional engineering improvements planned:
- Bundle MediaPipe WASM/model and soundfont assets locally for full offline support.
- Add Web MIDI output support to drive external DAWs and hardware synths.

---

## Third-Party Credits & Licenses

- **MediaPipe Tasks Vision** (`@mediapipe/tasks-vision`) — Hand landmark detection WASM & `hand_landmarker.task` model by Google, licensed under Apache-2.0.
- **FluidR3_GM Soundfonts** (`gleitz/midi-js-soundfonts`) — Instrument MP3 samples loaded at runtime for Piano, Acoustic Guitar, Sitar, Violin, and Lead Synth.
- **3D Sitar Model** (`public/classical_musical_instrument_-_sitar.glb`) — *"Classical musical Instrument - Sitar"* by **Amagi_Arts** ([Sketchfab profile](https://sketchfab.com/natsuboy304), [model link](https://sketchfab.com/3d-models/classical-musical-instrument-sitar-deef326cddd04784be5d704c4fc44533)), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).

---

## Author

**Developed by Aniket Atole**

- GitHub: [@Aniket-git10](https://github.com/Aniket-git10)
- LinkedIn: [LINKEDIN URL]

*Built as a college project at Symbiosis Institute of Technology, Pune.*

---

## License

This project is licensed under the [MIT License](LICENSE).
