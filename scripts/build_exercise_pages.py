#!/usr/bin/env python3
"""Generate the static exercise pages of the landing site.

    python3 scripts/build_exercise_pages.py

Writes web/exercises/index.html, web/exercises/<slug>/index.html,
web/exercises/img/<slug>.jpg (one still frame per clip) and web/sitemap.xml.

The pages are text + one still frame on purpose: the filmed follow-along clips
are the paid product and stay inside the app. Wording rule: "stiff", "tight",
"feels good" — never "fixes" or "cures" anything.
"""
import datetime
import html
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
OUT = WEB / "exercises"
SITE = "https://sustain-focus.app"
APP_STORE = "https://apps.apple.com/app/apple-store/id6811681932?pt=128591668&ct=website-exercises&mt=8"
TODAY = datetime.date.today().isoformat()

ZONES = {
    "neck": ("Neck & Upper Back", "Desk Neck & Upper Back",
             "For the rounded shoulders and stiff upper back that come with hours at a keyboard."),
    "hips": ("Hips", "Hip Decompress",
             "For hips that have been folded at 90 degrees in a chair all day."),
    "core": ("Core & Full Body", "Full Body Reboot",
             "Gentle core and stability work to wake the whole body back up."),
}

# id, slug, name, zone, tier, poster frame (fraction of the clip), title, description,
# lead, steps, mistakes, easier, works
EXERCISES = [
    dict(id="IMG_5657", slug="sphinx-pose", name="Sphinx Pose", zone="neck", tier="free", t=0.4,
         title="Sphinx Pose: Gentle Upper Back Stretch for Desk Workers",
         desc="How to do Sphinx Pose: a gentle forearm backbend that opens the chest and upper back after hours hunched over a laptop. Steps, form cues and common mistakes.",
         lead="A gentle backbend on your forearms. It reverses the rounded, forward-leaning shape you hold at a keyboard and gets the upper back moving again.",
         steps=["Lie on your stomach with your legs long and the tops of your feet on the mat.",
                "Place your forearms on the mat, elbows directly under your shoulders.",
                "Press the forearms into the floor and let the chest lift. Keep the lower back and glutes relaxed.",
                "Lengthen the back of your neck, gaze down or slightly forward, and breathe slowly into the upper back."],
         mistakes=["Shoulders creeping up to the ears. Draw them down and away from the head.",
                   "Tipping the head back to look up. Keep the neck long, in line with the spine.",
                   "Clenching the glutes to lift higher. This is a gentle shape, not a deep backbend."],
         easier="Slide your elbows a little in front of your shoulders so the chest sits lower.",
         works="Chest, front of the shoulders, upper back"),
    dict(id="IMG_5662", slug="puppy-stretch", name="Puppy Stretch", zone="neck", tier="free", t=0.5,
         title="Puppy Stretch (Puppy Pose): Shoulder & Upper Back Opener",
         desc="How to do the Puppy Stretch: a kneeling shoulder and upper back opener for people who sit all day. Steps, form cues and common mistakes.",
         lead="Half child's pose, half downward dog. Arms reach long, hips stay high, and the chest sinks toward the floor to open the shoulders and upper back.",
         steps=["Start on hands and knees, hips stacked over your knees.",
                "Walk your hands forward, keeping the hips above the knees.",
                "Let your chest sink toward the mat and rest your forehead or chin down, arms long.",
                "Breathe slowly and let the chest melt a little lower on every exhale."],
         mistakes=["Sitting back onto the heels. That turns it into child's pose; keep the hips over the knees.",
                   "Forcing the chest down. If the shoulders pinch, take the hands wider.",
                   "Holding the breath. Long exhales are where the stretch happens."],
         easier="Rest your forehead on a folded towel or block, and keep the hands a little closer.",
         works="Shoulders, lats, upper back"),
    dict(id="IMG_5656", slug="forearm-scapular-push-up", name="Forearm Scapular Push-Up", zone="neck", tier="free", t=0.5,
         title="Forearm Scapular Push-Up: Shoulder Blade Control Drill",
         desc="How to do a forearm scapular push-up: a small, controlled shoulder blade movement that wakes up the upper back after sitting. Steps and common mistakes.",
         lead="A tiny movement with a big job: moving the shoulder blades on purpose. It wakes up the muscles between the shoulders that switch off while you type.",
         steps=["Set up in a forearm plank, elbows under the shoulders. Knees down is fine.",
                "Without bending the elbows, push the floor away so the upper back rounds slightly and the shoulder blades spread apart.",
                "Slowly let the chest sink between the shoulders so the blades come together.",
                "Repeat slowly. Only the shoulder blades move; hips and head stay still."],
         mistakes=["Bending the elbows. This isn't a push-up; the arms stay put.",
                   "Letting the hips sag or pike. Keep a straight line from head to knees or heels.",
                   "Bobbing the head instead of moving the shoulder blades."],
         easier="Keep the knees on the mat, or do the same movement standing with forearms against a wall.",
         works="Serratus anterior, muscles around the shoulder blades"),
    dict(id="IMG_5658", slug="wall-slides", name="Seated Wall Slides", zone="neck", tier="pro", t=0.4,
         title="Wall Slides on a Chair: Shoulder Mobility Drill",
         desc="How to do seated wall slides: a shoulder mobility drill done on a chair facing a wall, for desk workers with stiff shoulders and upper back.",
         lead="Done sitting on a chair, facing a wall. Sliding the arms up and down the wall gets the shoulders moving overhead and trains the upper back to hold good posture.",
         steps=["Sit tall on a chair close to a wall, facing it.",
                "Place your forearms and hands on the wall in a W shape, elbows bent and just below shoulder height.",
                "Slide the arms up the wall toward a Y, keeping contact with the wall for as long as you can.",
                "Slide back down to the W, drawing the shoulder blades down as you go."],
         mistakes=["Arching the lower back or flaring the ribs to reach higher.",
                   "Shrugging the shoulders up to the ears at the top.",
                   "Forcing range. Stop where the arms start to lift off the wall."],
         easier="Move through a smaller range, or sit a little further from the wall.",
         works="Shoulders, upper back, posture muscles"),
    dict(id="IMG_5643", slug="butterfly-stretch", name="Butterfly Stretch", zone="hips", tier="free", t=0.4,
         title="Butterfly Stretch: Inner Thigh & Hip Opener",
         desc="How to do the Butterfly Stretch: a seated inner thigh and hip opener for people who sit all day. Steps, form cues and common mistakes.",
         lead="A seated classic. Soles together, knees out: it opens the inner thighs and hips that stay closed in a chair all day.",
         steps=["Sit on the mat and bring the soles of your feet together, heels a comfortable distance from you.",
                "Hold your feet or ankles and sit tall.",
                "Let the knees drop toward the floor under their own weight.",
                "Breathe slowly. To go deeper, hinge forward from the hips with a flat back."],
         mistakes=["Rounding the back to fold forward. Lead with the chest instead.",
                   "Pushing the knees down with the hands.",
                   "Pulling the heels in closer than is comfortable."],
         easier="Sit on a folded blanket, and slide the heels further away from you.",
         works="Inner thighs, hips"),
    dict(id="IMG_5648", slug="sumo-squat-hold", name="Sumo Squat Hold", zone="hips", tier="free", t=0.4,
         title="Sumo Squat Hold: Hip Mobility for Desk Workers",
         desc="How to do a sumo squat hold: a wide-stance squat hold that opens the hips after sitting. Steps, form cues and common mistakes.",
         lead="A wide-stance squat held in place. It opens the hips and inner thighs and gets the legs working after hours in a chair.",
         steps=["Stand with your feet wider than your hips, toes turned out.",
                "Sink the hips down and back, knees tracking over the toes.",
                "Keep the chest up; hands together in front or resting on the thighs.",
                "Press the knees outward and breathe while you hold."],
         mistakes=["Knees caving in. They point the same way as the toes.",
                   "Heels lifting off the floor. Go a little higher.",
                   "Rounding the back to get lower."],
         easier="Go less deep, or hold the back of a chair for balance.",
         works="Hips, inner thighs, glutes, quads"),
    dict(id="IMG_5647", slug="90-90-hip-stretch", name="90/90 Rotation Reach", zone="hips", tier="pro", t=0.3,
         title="90/90 Hip Stretch with a Rotation Reach",
         desc="How to do the 90/90 hip stretch with a rotation reach: both hips rotate at once, one in, one out. Setup, form cues and an easier version for people who sit.",
         lead="The 90/90 works both hips at once: the front leg rotates out, the back leg rotates in. Hours in a chair use almost none of that rotation. The reach adds a gentle twist on top.",
         steps=["Sit on the mat with the front leg bent 90 degrees in front of you and the back leg bent 90 degrees out to the side.",
                "Sit tall over both sit bones, chest facing the front shin.",
                "Reach the arms forward and rotate the chest over the front leg, then turn and reach toward the back leg.",
                "Move slowly and breathe out as you rotate. Switch the legs to the other side halfway."],
         mistakes=["Leaning away from the back hip to make the shape easier.",
                   "Rounding the back to reach further. Stay tall; the turn comes from the ribs.",
                   "Forcing the knees to the floor. Let them rest where they rest."],
         easier="Sit on a folded blanket, or put your hands on the floor behind you for support.",
         works="Hip rotators (in and out), glutes, upper back"),
    dict(id="IMG_5646", slug="half-kneeling-hip-flexor-stretch", name="Half-Kneeling Hip Flexor Stretch", zone="hips", tier="pro", t=0.4,
         title="Half-Kneeling Hip Flexor Stretch for People Who Sit",
         desc="How to do the half-kneeling hip flexor stretch properly: tuck the pelvis first, then shift forward. For the tight hips that come with sitting all day.",
         lead="Sitting keeps the front of the hip short for hours. This stretch opens it back up, and the pelvic tuck is what makes it work.",
         steps=["Kneel on one knee with the other foot flat in front, both knees at about 90 degrees.",
                "Tuck the pelvis: tailbone down, gently squeeze the glute of the back leg.",
                "Keeping the tuck, shift your weight forward until you feel the front of the back hip open.",
                "Hold and breathe, then switch sides."],
         mistakes=["Arching the lower back. That moves the stretch away from the hip.",
                   "Lunging far forward instead of tucking the pelvis.",
                   "Kneeling on a hard floor. Put something soft under the knee."],
         easier="Pad the back knee and shift forward only a little; the tuck alone is often enough.",
         works="Hip flexors, front of the hip and thigh"),
    dict(id="IMG_5650", slug="adductor-rock-back", name="Adductor Rock-Back", zone="hips", tier="pro", t=0.1,
         title="Adductor Rock-Back: Inner Thigh Mobility Drill",
         desc="How to do the adductor rock-back: a rhythmic inner thigh and hip mobility drill on hands and knees. Steps, form cues and common mistakes.",
         lead="A moving stretch for the inner thighs. Rocking back and forth on hands and knees opens the hips gradually instead of forcing them.",
         steps=["Start on hands and knees.",
                "Extend one leg straight out to the side, foot flat, toes pointing forward.",
                "Keeping a flat back, rock the hips back toward the bent-knee heel until you feel the inner thigh.",
                "Rock forward again and keep a smooth rhythm. Switch sides."],
         mistakes=["Rounding the back as you rock. Keep it long and flat.",
                   "Rocking further than is comfortable.",
                   "Letting the straight leg's toes turn up to the ceiling."],
         easier="Bring the straight leg's foot a little closer and keep the rock small.",
         works="Inner thighs, hips"),
    dict(id="IMG_5664", slug="half-frog-pose", name="Half Frog Pose", zone="hips", tier="pro", t=0.6,
         title="Half Frog Pose: Quad & Hip Flexor Stretch",
         desc="How to do Half Frog Pose: a lying quad and hip flexor stretch, propped on the opposite forearm. Steps, form cues and common mistakes.",
         lead="A lying stretch for the front of the thigh and hip, done one leg at a time. Good for quads that have been bent all day.",
         steps=["Lie on your stomach and prop up on the opposite forearm.",
                "Bend one knee and reach back with the same-side hand to take the foot.",
                "Gently draw the heel toward your hip.",
                "Keep both hips down on the mat and breathe. Switch sides."],
         mistakes=["Hips lifting or rolling to one side.",
                   "Yanking the foot. Ease it in; if the knee complains, back off.",
                   "Collapsing onto the supporting shoulder. Press the forearm into the floor."],
         easier="Loop a towel or strap around the foot if you can't reach it.",
         works="Quads, hip flexors"),
    dict(id="IMG_5665", slug="pigeon-pose", name="Pigeon Pose", zone="hips", tier="pro", t=0.85,
         title="Pigeon Pose: Deep Hip & Glute Stretch",
         desc="How to do Pigeon Pose: a deep hip and glute stretch for people who sit all day. Setup, form cues, common mistakes and an easier version.",
         lead="The best-known hip opener for a reason. It stretches the outer hip and glute that stay tight from sitting.",
         steps=["From hands and knees, bring one knee forward behind the same-side wrist, shin angled across the mat.",
                "Slide the other leg long behind you.",
                "Square the hips toward the front of the mat.",
                "Walk the hands forward and fold over the front leg, breathing out to sink."],
         mistakes=["Dropping all the weight onto one hip. Keep the hips level.",
                   "Pushing through knee pain. Bring the front heel closer to the hips.",
                   "Holding the breath. Long exhales let the hip release."],
         easier="Put a cushion under the front-leg hip, or stay upright on your hands instead of folding.",
         works="Glutes, outer hip, hip flexor of the back leg"),
    dict(id="IMG_5651", slug="lunge-knee-drops", name="Lunge Knee Drops", zone="hips", tier="pro", t=0.2,
         title="Lunge Knee Drops: Dynamic Hip Flexor Mobility",
         desc="How to do lunge knee drops: a dynamic low-lunge drill for hip mobility after sitting. Steps, form cues and common mistakes.",
         lead="A moving low lunge. Lowering and lifting the back knee opens the hip flexors and gets the legs working at the same time.",
         steps=["Step into a low lunge, hands on the mat on either side of the front foot.",
                "Front knee at 90 degrees, back leg long with the knee off the mat.",
                "Slowly lower the back knee to the mat.",
                "Lift it again and keep a steady rhythm. Switch sides."],
         mistakes=["Front knee collapsing inward. Keep it over the ankle.",
                   "Dropping the knee hard onto the floor.",
                   "Rounding the back. Keep the chest open."],
         easier="Put a folded towel under the back knee and keep the movement small.",
         works="Hip flexors, quads, glutes"),
    dict(id="IMG_5653", slug="toe-down-bird-dog", name="Toe-Down Bird Dog", zone="core", tier="free", t=0.1,
         title="Toe-Down Bird Dog: A Gentler Bird Dog for the Core",
         desc="How to do a toe-down bird dog: a gentler bird dog that keeps the toes on the mat. Core stability for people who sit all day.",
         lead="A gentler bird dog. Keeping the toes on the floor makes it easier to keep the hips level, which is the whole point of the exercise.",
         steps=["Start on hands and knees, wrists under shoulders, knees under hips.",
                "Reach one arm forward until it's level with the floor.",
                "At the same time, slide the opposite leg back long, toes staying on the mat.",
                "Keep the hips level and the back flat, then return and switch sides."],
         mistakes=["Hips rotating as the leg extends.",
                   "Arching the lower back or letting the belly sag.",
                   "Rushing. Slow and steady beats more reps."],
         easier="Move only the arms, or only the legs, until it feels steady.",
         works="Core, back extensors, shoulders, glutes"),
    dict(id="IMG_5652", slug="kneeling-step-out", name="Kneeling Step-Out", zone="core", tier="pro", t=0.6,
         title="Kneeling Step-Out: Balance & Core Stability Drill",
         desc="How to do the kneeling step-out: from tall kneeling, step one foot forward and find your balance. A core and hip stability drill.",
         lead="A balance drill from tall kneeling. Stepping one foot out without wobbling asks the core and hips to work together.",
         steps=["Kneel tall, hips stacked over the knees, arms reaching forward.",
                "Step one foot forward into a half-kneeling position.",
                "Find your balance on one knee without leaning.",
                "Bring the foot back and switch sides."],
         mistakes=["Leaning forward or sideways to make room for the foot.",
                   "Rushing the step. Control is the exercise.",
                   "Sinking into the hips. Stay tall."],
         easier="Keep one hand on a wall or chair for balance.",
         works="Core, hips, balance"),
    dict(id="IMG_5654", slug="side-plank-crunch", name="Side Plank Crunch", zone="core", tier="pro", t=0.65,
         title="Side Plank Crunch: Oblique & Core Exercise",
         desc="How to do a side plank crunch on your forearm: draw the top knee to the top elbow, then reach long. Steps, form cues and an easier version.",
         lead="A side plank with movement. Drawing the top knee and elbow together works the obliques while the bottom side holds you up.",
         steps=["Set up in a side plank on your forearm, elbow under the shoulder.",
                "Reach the top arm overhead and the top leg long.",
                "Draw the top knee and top elbow toward each other.",
                "Reach long again and repeat. Switch sides."],
         mistakes=["Hips sagging toward the floor.",
                   "Elbow drifting in front of the shoulder.",
                   "Holding the breath. Breathe out as you crunch."],
         easier="Drop the bottom knee to the mat.",
         works="Obliques, core, shoulder stability"),
    dict(id="IMG_5649", slug="copenhagen-side-plank", name="Copenhagen Side Plank", zone="core", tier="pro", t=0.1,
         title="Copenhagen Side Plank with a Chair: Inner Thigh & Core",
         desc="How to do a Copenhagen side plank at home with a chair: top leg on the seat, lift the hips and hold. Steps, mistakes and an easier version.",
         lead="A side plank with the top leg resting on a chair. It's one of the best exercises for the inner thighs, and it's hard. Start with the easier version.",
         steps=["Lie on your side next to a sturdy chair, forearm on the mat under your shoulder.",
                "Rest the inside of your top leg on the seat.",
                "Lift the hips until the body makes a straight line.",
                "Hold and breathe, then switch sides halfway."],
         mistakes=["Hips sagging.",
                   "Using a chair that rolls or tips. Use something stable.",
                   "Starting with the full version. Build up from the easier one."],
         easier="Rest the top leg at the knee instead of the ankle, and keep the bottom knee on the mat.",
         works="Inner thighs, obliques, core"),
    dict(id="IMG_5655", slug="dead-bug", name="Dead Bug", zone="core", tier="pro", t=0.3,
         title="Dead Bug Exercise: A Gentle Version for Beginners",
         desc="How to do a gentle dead bug: arms up, then overhead, straightening one leg at a time with the pelvis tucked. Core stability for desk workers.",
         lead="A slow, gentle dead bug. You move through every arm position while straightening one leg at a time, so the core works without the lower back taking over.",
         steps=["Lie on your back with the knees bent over the hips and the arms reaching up to the ceiling.",
                "Tuck the pelvis slightly and lightly brace the lower abs.",
                "With the arms up, straighten one leg at a time, then bring it back.",
                "Take the arms overhead and repeat, one leg at a time."],
         mistakes=["Lower back arching off the mat. Keep the pelvis tucked.",
                   "Moving fast. Slow is harder and better.",
                   "Holding the breath."],
         easier="Straighten the leg only partway, or tap the heel to the floor instead.",
         works="Deep core, hip flexors"),
    dict(id="IMG_5663", slug="glute-bridge", name="Glute Bridge", zone="core", tier="pro", t=0.6,
         title="Glute Bridge: Wake Up Your Glutes After Sitting",
         desc="How to do a glute bridge: drive through the heels, lift the hips, squeeze at the top. Steps, form cues and common mistakes for people who sit all day.",
         lead="The glutes get very little to do while you sit. Bridges give them a job and open the front of the hips at the top.",
         steps=["Lie on your back, knees bent, feet flat and hip-width apart.",
                "Drive through your heels and lift the hips.",
                "Squeeze the glutes at the top, ribs down.",
                "Lower slowly and repeat."],
         mistakes=["Arching the lower back to get higher. The lift comes from the glutes.",
                   "Feet too far from the hips, which shifts the work to the hamstrings.",
                   "Dropping down fast. Lower with control."],
         easier="Lift only partway, or hold the top for a breath instead of repeating.",
         works="Glutes, hamstrings, front of the hips"),
]

CUES = {}  # filled from constants/exercises.ts so the page shows the in-app cue verbatim


def load_cues():
    import re
    src = (ROOT / "constants" / "exercises.ts").read_text()
    for m in re.finditer(r"id: '(IMG_\d+)'.*?cue: '((?:[^'\\]|\\.)*)'", src, re.S):
        CUES[m.group(1)] = m.group(2).replace("\\'", "'")


def esc(s):
    return html.escape(s, quote=True)


CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #0A0A0F; color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; }
a { color: #00FF88; }
.mono { font-family: 'Courier New', Courier, monospace; }
.container { max-width: 720px; margin: 0 auto; padding: 0 24px; }
nav.crumbs { padding: 24px 0 0; font-size: 13px; color: #8B93A7; }
nav.crumbs a { color: #8B93A7; text-decoration: none; }
nav.crumbs a:hover { color: #FFFFFF; }
header { padding: 32px 0 40px; border-bottom: 1px solid #1A1A25; }
.label { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #00FF88; margin-bottom: 12px; }
h1 { font-size: 36px; font-weight: 800; line-height: 1.15; margin-bottom: 16px; }
.lead { font-size: 17px; color: #9CA3AF; }
section { padding: 40px 0; border-bottom: 1px solid #1A1A25; }
h2 { font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #8B93A7; margin-bottom: 20px; font-family: 'Courier New', monospace; }
.figure-row { display: grid; grid-template-columns: 220px 1fr; gap: 32px; align-items: start; }
.still { width: 220px; aspect-ratio: 9 / 16; border-radius: 20px; overflow: hidden; border: 1px solid #1A1A25; background: #12121A; }
.still img { width: 100%; height: 100%; object-fit: cover; display: block; }
ol.steps { list-style: none; counter-reset: s; display: flex; flex-direction: column; gap: 14px; }
ol.steps li { counter-increment: s; position: relative; padding-left: 40px; color: #E5E7EB; }
ol.steps li::before { content: counter(s); position: absolute; left: 0; top: 0; width: 26px; height: 26px; border-radius: 50%; background: #12121A; border: 1px solid #00FF88; color: #00FF88; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.cue { background: #12121A; border-left: 3px solid #00FF88; padding: 16px 20px; border-radius: 0 12px 12px 0; color: #E5E7EB; font-size: 15px; }
.cue small { display: block; color: #8B93A7; font-size: 12px; margin-top: 6px; }
ul.plain { list-style: none; display: flex; flex-direction: column; gap: 10px; color: #C7CCD6; }
ul.plain li::before { content: "× "; color: #FF5C7A; font-weight: 700; }
p.body { color: #C7CCD6; }
.facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 24px; }
.fact { background: #12121A; border: 1px solid #1A1A25; border-radius: 12px; padding: 14px; }
.fact b { display: block; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #8B93A7; font-weight: 600; }
.fact span { font-size: 14px; }
.cta { background: #12121A; border: 1px solid #00FF88; border-radius: 16px; padding: 28px; }
.cta h3 { font-size: 20px; margin-bottom: 8px; }
.cta p { color: #9CA3AF; font-size: 15px; margin-bottom: 20px; }
.btn { display: inline-flex; padding: 14px 24px; border-radius: 12px; font-weight: 600; font-size: 15px; text-decoration: none; background: #00FF88; color: #0A0A0F; }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.card { display: block; background: #12121A; border: 1px solid #1A1A25; border-radius: 14px; overflow: hidden; text-decoration: none; color: #FFFFFF; }
.card:hover { border-color: #00FF88; }
.card img { width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; object-position: center 70%; display: block; }
.card div { padding: 10px 12px; font-size: 14px; font-weight: 600; line-height: 1.3; }
.card div small { display: block; color: #8B93A7; font-weight: 400; font-size: 12px; margin-top: 2px; }
.zone-intro { color: #9CA3AF; margin: -8px 0 20px; font-size: 15px; }
.note { color: #8B93A7; font-size: 13px; }
footer { padding: 40px 0; text-align: center; color: #8B93A7; font-size: 13px; }
footer a { color: #8B93A7; }
@media (max-width: 600px) {
  h1 { font-size: 28px; }
  .figure-row { grid-template-columns: 1fr; gap: 24px; }
  .still { margin: 0 auto; width: 200px; }
  .facts { grid-template-columns: 1fr; }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
"""


def head(title, desc, url, image, ld):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}" />
  <link rel="canonical" href="{url}" />
  <link rel="icon" type="image/png" href="/favicon.png" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta name="apple-itunes-app" content="app-id=6811681932" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="{esc(title)}" />
  <meta property="og:description" content="{esc(desc)}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{image}" />
  <meta property="og:site_name" content="Sustain" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{esc(title)}" />
  <meta name="twitter:description" content="{esc(desc)}" />
  <meta name="twitter:image" content="{image}" />
  <script type="application/ld+json">
{json.dumps(ld, indent=2, ensure_ascii=False)}
  </script>
  <style>{CSS}</style>
</head>
<body>
<div class="container">
"""


FOOT = """</div>
<footer>
  <p><a href="/">Sustain</a> &nbsp;·&nbsp; <a href="/exercises/">Exercises</a> &nbsp;·&nbsp; <a href="/privacy.html">Privacy</a> &nbsp;·&nbsp; <a href="mailto:yanlavryushev@gmail.com">Contact</a></p>
  <p style="margin-top:8px;">Sustain is a wellness app, not medical advice. If a movement causes pain, stop and check with a physiotherapist or doctor.</p>
</footer>
</body>
</html>
"""


def make_still(ex):
    src = ROOT / "assets" / "videos" / f"{ex['id']}.mp4"
    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)]).decode())
    dst = OUT / "img" / f"{ex['slug']}.jpg"
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{dur * ex['t']:.2f}", "-i", str(src),
                    "-frames:v", "1", "-vf", "scale=540:-2,format=yuvj420p", "-q:v", "5", str(dst)], check=True)


def card(e):
    tier = "Free in the app" if e["tier"] == "free" else "Pro"
    return (f'<a class="card" href="/exercises/{e["slug"]}/"><img src="/exercises/img/{e["slug"]}.jpg" '
            f'alt="{esc(e["name"])}" loading="lazy" width="540" height="960" />'
            f'<div>{esc(e["name"])}<small>{tier}</small></div></a>')


def exercise_page(ex):
    url = f"{SITE}/exercises/{ex['slug']}/"
    img = f"{SITE}/exercises/img/{ex['slug']}.jpg"
    zone_short, zone_app, _ = ZONES[ex["zone"]]
    ld = [
        {
            "@context": "https://schema.org", "@type": "HowTo",
            "name": f"How to do {ex['name']}", "description": ex["desc"], "image": img,
            "totalTime": "PT40S",
            "author": {"@type": "Person", "name": "Ian Lavriushev"},
            "step": [{"@type": "HowToStep", "position": i + 1, "text": s} for i, s in enumerate(ex["steps"])],
        },
        {
            "@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Sustain", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": "Exercises", "item": f"{SITE}/exercises/"},
                {"@type": "ListItem", "position": 3, "name": ex["name"], "item": url},
            ],
        },
    ]
    related = [e for e in EXERCISES if e["zone"] == ex["zone"] and e["slug"] != ex["slug"]][:3]
    tier_line = ("It's one of the 6 free exercises, so it shows up in free breaks too."
                 if ex["tier"] == "free" else "It's part of Sustain Pro, a one-time $19.99 with all 18 exercises.")
    steps = "\n".join(f"        <li>{esc(s)}</li>" for s in ex["steps"])
    mistakes = "\n".join(f"      <li>{esc(m)}</li>" for m in ex["mistakes"])
    return head(f"{ex['title']} | Sustain", ex["desc"], url, img, ld) + f"""
  <nav class="crumbs"><a href="/">Sustain</a> / <a href="/exercises/">Exercises</a> / {esc(zone_short)}</nav>

  <header>
    <p class="label mono">// {esc(zone_app)}</p>
    <h1>{esc(ex['name'])}</h1>
    <p class="lead">{esc(ex['lead'])}</p>
  </header>

  <section>
    <h2>// How to do it</h2>
    <div class="figure-row">
      <div class="still"><img src="/exercises/img/{ex['slug']}.jpg" alt="{esc(ex['name'])}, performed on a mat" width="540" height="960" /></div>
      <ol class="steps">
{steps}
      </ol>
    </div>
    <div class="facts">
      <div class="fact"><b>Works</b><span>{esc(ex['works'])}</span></div>
      <div class="fact"><b>Time</b><span>40 seconds in a Sustain break</span></div>
      <div class="fact"><b>You need</b><span>{'A chair and a wall' if ex['slug'] == 'wall-slides' else 'A mat and a little floor space' + (', plus a sturdy chair' if ex['slug'] == 'copenhagen-side-plank' else '')}</span></div>
    </div>
  </section>

  <section>
    <h2>// The one cue to remember</h2>
    <div class="cue">{esc(CUES[ex['id']])}<small>This is the cue on screen while you follow along in the app.</small></div>
  </section>

  <section>
    <h2>// Common mistakes</h2>
    <ul class="plain">
{mistakes}
    </ul>
  </section>

  <section>
    <h2>// Make it easier</h2>
    <p class="body">{esc(ex['easier'])}</p>
  </section>

  <section>
    <div class="cta">
      <h3>Do it between work sessions</h3>
      <p>Sustain is a focus timer that ends every session with a 2-minute follow-along break: three filmed exercises, 40 seconds each. {esc(ex['name'])} is one of them. {tier_line}</p>
      <a class="btn" href="{APP_STORE}">Download on App Store</a>
    </div>
  </section>

  <section>
    <h2>// More for the {esc(zone_short.lower())}</h2>
    <div class="grid">
      {''.join(card(e) for e in related)}
    </div>
    <p class="note" style="margin-top:16px;"><a href="/exercises/">All 18 exercises →</a></p>
  </section>
""" + FOOT


def hub_page():
    url = f"{SITE}/exercises/"
    title = "18 Mobility Exercises for Developers & Desk Workers | Sustain"
    desc = ("Floor mobility exercises for people who sit all day: neck and upper back, hips, and core. "
            "Step-by-step form cues for each, filmed for Sustain's 2-minute focus-timer breaks.")
    ld = {
        "@context": "https://schema.org", "@type": "ItemList", "name": "Sustain mobility exercises",
        "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/exercises/{e['slug']}/",
                             "name": e["name"]} for i, e in enumerate(EXERCISES)],
    }
    body = ""
    for z, (short, app_name, intro) in ZONES.items():
        items = [e for e in EXERCISES if e["zone"] == z]
        body += f"""
  <section id="{z}">
    <h2>// {esc(short)} · {len(items)}</h2>
    <p class="zone-intro">{esc(intro)}</p>
    <div class="grid">
      {''.join(card(e) for e in items)}
    </div>
  </section>
"""
    return head(title, desc, url, f"{SITE}/og-image.png", ld) + f"""
  <nav class="crumbs"><a href="/">Sustain</a> / Exercises</nav>
  <header>
    <p class="label mono">// Exercise library</p>
    <h1>Mobility exercises for people who sit all day</h1>
    <p class="lead">18 floor exercises for the neck and upper back, hips, and core, each with steps, the one cue to remember and the mistakes to avoid. In Sustain they come three at a time, 40 seconds each, after every focus session.</p>
  </header>
{body}
  <section>
    <div class="cta">
      <h3>Get them as 2-minute breaks</h3>
      <p>Start a 45-minute focus session. When it ends, Sustain walks you through three of these on video. Free on iPhone; Pro is a one-time $19.99 for all 18.</p>
      <a class="btn" href="{APP_STORE}">Download on App Store</a>
    </div>
  </section>
""" + FOOT


def sitemap():
    urls = [("/", "1.0"), ("/exercises/", "0.9")] + [(f"/exercises/{e['slug']}/", "0.8") for e in EXERCISES] + [("/privacy.html", "0.3")]
    rows = "\n".join(f"  <url>\n    <loc>{SITE}{u}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <priority>{p}</priority>\n  </url>"
                     for u, p in urls)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{rows}\n</urlset>\n'


def main():
    load_cues()
    assert len(EXERCISES) == 18 and all(e["id"] in CUES for e in EXERCISES)
    for e in EXERCISES:
        assert len(e["desc"]) <= 160, (e["slug"], len(e["desc"]))
        assert len(e["title"]) + len(" | Sustain") <= 70, (e["slug"], len(e["title"]))
        make_still(e)
        page = OUT / e["slug"] / "index.html"
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text(exercise_page(e))
    (OUT / "index.html").write_text(hub_page())
    (WEB / "sitemap.xml").write_text(sitemap())
    print(f"Wrote {len(EXERCISES)} exercise pages, the hub and sitemap.xml")


if __name__ == "__main__":
    main()
