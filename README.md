# BreezeBox

A bright, tactile **console-channel-inspired** interactive game and quiz hub built with React, TypeScript, Tailwind CSS, Web Audio synthesis, and Firebase cloud sync.

Inspired by mid-2000s glossy living-room menus, BreezeBox organizes six quick-play games, a trophy case, and a global leaderboard into a clean 4×2 porcelain channel grid over a sculpted bottom wave dock.

## Channels Included

| Channel | Type | Highlights |
| :--- | :--- | :--- |
| **Trivia Splash** | Quiz | 60 curated questions across Science, Geography, History & Tech, Arts & Media, and Nature. Relaxed or 15s Timed mode, streaks, explanations, and keyboard `1–4` shortcuts. |
| **Memory Pairs** | Card Matching | Flip glossy porcelain tiles across `4×3`, `4×4`, or `6×4` boards with vector emblems, streak multipliers, and move/time scoring. |
| **Speed Math** | Mental Sprint | 60-second arithmetic blitz (Add & Subtract, Mixed Ops, Expert Blitz) with a clickable glass keypad, full keyboard typing, and streak multipliers. |
| **Word Scramble** | Puzzle | 48 themed word puzzles (Animals, Space, Travel, Kitchen) with ceramic letter tiles, shuffle, two-tier hints, and direct typing. |
| **Reflex Pulse** | Reaction Test | Precision millisecond reaction timer with false-start protection, Spacebar or tap input, and 3-round or 5-round averages. |
| **Color Echo** | Sequence Memory | Four melodic pentatonic chime pads with Classic and Zen Retry modes, keyboard `1–4` support, and ascending pace. |
| **Trophy Case** | Progress | XP level bar, 12 unlockable badges, per-game personal bests, and recent match history. |
| **Global Board** | Leaderboard | Per-game rankings synced across accounts (public nickname, avatar emblem, and best score only). |

## Key Features

- **Glossy Console Menu UI**: Porcelain-white rounded channel tiles with specular glass highlights, sky-cyan hover halos, and a sculpted bottom wave dock with a live clickable 12h/24h digital clock.
- **Built-In Web Audio Chimes**: Synthesized hover ticks, channel-open whooshes, pentatonic chime pads, correct/error cues, and victory chords with a persistent mute toggle—no external audio files required.
- **Play-First Guest Mode + Cloud Sync**: Play every game immediately as a guest with `localStorage` persistence, or sign in with Google to merge guest scores, sync trophies and preferences across devices, and post to the Global Board.
- **Privacy-First Firestore Rules**: Separates private profile data (`users/{userId}`) and run history (`users/{userId}/runs/{runId}`) from public non-PII leaderboard entries (`leaderboards/{userId}_{gameId}`). No email addresses or OAuth metadata are written to Firestore.
- **Responsive & Accessible**: Adapts cleanly from desktop 4×2 grids down to mobile 2-column layouts with generous touch targets, `tabular-nums` counters, keyboard controls, and `prefers-reduced-motion` support.

## Standalone Web Preview (No Build Required)

A tiny, self-contained HTML showcase lives in two convenient spots so anyone can see how BreezeBox looks and try mini-previews without installing Node or configuring Firebase:

- **[`public/demo.html`](./public/demo.html)** — Served at `/demo.html` when running the app locally or after building into `dist/demo.html`.
- **[`docs/index.html`](./docs/index.html)** — Ready for one-click **GitHub Pages** hosting (go to **Settings → Pages**, pick your branch, and select the `/docs` folder).

You can also double-click either HTML file locally in any modern browser. It includes the full glossy 4×2 channel grid, live clock, Web Audio chime toggle, and playable mini-versions of **Trivia Splash**, **Reflex Pulse**, and **Color Echo**.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons
- **Audio**: Native Web Audio API synthesizer
- **Backend / Sync**: Firebase Auth (Google Sign-In) & Cloud Firestore
- **Security Auditing**: `@firebase/eslint-plugin-security-rules`

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase

The app expects a `firebase-applet-config.json` file at the project root with your Firebase web app config:

```json
{
  "projectId": "YOUR_PROJECT_ID",
  "appId": "YOUR_APP_ID",
  "apiKey": "YOUR_API_KEY",
  "authDomain": "YOUR_PROJECT_ID.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "YOUR_PROJECT_ID.firebasestorage.app",
  "messagingSenderId": "YOUR_SENDER_ID",
  "measurementId": "",
  "oAuthClientId": "",
  "recaptchaSiteKey": ""
}
```

Enable **Google Sign-In** in Firebase Authentication and deploy `firestore.rules` to your Firestore database. Note: if you are using the default Firestore database instead of a named database, make sure `firestoreDatabaseId` matches your database ID.

### 3. Run locally

```bash
npm run dev
```

Open `http://localhost:3000` (or `http://localhost:3000/demo.html` for the lightweight preview).

### 4. Verify & Build

```bash
# Type-check
npm run lint

# Audit Firestore security rules
npx eslint firestore.rules

# Production build
npm run build

# Preview production bundle
npm run preview
```

## Project Structure

```text
├── docs/index.html              # GitHub Pages standalone preview
├── public/demo.html             # Same standalone preview served at /demo.html
├── firebase-blueprint.json      # Firestore schema blueprint
├── firestore.rules              # Hardened Firestore security rules
├── security_spec.md             # Security invariants & test cases
└── src/
    ├── components/
    │   ├── channels/            # Trophy Case & Global Board
    │   └── games/               # All 6 playable game channels
    ├── config/validation.ts     # Shared bounds & sanitizers
    ├── data/                    # Channel metadata, trivia & word banks
    ├── lib/                     # Web Audio synth & guest storage helpers
    ├── App.tsx                  # Menu shell, auth & Firestore sync
    └── index.css                # Tailwind v4 theme & glossy porcelain styles
```

## Security Note

Please review `firestore.rules` and tailor limits or authentication checks before deploying a fork broadly in production.

## License

Apache-2.0
