import { mmkv } from '@/stores/storage';
import type { BreakSource, ExerciseZone, Tier } from '@/types';
import { LANG } from '@/i18n';
import {
  ENCOURAGEMENTS_RU,
  EXERCISES_RU,
  ZONE_LABELS_RU,
  ZONE_SUBTITLES_RU,
} from '@/i18n/exercises.ru';

/**
 * The 18 filmed exercises, mapped to the 3 anatomical zones they cover
 * (4 neck, 8 hips, 6 full body). Zone breaks are Pro-only; the 6 free clips
 * are spread across zones and make up every free break.
 *
 * Videos are HEVC re-encodes of the originals in `exerciseVideos/`
 * (720p, CRF 28, no audio) — see README for the ffmpeg command.
 */
export interface Exercise {
  id: string;
  zone: ExerciseZone;
  tier: Tier;
  /** Shown on the break screen. */
  name: string;
  /** One-line form cue under the name. */
  cue: string;
  source: number;
}

const ZONE_LABELS_EN: Record<ExerciseZone, string> = {
  neck: 'Desk Neck & Upper Back',
  hips: 'Hip Decompress',
  core: 'Full Body Reboot',
};

const ZONE_SUBTITLES_EN: Record<ExerciseZone, string> = {
  neck: 'Unwind the neck, shoulders & thoracic spine',
  hips: 'Open up the hips after hours in a chair',
  core: 'Core stability + a mix of everything',
};

export const ZONE_LABELS = LANG === 'ru' ? ZONE_LABELS_RU : ZONE_LABELS_EN;
export const ZONE_SUBTITLES = LANG === 'ru' ? ZONE_SUBTITLES_RU : ZONE_SUBTITLES_EN;

/** English source of truth (the website generator reads the cues from here). */
const EXERCISES_EN: Exercise[] = [
  // Neck & Upper Back
  {
    id: 'IMG_5657', zone: 'neck', tier: 'free',
    name: 'Sphinx',
    cue: 'Forearms under shoulders, long neck — breathe into the upper back.',
    source: require('../assets/videos/IMG_5657.mp4'),
  },
  {
    id: 'IMG_5662', zone: 'neck', tier: 'free',
    name: 'Puppy Stretch',
    cue: 'Hips over knees, walk the hands forward, let the chest melt down.',
    source: require('../assets/videos/IMG_5662.mp4'),
  },
  {
    id: 'IMG_5656', zone: 'neck', tier: 'free',
    name: 'Forearm Scapular Push-Up',
    cue: 'From a forearm plank, push the floor away with your shoulder blades, then sink back slowly.',
    source: require('../assets/videos/IMG_5656.mp4'),
  },
  {
    id: 'IMG_5658', zone: 'neck', tier: 'pro',
    name: 'Seated Wall Slides',
    cue: 'Arms in a W against the wall, slide up without arching the low back.',
    source: require('../assets/videos/IMG_5658.mp4'),
  },

  // Hip Decompress
  {
    id: 'IMG_5643', zone: 'hips', tier: 'free',
    name: 'Butterfly',
    cue: 'Soles together, sit tall, let the knees drop. Breathe slowly.',
    source: require('../assets/videos/IMG_5643.mp4'),
  },
  {
    id: 'IMG_5648', zone: 'hips', tier: 'free',
    name: 'Sumo Squat Hold',
    cue: 'Feet wide, toes out — sink the hips and press the knees out.',
    source: require('../assets/videos/IMG_5648.mp4'),
  },
  {
    id: 'IMG_5647', zone: 'hips', tier: 'pro',
    name: '90/90 Rotation Reach',
    cue: 'Front leg turns out, back leg turns in. Sit tall — reach and rotate over each leg.',
    source: require('../assets/videos/IMG_5647.mp4'),
  },
  {
    id: 'IMG_5646', zone: 'hips', tier: 'pro',
    name: 'Half-Kneeling Hip Flexor',
    cue: 'Tuck the pelvis, then shift forward until the front of the hip opens.',
    source: require('../assets/videos/IMG_5646.mp4'),
  },
  {
    id: 'IMG_5650', zone: 'hips', tier: 'pro',
    name: 'Adductor Rock-Back',
    cue: 'One leg out to the side, flat back — rock the hips back and forth.',
    source: require('../assets/videos/IMG_5650.mp4'),
  },
  {
    id: 'IMG_5664', zone: 'hips', tier: 'pro',
    name: 'Half Frog Pose',
    cue: 'Prop up on the opposite forearm. Draw one heel toward your hip with the same-side hand; hips stay down.',
    source: require('../assets/videos/IMG_5664.mp4'),
  },
  {
    id: 'IMG_5665', zone: 'hips', tier: 'pro',
    name: 'Pigeon',
    cue: 'Front shin across, back leg long — fold forward over the front leg.',
    source: require('../assets/videos/IMG_5665.mp4'),
  },
  {
    id: 'IMG_5651', zone: 'hips', tier: 'pro',
    name: 'Lunge Knee Drops',
    cue: 'Front knee at 90°, back leg long — lower the back knee to the mat, then lift it again.',
    source: require('../assets/videos/IMG_5651.mp4'),
  },

  // Full Body Reboot (core & stability)
  {
    id: 'IMG_5653', zone: 'core', tier: 'free',
    name: 'Toe-Down Bird Dog',
    cue: 'Reach opposite arm and leg long — arm level with the floor, toes of the straight leg stay on the mat.',
    source: require('../assets/videos/IMG_5653.mp4'),
  },
  {
    id: 'IMG_5652', zone: 'core', tier: 'pro',
    name: 'Kneeling Step-Out',
    cue: 'From tall kneeling, step one foot forward, find your balance on one knee, then bring it back.',
    source: require('../assets/videos/IMG_5652.mp4'),
  },
  {
    id: 'IMG_5654', zone: 'core', tier: 'pro',
    name: 'Side Plank Crunch',
    cue: 'Side plank on your forearm — draw the top knee to the top elbow, then reach long again.',
    source: require('../assets/videos/IMG_5654.mp4'),
  },
  {
    id: 'IMG_5649', zone: 'core', tier: 'pro',
    name: 'Copenhagen Side Plank',
    cue: 'Top leg on the chair, lift the hips and hold. Switch sides halfway.',
    source: require('../assets/videos/IMG_5649.mp4'),
  },
  {
    id: 'IMG_5655', zone: 'core', tier: 'pro',
    name: 'Dead Bug',
    cue: 'Arms up, then overhead. Pelvis tucked, low abs lightly braced — straighten one leg at a time.',
    source: require('../assets/videos/IMG_5655.mp4'),
  },
  {
    id: 'IMG_5663', zone: 'core', tier: 'pro',
    name: 'Glute Bridge',
    cue: 'Drive through the heels, lift the hips, squeeze at the top.',
    source: require('../assets/videos/IMG_5663.mp4'),
  },
];

/** Names and cues in the UI language (see i18n/). */
export const EXERCISES: Exercise[] =
  LANG === 'ru' ? EXERCISES_EN.map((e) => ({ ...e, ...EXERCISES_RU[e.id] })) : EXERCISES_EN;

export const FREE_EXERCISES = EXERCISES.filter((e) => e.tier === 'free');

/** Fisher–Yates shuffle — does not mutate the input array. */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * No-repeat "deck" per pool (free auto / Pro auto / each zone), persisted in
 * MMKV. Breaks deal from one shuffle of the pool until it runs out, so
 * consecutive breaks don't overlap; on reshuffle the new deck is retried
 * (a few times) so it doesn't open with the exact set just shown.
 * A break deals 3–6 clips (see `breakPlan`), and the free pool holds 6
 * (zones 4–8) — so longer Pro breaks simply cycle the deck faster, and a
 * zone smaller than the plan gives each clip more time (see break-video).
 */
interface Deck {
  order: string[];
  cursor: number;
}

function deckStorageKey(poolKey: string): string {
  return `exercise_deck:${poolKey}`;
}

function loadDeck(poolKey: string): Deck | null {
  const raw = mmkv.getString(deckStorageKey(poolKey));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.order) && typeof parsed?.cursor === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveDeck(poolKey: string, deck: Deck) {
  mmkv.set(deckStorageKey(poolKey), JSON.stringify(deck));
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((id) => setB.has(id));
}

/** Shuffle the pool, retrying (a handful of times) if the deck would open
 * with the exact same ids that were just dealt. */
function freshDeck(poolIds: string[], avoidLeadingSet: string[], count: number): string[] {
  let order = shuffle(poolIds);
  let attempts = 0;
  while (
    avoidLeadingSet.length === count &&
    count < poolIds.length &&
    sameIdSet(order.slice(0, count), avoidLeadingSet) &&
    attempts < 5
  ) {
    order = shuffle(poolIds);
    attempts++;
  }
  return order;
}

/**
 * Pick the video pool for a break.
 *  - `zone` (Quick Targeted Relief, Pro-only): that zone's 6 clips.
 *  - `auto` / `quick`: the 6 free clips — or all 18 for Pro, so the main
 *    work → break loop is where a Pro purchase actually shows up.
 * Draws from a persisted no-repeat deck (see above) rather than a fresh
 * independent random pick every time.
 */
export function pickBreakVideos(
  source: BreakSource,
  zone: ExerciseZone | undefined,
  isPro: boolean,
  count: number,
): Exercise[] {
  const isZone = source === 'zone' && zone;
  const pool = isZone
    ? EXERCISES.filter((e) => e.zone === zone)
    : isPro
      ? EXERCISES
      : FREE_EXERCISES;
  const poolIds = pool.map((e) => e.id);
  const poolKey = isZone ? `zone:${zone}` : isPro ? 'auto:pro' : 'auto';
  const byId = new Map(pool.map((e) => [e.id, e]));
  const n = Math.min(count, poolIds.length);

  let deck = loadDeck(poolKey);

  // Pool composition changed (or first run) — start a fresh deck.
  if (!deck || !sameIdSet(deck.order, poolIds)) {
    deck = { order: shuffle(poolIds), cursor: 0 };
  }

  // Deck exhausted — reshuffle, avoiding an exact repeat of the last deal.
  if (deck.cursor + n > deck.order.length) {
    const lastDealt = deck.order.slice(Math.max(0, deck.cursor - n), deck.cursor);
    deck = { order: freshDeck(poolIds, lastDealt, n), cursor: 0 };
  }

  const dealt = deck.order.slice(deck.cursor, deck.cursor + n);
  deck.cursor += n;
  saveDeck(poolKey, deck);

  return dealt.map((id) => byId.get(id)!);
}

const ENCOURAGEMENTS_EN: string[] = [
  "Nice work — your body just got a well-earned reset.",
  "That's the move. Small breaks, big compounding gains.",
  "Solid recovery rep. Back to it with a clearer head.",
  "You showed up for yourself. That's the whole game.",
  "Loosened up and locked in. Back to it.",
  "Recovery complete. Your future self says thanks.",
  "That's how sustainable careers are built — one break at a time.",
  "Nicely done. Fresh posture, fresh focus.",
];

export const ENCOURAGEMENTS = LANG === 'ru' ? ENCOURAGEMENTS_RU : ENCOURAGEMENTS_EN;

export function pickEncouragement(): string {
  return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
}
