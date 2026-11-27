# App Review — submission notes

Paste the block below into App Store Connect → the version page → **App Review Information → Notes** (4000-char limit; this is ~1900).
No sign-in is required, so leave "Sign-in required" unchecked.

---

## REVIEW NOTES (paste below this line)

Thank you for reviewing Sustain.

WHAT THE APP DOES
Sustain is a focus timer. When a timed work session ends, it guides the user through a 2-minute break: three follow-along mobility exercises (40 seconds each, looping video). No account or sign-in is needed.

FASTEST WAY TO SEE THE CORE FEATURE (no waiting)
On first launch a short 4-step intro appears. On its last step tap "Start my first reset" to play a full break immediately. If you skip the intro, the card "New here? Try a 2-minute reset now" at the top of the dashboard does the same; it disappears after the first completed break.

THE WORK TIMER
1. Tap "Start Focus" (free plan: 45 minutes; Pro can set 10–120 min with the − / + controls).
2. The app asks for notification permission (in the intro, or here if the intro was skipped). Notifications are local only and announce the end of the session.
3. You can end the session at any time with the × button. It is not necessary to wait for the full session to evaluate the break screens; the "Try a 2-minute reset" card shows the same break flow.

IN-APP PURCHASE
- One non-consumable product: "Lifetime license" (com.yanlavryushev.sustain.pro.lifetime). No subscriptions.
- To open the paywall: tap any zone under "Quick Targeted Relief" (Neck, Hips, Full Body), the "Custom timer · Pro" badge, the "Free plan" card, or the "Recovery Streak" card.
- Pro unlocks: a custom timer (focus 10–120 min, break 2–6 min), on-demand zone breaks, all 18 exercises in every break (free rotates 6), and streak tracking.
- "Restore Purchases" is on the paywall.

CONTENT
All exercise videos were filmed by the developer, who went through yoga teacher training, and are owned by the developer. The videos have no audio track.

DATA AND PRIVACY
No account, no analytics, no ads, no tracking. Session history is stored only on the device. Purchases are verified through RevenueCat using an anonymous ID.

HEALTH
Sustain is a wellness app and makes no medical claims. A disclaimer is shown on the dashboard: "Sustain is not medical advice. If a movement causes pain, stop and check with a physiotherapist or doctor." The app does not read or write Apple Health data.

Contact: yanlavryushev@gmail.com

---

## App Privacy questionnaire (App Store Connect → App Privacy)

Answers for the current build. Cross-check against RevenueCat's own "Apple App Privacy" guide before submitting, since it describes exactly what their SDK sends.

- **Do you or your third-party partners collect data?** Yes (RevenueCat).
- **Purchases → Purchase History**
  - Used for: App Functionality
  - Linked to the user's identity: No (anonymous ID, no account)
  - Used for tracking: No
- **Identifiers → User ID** (RevenueCat's anonymous app user ID)
  - Used for: App Functionality
  - Linked to the user's identity: No
  - Used for tracking: No
- Everything else (health, location, contacts, usage data, diagnostics): **Not collected**. Session history never leaves the device, so it does not count as collected.

## Other required fields

- **Privacy Policy URL:** https://sustain-focus-app.netlify.app/privacy.html
- **Support URL:** https://sustain-focus-app.netlify.app
- **Category:** Health & Fitness (primary), Productivity (secondary)
- **Age rating:** all "None" answers → 4+
