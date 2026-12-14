# Gesture Tune (Chordture)

Real-time browser-based musical instrument and chord recognizer powered by webcam hand tracking, MediaPipe, and Web Audio API.

[![Try it live](https://img.shields.io/badge/Try_it_live-Vercel-000000?logo=vercel&logoColor=white)](https://gesture-tune-zeta.vercel.app/)
[![CI](https://github.com/Aniket-git10/gesture-tune/actions/workflows/ci.yml/badge.svg)](https://github.com/Aniket-git10/gesture-tune/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.2.11-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.4-61DAFB?logo=react&logoColor=black)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Tasks_Vision_0.10.35-0097A7)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

---

## Live Demo and Repository

- **Live Application:** [https://gesture-tune-zeta.vercel.app/](https://gesture-tune-zeta.vercel.app/)
- **GitHub Repository:** [https://github.com/Aniket-git10/gesture-tune](https://github.com/Aniket-git10/gesture-tune)

> **Quick Note for Reviewers:** Grant webcam permission when prompted (camera capture requires `HTTPS` or `localhost`), step through the 3-step onboarding modal, and test **Finger-to-Note Mapping** (default) or switch to **Gesture Mode** (a closed fist triggers **C Major**; a peace sign triggers **D Major**).

---

## Project Overview

**Gesture Tune** (branded **Chordture** in the application UI) is a client-side Next.js and TypeScript web application that turns a standard webcam into a playable polyphonic musical instrument and real-time chord analyzer.

Rather than streaming video to a Python or cloud backend, the entire computer vision, music theory, and audio synthesis pipeline runs directly inside the user's browser using WebAssembly (`@mediapipe/tasks-vision`), WebGL (Three.js), and the Web Audio API.

---

## Problem Statement and Motivation

Experimenting with chords, voicings, and instrument timbres typically requires physical instruments, MIDI controllers, or installing desktop DAW software. Browser-based computer vision alternatives often suffer from two issues:

1. **Fragile 2D Gesture Heuristics:** Naive `tip.y < pip.y` landmark checks break as soon as a user tilts, rotates, or moves their hand closer to or farther from the webcam.
2. **Audio Flicker and Latency:** Frame-level landmark jitter causes rapid note re-triggering, audible clicks, and unstable chord readouts.

Gesture Tune addresses both by combining 3D joint-angle and palm-normalized finger extension geometry, multi-stage temporal debouncing/hysteresis, and a compressed Web Audio polyphonic engine with sample playback and synthesized fallback.

---

## Main Features

- **Two-Hand Real-Time Tracking:** Detects up to 2 hands (21 3D landmarks per hand) via MediaPipe `HandLandmarker`, with optional skeleton and fingertip canvas overlays and a subtle audio oscilloscope wave.
- **Three Playable Input Modes:** Supports Finger-to-Note Mapping, 9-chord Gesture Mode (with Capo fret transposition 1–12), and a 12-sector Circular Note Dial.
- **Music Theory Chord Engine:** Identifies single notes, 12 two-note intervals, and 16 chord templates (`Major`, `Minor`, `Diminished`, `Augmented`, `Sus2`, `Sus4`, `Maj7`, `7`, `m7`, `m7♭5`, `dim7`, `6`, `m6`, `add9`, `9`, `Maj9`), with extended-subset and tone-cluster fallbacks.
- **Five Playable Instruments:** Acoustic Grand Piano, Acoustic Guitar, Indian Classical Sitar (with a Three.js 3D `.glb` backdrop), Orchestral Violin (with musical staff backdrop), and Cyber Lead Synth.
- **Polyphonic Web Audio Engine:** Fetches FluidR3_GM MP3 anchor samples (`E2`–`C6`), applies nearest-neighbor pitch shifting, routes voices through a `DynamicsCompressorNode`, uses a 5 ms linear attack and 350 ms exponential release envelope, and falls back to multi-harmonic oscillators if samples are unavailable.
- **Studio UX & Accessibility:** Viewport-contained (`100dvh`) desktop layout with a compact `< 900px` stacked layout, viewport-clamped portal dropdowns, keyboard navigation (`Escape`, Arrow keys, `:focus-visible` outlines), dismissible onboarding (`localStorage`), collapsible Gesture Cheat Sheet, About & Credits modal, tailored loading/error states, and a toggleable **Performance HUD** (off by default).
- **Testing & CI:** React `ErrorBoundary`, 22 Vitest unit tests covering core geometry and music logic, and GitHub Actions CI running lint, tests, and production builds.

---

## Three Input Modes Explained

### 1. Finger-to-Note Mapping (`finger-mapping` — Default)

Each of the 10 fingers across the Left and Right hands maps to an individual musical pitch. Extended fingers trigger notes simultaneously, and the chord recognition engine analyzes active pitch classes in real time.

- **Default Mapping:** Left hand `C4–G4` (thumb to pinky), Right hand `A4–E5` (thumb to pinky).
- **Built-in Presets:** `C Major Diatonic (Default)`, `Avicii — The Nights`, `Pop 4-Chords (I - V - vi - IV)`, and `Pentatonic Chill Vibe`.
- **Customization:** Individual finger pitches can be customized in **Settings → Note Mapping** and persisted in `localStorage` (`chordture_note_mapping_v1`).
- **Stabilization:** `ChordHysteresisStabilizer` holds chord transitions for a configurable hold window (`100–400 ms`, default `180 ms`).

### 2. Gesture Mode (`gesture-mode`)

Matches single-hand 5-finger boolean extension patterns against 9 open guitar chord shapes, stabilized over 3 consecutive frames by `TemporalGestureStabilizer`, with optional **Capo Fret transposition (Frets 1–12)**.

| Gesture | Extended Fingers | Chord | Voicing (No Capo) |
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

### 3. Circular Note Dial (`circular-keyboard`)

Tracks the primary hand's index fingertip (`landmark[8]`) relative to the center of the camera frame `(0.5, 0.5)`:

- Computes polar angle (`atan2`) clockwise from 12 o'clock and maps it into **12 chromatic sectors** (`C4` through `B4`, `30°` per sector).
- Includes a **center neutral dead-zone** (`distance < 0.05`) where no note is sounded.
- Synchronizes fingertip position on both the on-canvas `CircularDialOverlay` and sidebar `CircularDialHUD`.

> **Planned Modes in Registry:** `virtual-piano`, `scale-mode`, and `custom-mapping` are defined in [`src/lib/inputModes/registry.ts`](src/lib/inputModes/registry.ts) with `isAvailable: false` (`PLANNED`) and are not yet implemented.

---

## Supported Musical Instruments

Defined in [`src/lib/instruments/registry.ts`](src/lib/instruments/registry.ts):

| Instrument | ID | Category | Soundfont (`FluidR3_GM`) | Supported MIDI Range | Visual Layer |
| --- | --- | --- | --- | --- | --- |
| Acoustic Grand Piano | `piano` | Keyboard | `acoustic_grand_piano-mp3` | `40–88` | Neutral studio canvas |
| Acoustic Guitar | `guitar` | Plucked Strings | `acoustic_guitar_steel-mp3` | `40–84` | Neutral studio canvas |
| Indian Classical Sitar | `sitar` | World Strings | `sitar-mp3` | `40–84` | Three.js 3D `.glb` sitar backdrop |
| Orchestral Violin | `violin` | Bowed Strings | `violin-mp3` | `55–90` | Musical staff backdrop |
| Cyber Lead Synth | `synth` | Electronic | `lead_1_square-mp3` | `40–88` | Neutral studio canvas |

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework & Language | Next.js `16.2.11` (App Router), React `19.2.4`, TypeScript `^5` |
| Hand Tracking | `@mediapipe/tasks-vision` `^0.10.35` (`HandLandmarker`, pinned WASM `0.10.35`, GPU delegate with CPU fallback) |
| Audio Synthesis | Web Audio API (`AudioContext`, `AudioBufferSourceNode`, `DynamicsCompressorNode`, multi-harmonic oscillator fallback) |
| 3D & Canvas Rendering | Three.js `^0.185.1` (`GLTFLoader`), HTML5 2D Canvas (skeleton overlay & waveform oscilloscope) |
| Styling & Animation | Tailwind CSS `^4` (`@tailwindcss/postcss`), `clsx`, `tailwind-merge`, Framer Motion `^12.42.2`, Lucide React `^1.26.0` |
| Testing & Tooling | Vitest `^3.2.7`, ESLint `^9` (`eslint-config-next`), GitHub Actions CI |

---

## System Architecture

```mermaid
flowchart LR
    Cam["Webcam Stream (getUserMedia)"] --> MP["MediaPipe HandLandmarker (WASM 0.10.35)"]
    MP --> Geom["correctHandedness + 3D Finger Geometry"]
    Geom --> Debounce["FingerStateDebouncer (3 frames)"]
    Debounce --> Router{"Input Mode Handler"}
    Router -->|"finger-mapping"| Notes["Note Mapping + ChordHysteresisStabilizer"]
    Router -->|"gesture-mode"| Chords["9 Guitar Chords + TemporalGestureStabilizer"]
    Router -->|"circular-keyboard"| Dial["12-Sector Polar Angle Mapping"]
    Notes --> Audio["MultiInstrumentAudioEngine (FluidR3_GM / Oscillator Fallback)"]
    Chords --> Audio
    Dial --> Audio
    Notes --> UI["Studio UI, Skeleton Canvas & Three.js Sitar"]
    Chords --> UI
    Dial --> UI
```

---

## How the Application Works

1. **Initialization & Fallbacks (`src/lib/handDetection.ts`, `src/hooks/useHandTracking.ts`):**
   - Loads MediaPipe Vision WASM from jsDelivr (pinned to `0.10.35`) and `hand_landmarker.task` from Google Cloud Storage, configuring `HandLandmarker` in `VIDEO` mode (`numHands: 2`, confidence thresholds `0.5`) with a GPU-to-CPU delegate fallback.
   - Requests webcam access via `navigator.mediaDevices.getUserMedia` (ideal `1280×720`) and reports distinct states for model loading, permission denial, missing camera, and network failures.
2. **3D Finger Extension & Handedness (`src/lib/fingerExtension.ts`):**
   - `correctHandedness` determines Left vs. Right hand spatially from wrist `x` (`landmarks[0].x`), respecting `mirrorVideo` and `swapHandedness`.
   - `detectFingerExtensions` computes 3D joint angles (`PIP` and `DIP` for fingers; `IP`/`MCP` and palm-normalized tip spans for the thumb) so detection remains stable across hand tilt and distance changes.
   - `FingerStateDebouncer` holds active finger states across up to 3 transient frame drops.
3. **Input Mode Routing & Chord Analysis (`src/lib/inputModes/`, `src/lib/chordEngine.ts`):**
   - Deduplication refs in `useHandTracking` prevent redundant React re-renders when hand presence, active notes, and chord labels have not changed.
   - `recognizeChord` classifies active pitch classes into single notes, two-note intervals, exact 16-template chords (across inversions), extended subsets, or tone clusters.
4. **Polyphonic Web Audio Playback (`src/lib/audioSynth.ts`):**
   - Fetches 31 anchor MP3 samples (`E2`–`C6`) from FluidR3_GM per instrument, computes playback rate `2^((targetMidi - closestMidi) / 12)` for nearest-neighbor pitch shifting, and routes voices through a `DynamicsCompressorNode`.
   - If samples are still loading or unreachable, `noteOnPhysicalModeling` synthesizes multi-harmonic triangle/sine tones so audio remains responsive.
5. **Built-in Performance HUD:**
   - Rather than hardcoding unverified benchmark claims, the app includes an optional **Performance HUD** (disabled by default; toggleable via **Perf HUD** in the footer or **Settings → Camera**) that measures live tracking-loop FPS and per-frame processing latency in milliseconds using `performance.now()` over 500 ms sampling windows.

---

## Screenshots and Demo Recording

### Live Webcam Hand-Tracking Captures (`docs/screenshots/`)

| Main Studio (Live Camera) | Finger-to-Note Mapping (`Cadd9`) |
| --- | --- |
| ![Main Studio Live Camera](docs/screenshots/main-studio.png) | ![Finger-to-Note Mapping](docs/screenshots/finger-mapping.png) |

| Gesture Mode (`D Major`) | Circular Note Dial (`B4`) |
| --- | --- |
| ![Gesture Mode D Major](docs/screenshots/gesture-mode.png) | ![Circular Note Dial](docs/screenshots/circular-dial.png) |

### Studio Interface & Modals (`1440×900`)

| Main Studio View (Idle) | First-Run Onboarding |
| --- | --- |
| ![Main Studio View (Idle)](docs/screenshots/main-studio-idle.png) | ![Onboarding Overlay](docs/screenshots/onboarding-overlay.png) |

| Gesture Cheat Sheet | Settings Modal |
| --- | --- |
| ![Gesture Cheat Sheet](docs/screenshots/gesture-cheat-sheet.png) | ![Settings Modal](docs/screenshots/settings-modal.png) |

| About & Third-Party Credits |
| --- |
| ![About and Credits Modal](docs/screenshots/about-credits-modal.png) |

### Additional Media Assets (`docs/screenshots/` & `docs/demo.gif`)

- **Instrument Selector / 3D Sitar Backdrop:** Add `docs/screenshots/instruments.png` once captured to showcase the multi-instrument switcher / Three.js sitar view.
- **Demo Recording (`docs/demo.gif`):** Place a recorded live demonstration at `docs/demo.gif`. If you record an `.mp4` screen capture first, you can convert it into an optimized GIF with `ffmpeg` using a two-pass palette:

```bash
# 1. Generate an optimal 256-color palette (12 fps, 960px wide)
ffmpeg -i demo.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,palettegen" palette.png

# 2. Render the optimized GIF using the generated palette
ffmpeg -i demo.mp4 -i palette.png -lavfi "fps=12,scale=960:-1:flags=lanczos[x];[x][1:v]paletteuse" docs/demo.gif
```

---

## Project Folder Structure

```text
gesture-tune/
├── .github/
│   └── workflows/
│       └── ci.yml                             # GitHub Actions CI (lint, test, build)
├── docs/
│   ├── README.md                              # Screenshot & demo GIF instructions
│   └── screenshots/                           # Application UI screenshots
├── public/
│   ├── classical_musical_instrument_-_sitar.glb
│   └── images/
│       ├── sitar_bg.jpg
│       └── violin_bg.jpg
├── src/
│   ├── app/
│   │   ├── favicon.ico
│   │   ├── globals.css                        # Studio theme, focus rings & control styles
│   │   ├── layout.tsx                         # App metadata, Open Graph & font links
│   │   └── page.tsx                           # Main Chordture studio shell & layout
│   ├── components/
│   │   ├── AboutModal.tsx                     # Author & third-party asset attributions
│   │   ├── AudioControl.tsx                   # Mode, instrument, preset, capo & audio bar
│   │   ├── BackgroundEffect.tsx               # Legacy placeholder component (unused)
│   │   ├── CameraFeed.tsx                     # Video feed, skeleton canvas, Perf HUD & states
│   │   ├── ChordDisplay.tsx                   # Legacy chord card component (unused)
│   │   ├── CircularDialHUD.tsx                # Sidebar chromatic dial indicator
│   │   ├── CircularDialOverlay.tsx            # 12-sector on-canvas dial overlay
│   │   ├── ErrorBoundary.tsx                  # React error boundary with reset/reload
│   │   ├── GestureCheatSheet.tsx              # Collapsible chord & mode reference panel
│   │   ├── InputModeSelector.tsx              # Viewport-clamped accessible mode menu
│   │   ├── MappingLegend.tsx                  # Finger slots / chord grid / dial guide
│   │   ├── NoteDisplay.tsx                    # Animated active note pills
│   │   ├── OnboardingOverlay.tsx              # 3-step dismissible onboarding modal
│   │   ├── SettingsPanel.tsx                  # Note mapping, camera & audio settings modal
│   │   ├── Sitar3DCanvas.tsx                  # Legacy 2D sitar canvas (unused)
│   │   ├── Sitar3DModel.tsx                   # Three.js GLTF sitar renderer
│   │   ├── SitarBackground.tsx                # Sitar backdrop wrapper
│   │   ├── SoundWaveVisualizer.tsx            # Animated bar visualizer
│   │   └── ViolinBackground.tsx               # Musical staff backdrop for violin
│   ├── hooks/
│   │   └── useHandTracking.ts                 # Camera lifecycle, tracking loop & audio sync
│   ├── lib/
│   │   ├── __tests__/
│   │   │   ├── chordEngine.test.ts            # Chord recognition & hysteresis tests
│   │   │   ├── fingerExtension.test.ts        # 3D geometry, debouncer & handedness tests
│   │   │   └── noteMapping.test.ts            # Note parsing & transposition tests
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
├── .gitignore
├── eslint.config.mjs
├── LICENSE
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

---

## Installation and Local Setup

### Prerequisites

- **Node.js** (CI runs Node `22`; tested locally on Node `24.12.0`) and **npm**
- A working **webcam**
- **Internet connection** on first load to fetch MediaPipe WASM/model and soundfont assets

### Local Steps

```bash
# 1. Clone the repository
git clone https://github.com/Aniket-git10/gesture-tune.git
cd gesture-tune

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser and allow camera permissions when prompted. No `.env` variables or API keys are required to run the application locally.

---

## Available npm Commands

| Command | Script | Description |
| --- | --- | --- |
| `npm run dev` | `next dev` | Starts the local Next.js development server |
| `npm run build` | `next build` | Runs TypeScript checks and builds the production bundle |
| `npm run start` | `next start` | Serves the compiled production build |
| `npm run lint` | `eslint` | Runs ESLint across the codebase |
| `npm test` | `vitest run` | Executes the Vitest unit test suite |

---

## Testing and GitHub Actions CI

### Unit Tests (`Vitest`)

Automated tests live under `src/lib/__tests__/` (`vitest.config.ts`, `node` environment):

- [`chordEngine.test.ts`](src/lib/__tests__/chordEngine.test.ts): Empty/single-note states, two-note intervals, root/inverted triads, 7th/suspended chords, subset/cluster fallbacks, and `ChordHysteresisStabilizer` timing.
- [`noteMapping.test.ts`](src/lib/__tests__/noteMapping.test.ts): `parseNote`, enharmonic/octave edge cases, `transposeNote` across octave wraps, `getActiveNotesFromGestures`, and preset validation.
- [`fingerExtension.test.ts`](src/lib/__tests__/fingerExtension.test.ts): Incomplete landmark guards, open-hand vs. closed-fist vs. peace-sign geometry, `FingerStateDebouncer` 3-frame hold/reset behavior, and `correctHandedness`.

### Continuous Integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every `push` and `pull_request` targeting `main` (`ubuntu-latest`, Node `22`):

1. `npm ci`
2. `npm run lint`
3. `npm test`
4. `npm run build`

---

## Browser Requirements and Troubleshooting

- **Supported Environment:** Modern desktop browser (Chrome, Edge, Safari, or Firefox) with WebAssembly, WebGL, Web Audio API, and `navigator.mediaDevices.getUserMedia`.
- **HTTPS / Localhost Required:** Browsers block webcam access on insecure `http://` origins—use `https://gesture-tune-zeta.vercel.app/` or `http://localhost:3000`.
- **Camera Permission Denied:** Click the camera/lock icon in the browser address bar, set **Camera** to **Allow**, and click **Retry Connection**.
- **No Camera Found:** Verify a webcam is connected and not exclusively locked by another video application, then choose the device in **Settings → Camera**.
- **Model Load Failure:** MediaPipe WASM (`cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm`) and `hand_landmarker.task` (`storage.googleapis.com`) require internet access; check network/firewall rules and click **Retry Connection**.
- **No Audio Output:** Browser autoplay policies suspend `AudioContext` until a user interaction—click anywhere on the page or toggle the **Mute/Unmute** button in the toolbar.

---

## Privacy and Client-Side Processing

- **Zero Server Uploads:** Webcam frames are processed entirely in browser memory by MediaPipe WASM; no video, hand landmarks, or audio streams are transmitted to any server.
- **Local Storage Only:** Only custom finger-to-note mappings (`chordture_note_mapping_v1`) and onboarding dismissal state (`chordture_onboarding_dismissed_v1`) are stored locally in the browser's `localStorage`.

---

## Known Limitations

- **Runtime Network Dependency:** MediaPipe WASM, the `hand_landmarker.task` model, FluidR3_GM soundfont MP3s, and Google Fonts (`Inter`) are fetched from external CDNs at runtime (though audio degrades gracefully to local oscillator synthesis if soundfont requests fail).
- **Planned Input Modes:** `virtual-piano`, `scale-mode`, and `custom-mapping` appear as locked `PLANNED` items in `InputModeSelector` and are not yet implemented.
- **Tracking Sensitivity:** Extreme hand occlusion, low lighting, or fast motion blur can temporarily drop landmarks.
- **Unused Legacy Components:** `src/components/ChordDisplay.tsx`, `src/components/Sitar3DCanvas.tsx`, and `src/components/BackgroundEffect.tsx` remain in the repository unreferenced by `src/app/page.tsx`.

---

## Future Improvements

- Implement the three planned input modes in `src/lib/inputModes/registry.ts` (`virtual-piano`, `scale-mode`, and `custom-mapping`).
- Self-host MediaPipe WASM/model files and core soundfont samples in `public/` for full offline execution.
- Add Web MIDI API output so detected notes and chords can drive external DAWs and synthesizers.
- Add end-to-end Playwright browser tests with mocked `MediaStream` input.

---

## Challenges Faced and Technical Learnings

- **3D Geometry Over 2D Coordinate Checks:** Replacing simple 2D vertical fingertip comparisons with 3D `PIP`/`DIP` joint angles and palm-width-normalized ratios in `fingerExtension.ts` prevented false collapses when rotating or tilting hands.
- **Mirrored Webcam Handedness:** MediaPipe's raw handedness classification flips depending on whether the video element is mirrored; spatial wrist-`x` disambiguation combined with `mirrorVideo` and `swapHandedness` flags resolved left/right assignment mismatches.
- **Eliminating Audio Glitches and Idle Re-Renders:** Layering a 3-frame `FingerStateDebouncer`, `TemporalGestureStabilizer`, configurable `ChordHysteresisStabilizer`, and a 5 ms / 350 ms gain envelope behind a `DynamicsCompressorNode` eliminated clicks and chord chatter. Adding state-fingerprint guards in `useHandTracking` and conditional canvas resizing in `CameraFeed` stopped unnecessary React re-renders and 2D buffer reallocations on idle frames.
- **Cross-Platform Lockfile Hygiene:** Regenerating `package-lock.json` cleanly resolved missing optional `@emnapi/*` entries so `npm ci` passes consistently on both macOS and Ubuntu GitHub Actions runners.

---

## Third-Party Credits and Licensing

- **Project License:** Licensed under the [MIT License](LICENSE).
- **MediaPipe Tasks Vision (`@mediapipe/tasks-vision`):** Hand landmark detection WASM runtime and `hand_landmarker.task` model by Google (Apache-2.0).
- **FluidR3_GM Soundfonts (`gleitz/midi-js-soundfonts`):** MP3 instrument samples loaded at runtime for Piano, Guitar, Sitar, Violin, and Synth.
- **3D Sitar Model (`public/classical_musical_instrument_-_sitar.glb`):** *"Classical musical Instrument - Sitar"* by **Amagi_Arts** ([Sketchfab profile](https://sketchfab.com/natsuboy304), [model page](https://sketchfab.com/3d-models/classical-musical-instrument-sitar-deef326cddd04784be5d704c4fc44533)), licensed under [CC-BY-4.0](http://creativecommons.org/licenses/by/4.0/).
- **Three.js:** 3D WebGL scene and `GLTFLoader` rendering (MIT License).

---

## Author Information

**Aniket Atole**

- GitHub: [https://github.com/Aniket-git10](https://github.com/Aniket-git10)
- LinkedIn: [https://www.linkedin.com/in/aniket-atole-b60533322](https://www.linkedin.com/in/aniket-atole-b60533322)
- Institution: Built as a college project at Symbiosis Institute of Technology, Pune.
