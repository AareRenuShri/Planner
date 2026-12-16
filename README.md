# Project You — Ultimate Life Planner

A glassmorphic, animated personal life planner combining daily routines, habit tracking, sleep & hydration dials, natural-language calendar scheduling, an 8-pillar Life Wheel, monthly ₹ finance logs, journaling, and live macOS desktop JSON sync.

---

## Highlights & Features

- **Animated Vortex & Circular Navigation Wheel**
  - Opens with an HTML5 Canvas swirling particle vortex → glowing orb → interactive 7-slice **Circular Navigation Wheel** (`Vision`, `Today`, `Habits`, `My Week`, `Finance`, `Goals`, `Journal`).
- **Vision Dashboard**
  - Personal manifesto banner, **2027 in Numbers**, **Tasks This Week** segmented block chart, **Habits This Week** consistency wave, **2027 Life Balance** 52-week energy heatmap & 5-petal polar chart, **Energy Statistics**, **Sleep Statistics**, **Health & Academics Statistics**, **Quick Note**, and **Life Wrapped**.
- **Today Command Center**
  - **Your Day**: Time-bucketed routine (`Morning`, `Afternoon`, `Evening`, `Anytime`) with create/complete/delete.
  - **Energy Today**: Interactive 10-tick energy slider with dynamic mood captions.
  - **Sleep Arc Dial**: Semi-circular radial tick-mark dial (`Poor / Fair / Good / Great`) with sleep hygiene toggles.
  - **Water**: Animated glass cup (`+ glass`, `+ bottle 0.5 L`, `Undo`) and clickable mini-glass tracker.
  - **Move My Body**: Slide-to-complete daily workout pill with quick workout & route actions.
  - **Supplements**: Capsule cards (*Iron pills*, *Homeopathy*, *Eye drops*, *Nose spray*) with custom add support.
  - **Reading, Days Without & People I Love**: Hold-to-increment page counter, custom streak medals, and loved-ones check-in list.
- **My Week Calendar**
  - Natural-language event scheduling (e.g. `"foml exam on 18th at 2pm"`, `"i have a dermotology appointment tomorrow"`) with **Day**, **Week**, and **Month** views.
- **Habits & Weekly Letter**
  - **Your Week, In A Letter**: Dynamically analyzes your habits, water, reading, sleep, energy, workout, and ₹ finances into a personalized reflection letter.
  - **Focus & Study Timer**: Built-in `15m / 25m / 45m` Pomodoro timer.
- **Finances & Monthly Logs (`₹`)**
  - Monthly allowance tracker (`₹2,500` default, editable), savings goal tracker, 6-month clickable spending history chart, category breakdown, and date-aware transaction logs.
- **Goals, Life Wheel & Vision Board**
  - Interactive 8-segment **Life Wheel** (`LIFE SCORE`), **Focus This Week**, **2027 Goals** with milestone checklists, **Top 10 for 2027**, and **Vision Board**.
- **Look Customizer**
  - 5 glassmorphic theme presets (**Amethyst Dusk**, **Midnight Sapphire**, **Ruby Velvet**, **Warm Espresso**, **Twilight Sky**), 6 accent palettes, and live sliders for **Blur**, **Brightness**, **Dimming**, and **Glass** opacity.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Desktop App**: Electron + `electron-builder` (macOS)
- **Persistence**: `localStorage` (web) + live two-way sync to `~/Documents/ProjectYouPlanner/planner-data.json` (macOS app)

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Run as Web App
```bash
npm run dev
```

### 3. Run or Build as macOS Desktop App
```bash
# Build & launch Electron desktop window
npm run app:start

# Package standalone Project You.app in dist-mac/mac-arm64/
npm run app:build
```

When running the macOS app, all planner data is automatically synced to:
```
~/Documents/ProjectYouPlanner/planner-data.json
```
so local assistants (such as Jarvis/Ultron) can monitor or update your planner state live.
