# Sustain

> Recovery protocols for developers. Timed work cycles with structured physical recovery — built for people who spend 6+ hours a day at a computer.

**[Download on App Store](#)** · **[Get it on Google Play](#)** · **[Website](#)**

---

## The Problem

If you're a software developer, you already know: neck pain from monitor staring, wrist strain from keyboard and mouse, lower back compression from sitting, eye fatigue from screens, and mental exhaustion from context-switching.

Generic "take a break" advice doesn't help. Generic Pomodoro timers give you a countdown but no guidance. Meditation apps are for everyone, not specifically for what desk work does to your body.

## What This App Does

**Sustain** combines a work-mode timer with a library of targeted physical recovery protocols, automatically routing you from a deep work session into the right recovery sequence.

### Work Modes

| Mode | Work Session | Recovery | Best For |
|------|-------------|----------|----------|
| Code Mode | 50 min | 5 min | General development |
| Review Mode | 25 min | 5 min | Code review, planning |
| Debug Sprint | 90 min | 10 min | Deep debugging |

### Recovery Protocol Library

| Protocol | Duration | Target | Tier |
|----------|----------|--------|------|
| Neck Release | 5 min | Cervical spine decompression | Free |
| Shoulder Reset | 5 min | Desk posture reversal | Free |
| Lower Back Decompress | 7 min | Spinal deload sequence | Pro |
| Wrist & Forearm Rehab | 4 min | RSI prevention | Pro |
| Eye Recovery | 3 min | Enhanced 20-20-20 | Pro |
| Neural Reset | 10 min | Autogenic training | Pro |

---

## Who This Is For

- Software engineers with neck or shoulder pain from desk work
- Developers trying to prevent RSI (repetitive strain injury) from keyboard use
- Remote workers who want structured recovery built into their workflow
- Anyone doing 6+ hour coding sessions without planned physical breaks
- Tech professionals who want a focus timer that understands their work patterns

---

## Key Features

- **Work mode selector** — three session lengths matched to common developer tasks
- **Automatic recovery routing** — timer completes → recovery protocol starts immediately
- **Drift-resistant timer** — uses wall-clock math, stays accurate when phone sleeps or app backgrounds
- **Haptic feedback + local notifications** — notified at session end even if you alt-tabbed
- **Keep-awake during sessions** — screen stays on through your recovery protocol
- **Dark mode throughout** — built for developer aesthetics
- **Freemium model** — free tier with 2 protocols, Pro unlocks all 6

---

## Pricing

| Plan | Price | Notes |
|------|-------|-------|
| Free | $0 | Neck Release + Shoulder Reset forever |
| Monthly | $4.99/mo | Cancel anytime |
| Annual | $29.99/yr | ~50% off monthly |
| Lifetime | $49.99 | One-time, yours forever |

"Unlock full recovery for the price of one massage."

---

## Tech Stack

- **React Native** (Expo SDK 54, New Architecture)
- **expo-router** for file-based navigation
- **NativeWind** (Tailwind CSS for React Native)
- **Zustand + MMKV** for persistent state
- **expo-notifications** for session-end alerts
- **expo-haptics** for physical feedback
- **expo-keep-awake** to hold the screen during recovery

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

### Run locally (on a connected device)

```bash
# iOS (requires Xcode + Apple Developer account)
npx expo run:ios --device

# Android (requires Android Studio or ADB)
npx expo run:android --device
```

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

- [ ] Voice-over audio coaching for each protocol
- [ ] Video guidance library
- [ ] Session streak tracking + analytics
- [ ] Apple Health / Google Fit integration
- [ ] Custom protocol builder
- [ ] Apple Watch companion app

---

## Contributing

Issues and PRs welcome. If you're a developer with RSI experience, physio background, or product feedback — open an issue.

---

## License

MIT

---

*Built by a developer who got wrist pain and decided to do something about it.*
