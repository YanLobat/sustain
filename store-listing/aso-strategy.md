# Sustain — ASO strategy

Researched Sept 2026. Numbers below are structural facts (Apple's limits, how
indexing works) plus a competitor scan. Actual search-volume figures are NOT
in here — see "Get real numbers" at the bottom for how to pull them yourself.

---

## 1. The indexed surface

On iOS, only three fields are indexed for search:

| Field | Limit | Notes |
|---|---|---|
| App Name | 30 chars | Heaviest ranking weight |
| Subtitle | 30 chars | Second heaviest |
| Keyword field | 100 **bytes** | Hidden from users |

That's 160 characters total per locale. The **description is not indexed on
iOS** (it is on Google Play — different game there). Promotional text is not
indexed either.

Mechanics that matter:

- Apple **auto-combines words across all three fields within one locale** to
  form phrases. So "Focus" in the name + "timer" in keywords already ranks for
  *focus timer* — never spend characters on a phrase you can assemble.
- Never repeat a word across fields in the same locale. Every repeat is a
  wasted byte.
- Singular forms only; Apple matches plurals automatically.
- No spaces after commas in the keyword field — each space costs a byte.
- Competitor brand names in the keyword field get the listing rejected.

## 2. Chosen metadata

```
Name      Sustain: Focus & Stretch        (24/30)
Subtitle  Back, Neck & Hip Mobility       (25/30)
Keywords  pomodoro,timer,break,reminder,desk,posture,work,routine,
          pain,relief,exercise,sitting,remote,home            (96/100 bytes)
```

Reasoning:

- **"Sustain" alone cannot carry search.** "Sustain Program" and "Sustain
  Health" already exist in Health & Fitness, and the generic word is owned by
  sustainability/ESG content. The brand goes in the name; the *traffic* comes
  from the subtitle and keyword field.
- Name carries the two highest-value tokens (`focus`, `stretch`). Subtitle
  carries the body-part intent (`back`, `neck`, `hip`) — those are what people
  in pain actually type.
- Keyword field holds everything that combines with the above and nothing that
  repeats it.

### What was deliberately left out

`wrist`, `eye strain`, `carpal tunnel`, `RSI` (in the primary field),
`sciatica` — **the app has no content for any of these.** The old keyword
file claimed wrist and eye-strain relief; those exercises were deleted in the
refactor. Ranking for a query the app can't satisfy buys you a one-star review
and a refund, not a user.

## 3. Competitor reality check

The niche is **not empty**. Direct competitors, all shipping now:

| App | Subtitle | Pricing |
|---|---|---|
| Bend: Desk Stretch | "Work break stretch timer" | $3.99/mo · $29.99/yr |
| DeskCare: Desk Stretches | "2-Min Office Posture Fix" | $4.99/mo · $29.99/yr |
| Postura | posture coach, AirPods motion sensing | — |
| Stretch Break Timer | reminders every 30–60 min | — |
| Limbr | multi-week "tech neck" programs | — |

Two things this scan surfaced:

**The good news:** none of the *desk-stretch* apps above show a rating count
yet ("not enough ratings to display") — that sub-niche is recent entrants
with no incumbent.

**But the broader queries are owned.** Bend: Stretching & Flexibility
(different app from "Bend: Desk Stretch") has ~90k positive ratings, charges
around $13.99/mo, and ships a 4-minute "Posture Reset" for desk tightness.
On `stretch`, `posture` and `back` you are ranking against Bend, not against
the small apps. Win the long tail (`pomodoro` + `stretch`, `hip mobility`,
`work from home`) first.

**The uncomfortable news:** DeskCare explicitly sells "all exercises performed
sitting, fully clothed, without mat or floor space" and already targets
software developers by name. Sustain's clips are floor work — sphinx, pigeon,
planks, bird-dog, butterfly, on a mat, in shorts. A user who installs from a
query like *office stretch* expecting to move at their desk in an open-plan
office will bounce.

That's a positioning decision, not a keyword one. Two honest options:

1. **Lean into it.** "Real mobility work, not desk wiggles" — for people who
   work from home and can use the floor. Narrower audience, much stronger
   differentiation, and it matches the actual content. This is what the
   metadata above is written for.
2. **Broaden the content.** Film 6–8 seated/standing variants so the "at your
   desk" promise becomes true, then compete head-on for the bigger office
   keywords.

Do not write option 2's copy while shipping option 1's videos.

## 4. Cross-localization (free extra keyword space)

The US storefront indexes secondary locales too. Adding Spanish (Mexico) and
English (U.K.) to the listing gives two more 100-byte keyword fields —
roughly tripling indexed surface without translating the app.

Fields are in `keywords-cross-locale.txt`. The constraint everyone gets wrong:
**keywords do not combine across locales.** A word in es-MX will never pair
with a word in en-US to match a two-word query, so each field has to stand on
its own.

## 5. Custom Product Pages — the highest-leverage tactic here

As of Oct 2025 you get **70 custom product pages**, and — this is the part
that matters — **you can assign keywords from your keyword field to a specific
CPP, and Apple serves that page instead of the default in organic search
results** for those queries.

This solves the two-audience problem exactly:

- Default page → broad "back pain / posture / stretch" framing.
- CPP #1, assigned `pomodoro,timer,work,focus` → deep-work framing, timer
  screenshots first, aimed at the productivity searcher.
- CPP #2, its own URL → the developer pitch, for Hacker News / Reddit / X
  traffic. Dev-flavoured screenshots, dark UI, "uptime for your spine". This
  page never has to be seen by the mass-market searcher.

Also free and worth running once traffic exists: **Product Page Optimization**,
Apple's built-in A/B test — up to 3 treatments against the default, 90 days max.
Icon and first-two-screenshots are the variables that move conversion most.

## 6. Get real numbers (do this before trusting any of the above)

Everything above is structural reasoning, not measured demand. The keyword
picks are educated guesses until validated. **Apple Search Ads gives you real
Search Popularity scores (1–100) for free** — you need an Search Ads account,
but you do not need to spend a cent to read the Keyword Planner.

Pull popularity for: `desk stretch`, `posture`, `back pain`, `tech neck`,
`stretching`, `pomodoro`, `focus timer`, `break reminder`, `mobility`,
`hip mobility`, `work from home`. Then rebuild the 100-byte field around what
actually has volume, and drop whatever scores near-zero.

Expect `developer` / `programmer` to score very low — nobody searches the App
Store for developer-specific stretching. The developer angle is a *marketing
channel* story (Show HN, r/webdev, X), not a search-traffic story. Keep it in
the launch posts and the dev CPP; don't spend primary keyword bytes on it.
