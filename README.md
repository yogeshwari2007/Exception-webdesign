# THE NEXT SIGNAL — TS//27

> **The future doesn't announce itself. We build it.**

An editorial, scroll-driven technology summit website built for **THE NEXT SIGNAL (TS//27)** — a fictional two-day technology conference set at the **Bangalore International Exhibition Centre (BIEC), Bengaluru, India** on **14–15 November 2027**.

**Live Demo:** [the-next-signal.vercel.app](https://the-next-signal.vercel.app)  
**Repository:** [github.com/yogeshwari2007/Exception-webdesign](https://github.com/yogeshwari2007/Exception-webdesign)

---

## Features

- **Scroll-Controlled Hero Sequence (`HeroSequence`)** — Sticky DPR-capped HTML5 `<canvas>` scrubbing through **96 sequential `1920×1080` frames** (`public/sequence/ezgif-frame-001.jpg`–`096.jpg`) with progressive keyframe-first preloading, `requestAnimationFrame` coalescing, reverse scrubbing, nearest-frame fallback, and scroll-linked narrative beats.
- **The Human Mind About Exhibition (`AboutSection`)** — Seamless obsidian transition from the hero into a second sticky `<canvas>` scrubbing **94 sequential `1920×1080` frames** (`public/about-sequence/ezgif-frame-001.jpg`–`094.jpg`) across five choreographed stages (*The Human Mind*, *Beyond the Surface*, *The Inner Architecture* — `BUILD` / `QUESTION` / `REIMAGINE`, *The Core*, and *The Complete Reveal*), clickable stage rail, and marquee exit ribbon.
- **Interactive Speaker Flip Cards (`SpeakerSection`, `SpeakerFlipCard`)** — Four 3D editorial profile cards using the four uploaded speaker portraits with consistent taller responsive heights, shared single-open state (`activeSpeakerId`), keyboard navigation (`Enter` / `Space` / `Escape`), and scroll-isolated internal scrolling (`overscroll-behavior: contain`) on the back face when content overflows.
- **Personalise Your Signal (`PersonaliseSignalSection`)** — Interactive field selector (`SIGNAL_01`–`SIGNAL_04`) with a brief calibration sweep revealing one of four identities (*The Visionary*, *The Creator*, *The Architect*, *The Experience Designer*), a unique animated SVG waveform, `localStorage` persistence, and direct links to the matching speaker's sessions inside the live agenda (auto-switching day, expanding the accordion, scrolling into view, and highlighting the row).
- **Two-Day Interactive Agenda & `My Signal` Planner (`AgendaSection`, `MySignalPlanner`)** — Accessible Day 01 / Day 02 tab switcher with smooth expanding accordions and a `localStorage`-persisted personal itinerary drawer grouped chronologically by day, complete with toast notifications and duplicate prevention.
- **Live Event Countdown (`EventCountdown`)** — Real-time mission-control countdown to `2027-11-14T09:00:00+05:30` (`Asia/Kolkata`, zero DST ambiguity) with a live IST clock, SSR-safe fixed-width placeholders, and upcoming / live / ended state handling.
- **Passes & Demo Registration (`TicketSection`, `RegistrationModal`)** — Animated **Standard Pass (`₹2,499`)** ↔ **VIP Pass (`₹6,999`)** toggle, credential card, side-by-side access matrix, and validated frontend demo registration modal preserving the selected tier.
- **The Signal Circle (`NetworkingSection`)** — Interactive concentric SVG orbital diagram letting visitors tune into four interest lounges (*AI & Intelligent Systems*, *Product & Engineering*, *Design & Creative Technology*, *Startups & Entrepreneurship*).
- **Signal Terminal (`SignalTerminal`)** — Floating command-driven summit guide supporting `help`, `about`, `speakers`, `agenda`, `tickets`, `venue`, `networking`, `register`, `my-signal`, `clear`, quick-command chips, arrow-key history, and local natural-language keyword matching.
- **Signal Transmission (`SignalProgress`)** — Razor-thin top scroll progress rail with glowing signal tip and a desktop bottom-left chapter readout.
- **Precision Custom Cursor (`CustomCursor`)** — Fine-pointer desktop cursor (`#F15A24` dot + smoothed trailing ring) with distinct states for buttons, links, and speaker cards, automatically yielding to native cursors on touch devices, reduced-motion preferences, form inputs, and the Signal Terminal.
- **Ambient Background Audio (`AmbientAudioContext`, `AmbientAudioControl`)** — Singleton persistent audio controller in the header, muted by default (never autoplays), featuring animated waveform bars, smooth fade-in/fade-out, volume slider, `localStorage` volume persistence, and graceful handling when no audio file is supplied.

---

## Visual Identity

| Token | Value | Usage |
|---|---|---|
| Obsidian | `#0B0B0C` | Primary dark canvas |
| Deep Charcoal | `#151516` | Elevated surfaces & contrast bands |
| Warm Ivory | `#F2EFE8` | Editorial light sections & primary dark-mode ink |
| Signal Orange | `#F15A24` | Deliberate primary accent & live indicators |
| Amber | `#E8A044` | Secondary warm highlight |
| Muted Grey | `#898989` | Metadata & secondary labels |

**Typography** (loaded via `next/font/google`): `Space Grotesk` (display headings), `DM Sans` (body), and `IBM Plex Mono` (technical metadata, timestamps, and terminal output).

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, static prerender)
- **UI:** React `19.3.1`, TypeScript `7.1.2`
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/postcss`)
- **Animation:** Framer Motion `15.0.3` + CSS 3D transforms & scroll-synced HTML5 Canvas
- **Icons:** Lucide React `1.94.0`

---

## Project Structure

```text
├── animations/                 # Original 96 hero sequence frames (preserved untouched)
├── about_animations/           # Original 94 Human Mind frames (preserved untouched)
├── speakers/                   # Original 4 speaker portraits (preserved untouched)
├── public/
│   ├── sequence/               # Copied hero frames served at /sequence/
│   ├── about-sequence/         # Copied About frames served at /about-sequence/
│   ├── speakers/               # Copied portraits served at /speakers/
│   └── audio/README.md         # Placement guide for optional ambient soundtrack
└── src/
    ├── app/
    │   ├── globals.css         # Design tokens, flip-card, marquee, cursor & audio styles
    │   ├── layout.tsx          # Fonts, metadata, providers & CustomCursor mount
    │   └── page.tsx            # Section composition & global overlays
    ├── data/
    │   ├── summit.ts           # Event metadata, nav links, chapters & frame helpers
    │   ├── speakers.ts         # Centralized speaker profiles & portrait mapping
    │   ├── agenda.ts           # Day 01 & Day 02 schedule data
    │   ├── personalise.ts      # Signal identities, waveforms & session references
    │   ├── tickets.ts          # Standard & VIP pass tiers (INR)
    │   ├── networking.ts       # Signal Circle lounge data
    │   ├── terminal.ts         # Command registry & local Q&A matcher
    │   └── audio.ts            # Ambient audio path & fade configuration
    └── components/
        ├── Navbar.tsx
        ├── SignalProgress.tsx
        ├── HeroSequence.tsx
        ├── AboutSection.tsx
        ├── SpeakerSection.tsx
        ├── SpeakerFlipCard.tsx
        ├── PersonaliseSignalSection.tsx
        ├── AgendaSection.tsx
        ├── AgendaAccordionItem.tsx
        ├── MySignalPlanner.tsx
        ├── EventCountdown.tsx
        ├── TicketSection.tsx
        ├── RegistrationModal.tsx
        ├── NetworkingSection.tsx
        ├── SignalTerminal.tsx
        ├── CustomCursor.tsx
        ├── AmbientAudioContext.tsx
        ├── AmbientAudioControl.tsx
        ├── SummitContext.tsx
        └── Footer.tsx
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build locally |
| `npx tsc --noEmit` | Run strict TypeScript type checking |

---

## Optional: Ambient Soundtrack Setup

No audio file is bundled in this repository. To enable ambient background playback, place an original or properly licensed instrumental ambient electronic track at:

```text
public/audio/ts27-ambient.mp3
```

See [public/audio/README.md](public/audio/README.md) for recommended audio settings, or change `src` in `src/data/audio.ts`. The control uses `preload="none"` and remains muted by default until explicitly enabled by a visitor.

---

## Notes

- **Frontend-only demo:** Registration, social links, saved `My Signal` sessions, personal signal selection, volume preference, and the Signal Terminal run entirely in the browser with no backend, database, authentication, or real payment processing.
- **Speaker image mapping:** Update `imageSrc` entries in `src/data/speakers.ts` to reassign which portrait maps to each speaker.
- **Motion accessibility:** Animations, blur reveals, marquee scrolling, waveform motion, and the custom cursor respect `prefers-reduced-motion`.

---

© 2027 THE NEXT SIGNAL (`TS//27`).
