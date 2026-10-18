# Sustain

> A focus timer that makes you move. Timed deep-work sessions, each followed by a 2-minute follow-along floor mobility break — built for developers who work from home.

**[Download on App Store](#)** · **[Website](#)**

---

## The Problem

If you write code for a living, you know the pattern: hours in the chair, stiff neck and upper back, tight hips, and breaks that turn into scrolling your phone.

Generic Pomodoro timers give you a countdown but no idea what to do with the break. Big stretching apps are built for a 20-minute session on the weekend, not for a two-minute reset between commits.

## What This App Does

**Sustain** pairs a work-mode timer with a library of filmed mobility exercises. When the timer ends, it walks you through three follow-along moves — about two minutes — and then sends you back to work.

This is **real mobility work on the floor, not desk wiggles.** You'll want a mat and a bit of floor space, which makes it a fit for home and hybrid setups more than open-plan offices.

### Work Modes

| Mode | Work Session | Best For |
|------|-------------|----------|
| Code Mode | 50 min | General development |
| Review Mode | 25 min | Code review, planning |
| Debug Sprint | 90 min | Deep debugging |

Every mode ends in the same 2-minute reset: 3 exercises × 40 seconds, each clip looping while you follow along.

### Exercise Library

18 filmed exercises across three zones, 6 per zone:

| Zone | Focus | Free | Pro |
|------|-------|------|-----|
| Desk Neck & Upper Back | Neck, shoulders, thoracic spine | 2 | 4 |
| Hip Decompress | Hips after hours in a chair | 2 | 4 |
| Full Body Reboot | Core stability + a mix of everything | 2 | 4 |

---

## Who This Is For

- Developers and other desk workers who spend 6+ hours a day at a computer
- People who work from home (or can grab a patch of floor) and want breaks that actually move the body
- Anyone whose Pomodoro breaks currently turn into phone scrolling

Sustain is not medical advice. If a movement causes pain, stop and check with a physiotherapist or doctor.

---

## Key Features

- **Work mode selector** — three session lengths matched to common developer tasks
- **Automatic break routing** — timer completes → notification → three follow-along exercises
- **Follow-along player** — each clip loops for 40 seconds with a countdown; pause, rewind or skip anytime
- **No-repeat rotation** — consecutive breaks never deal the exact same set of exercises
- **Drift-resistant timer** — uses wall-clock math, stays accurate when the phone sleeps; a session interrupted by the app being closed is picked back up on the next launch
- **Local notifications + haptics** — the break finds you even if you're heads-down on your laptop
- **Try before you commit** — first-time users can run a 2-minute reset right away, no timer needed
- **No account, no tracking** — everything is stored on the device

---

## Pricing

| Plan | Price | What you get |
|------|-------|-------|
| Free | $0 | All work modes; breaks rotate 6 exercises (2 per zone) |
| Pro Lifetime | $19.99 one-time | All 18 exercises in every break, on-demand zone breaks (Neck / Hips / Full Body), recovery streak tracking |

No subscription. The price shown in the app always comes from the App Store in your local currency.

---

## Tech Stack

- **React Native** (Expo SDK 54, New Architecture)
- **expo-router** for file-based navigation
- **NativeWind** (Tailwind CSS for React Native)
- **Zustand + MMKV** for persistent state
- **expo-video** for the exercise player
- **expo-notifications** for session-end alerts
- **expo-haptics** for physical feedback
- **expo-keep-awake** to hold the screen during a session
- **RevenueCat** (`react-native-purchases`) for the Lifetime in-app purchase

---

## Development

### Prerequisites

- Node.js 18+
- Expo CLI
- EAS CLI for device builds (`npm install -g eas-cli`)
- A physical device or emulator (Expo Go is not supported — native modules required)

### Install

```bash
git clone https://github.com/[YOUR_USERNAME]/sustain
cd sustain
npm install
```

### Purchases

RevenueCat keys are injected by `app.config.js` from environment variables:

- **Local dev** — put the Test Store key (`test_…`) in `.env.development.local` (git-ignored) as `REVENUECAT_IOS_API_KEY` / `REVENUECAT_ANDROID_API_KEY`. Only `expo start` / `expo run` read it.
- **Everything else** (EAS builds, `eas update`) — the App Store key (`appl_…`) is the default in `app.config.js`. It's RevenueCat's public SDK key, safe to ship.

A Test Store key only works in Debug builds: the SDK crashes any Release build (TestFlight included) configured with one, so the app refuses to use it outside `__DEV__`. Dashboard setup the code relies on is in `constants/revenueCat.ts`.

Without a key, **dev builds** use a local mock purchase flow (plus a `[DEV] Toggle Pro` switch on the dashboard). **Release builds** refuse to purchase instead of unlocking Pro for free.

### Exercise videos

Originals live in `exerciseVideos/` (not bundled). The app ships HEVC re-encodes from `assets/videos/` — about 10× smaller with no visible loss (VMAF ≈ 92). To add or replace a clip:

```bash
ffmpeg -i exerciseVideos/IMG_XXXX.MOV -map 0:v:0 -an \
  -c:v libx265 -preset slow -crf 28 -tag:v hvc1 -pix_fmt yuv420p \
  -movflags +faststart -map_metadata -1 assets/videos/IMG_XXXX.mp4
```

Then add an entry (zone, tier, name, cue) to `constants/exercises.ts`.

### Run locally (on a connected device)

```bash
# iOS (requires Xcode + Apple Developer account)
npx expo run:ios --device

# Android (requires Android Studio or ADB)
npx expo run:android --device
```

The `ios/` folder is generated and git-ignored. After changing `app.json`, regenerate it with `npx expo prebuild --clean -p ios`.

### Build with EAS (cloud build, no local toolchain needed)

```bash
eas login
eas build:configure

# Android APK for personal use
eas build --platform android --profile preview

# iOS internal distribution
eas build --platform ios --profile development
```

### Start Metro dev server

```bash
npx expo start --clear
```

---

## Roadmap

- [ ] Exercise names and one-line cues on screen, then audio coaching
- [ ] Seated / standing variants for office use
- [ ] Custom work intervals
- [ ] "5 more minutes" snooze straight from the notification
- [ ] Live Activity countdown on the lock screen
- [ ] Mac menu bar companion that starts the break from your laptop
- [ ] Apple Health integration

---

## Contributing

Issues and PRs welcome. If you're a developer with desk-related pain, a physio background, or product feedback — open an issue.

---

## License

Source code: MIT.

The exercise videos (`exerciseVideos/`) and store assets are **not** covered by the MIT license — all rights reserved by the author.

---

*Built by a developer who got wrist pain and decided to do something about it.*
