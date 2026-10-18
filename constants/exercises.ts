import { mmkv } from '@/stores/storage';
import type { BreakSource, ExerciseZone, Tier } from '@/types';

/**
 * The 18 filmed exercises, mapped to the 3 anatomical zones they cover.
 * Each zone has 6 clips — 2 free, 4 Pro.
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

export const ZONE_LABELS: Record<ExerciseZone, string> = {
  neck: 'Desk Neck & Upper Back',
  hips: 'Hip Decompress',
  core: 'Full Body Reboot',
};

export const ZONE_SUBTITLES: Record<ExerciseZone, string> = {
  neck: 'Unwind the neck, shoulders & thoracic spine',
  hips: 'Open up the hips after hours in a chair',
  core: 'Core stability + a mix of everything',
};

export const EXERCISES: Exercise[] = [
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
    id: 'IMG_5652', zone: 'neck', tier: 'pro',
    name: 'Kneeling T-Spine Rotation',
    cue: 'Tall kneeling, hips still — turn slowly from the upper back.',
    source: require('../assets/videos/IMG_5652.mp4'),
  },
  {
    id: 'IMG_5658', zone: 'neck', tier: 'pro',
    name: 'Seated Wall Slides',
    cue: 'Arms in a W against the wall, slide up without arching the low back.',
    source: require('../assets/videos/IMG_5658.mp4'),
  },
  {
    id: 'IMG_5647', zone: 'neck', tier: 'pro',
    name: 'Seated Rotation Reach',
    cue: 'Sit tall, reach and rotate through the ribs, not the lower back.',
    source: require('../assets/videos/IMG_5647.mp4'),
  },
  {
    id: 'IMG_5654', zone: 'neck', tier: 'pro',
    name: 'Side-Lying Open Book',
    cue: 'On your side, open the top arm and follow it with your eyes.',
    source: require('../assets/videos/IMG_5654.mp4'),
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
    name: 'Prone Scorpion',
    cue: 'Face down, arms wide — reach one foot up and across, slow and controlled.',
    source: require('../assets/videos/IMG_5664.mp4'),
  },
  {
    id: 'IMG_5665', zone: 'hips', tier: 'pro',
    name: 'Pigeon',
    cue: 'Front shin across, back leg long — fold forward over the front leg.',
    source: require('../assets/videos/IMG_5665.mp4'),
  },

  // Full Body Reboot (core & stability)
  {
    id: 'IMG_5656', zone: 'core', tier: 'free',
    name: 'Kneeling Forearm Plank',
    cue: 'Forearms under shoulders, knees down — brace the belly, long spine.',
    source: require('../assets/videos/IMG_5656.mp4'),
  },
  {
    id: 'IMG_5653', zone: 'core', tier: 'free',
    name: 'Cat-Cow',
    cue: 'On hands and knees, round and arch the spine with your breath.',
    source: require('../assets/videos/IMG_5653.mp4'),
  },
  {
    id: 'IMG_5649', zone: 'core', tier: 'pro',
    name: 'Copenhagen Side Plank',
    cue: 'Top leg on the chair, lift the hips and hold. Switch sides halfway.',
    source: require('../assets/videos/IMG_5649.mp4'),
  },
  {
    id: 'IMG_5651', zone: 'core', tier: 'pro',
    name: 'Bear Hold',
    cue: 'Knees hover an inch off the floor, flat back, breathe.',
    source: require('../assets/videos/IMG_5651.mp4'),
  },
  {
    id: 'IMG_5655', zone: 'core', tier: 'pro',
    name: 'Dead Bug',
    cue: 'Low back pressed down — lower the opposite arm and leg slowly.',
    source: require('../assets/videos/IMG_5655.mp4'),
  },
  {
    id: 'IMG_5663', zone: 'core', tier: 'pro',
    name: 'Glute Bridge',
    cue: 'Drive through the heels, lift the hips, squeeze at the top.',
    source: require('../assets/videos/IMG_5663.mp4'),
  },
];

export const VIDEOS_PER_BREAK = 3;
/** Follow-along time per exercise — the clip loops until it runs out. Long
 * enough to get down on the mat and hold, and to see the longest (~39s)
 * clip play through at least once. */
export const EXERCISE_SECONDS = 40;
/** Whole break, rounded for copy: "2-min reset". */
export const BREAK_MINUTES = Math.round((VIDEOS_PER_BREAK * EXERCISE_SECONDS) / 60);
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
 * MMKV.
 *
 * The free and zone pools only have 6 clips and a break deals 3, so a literal "no repeats
 * for 3 sessions" is mathematically impossible (6 ÷ 3 = 2) — there just
 * aren't 9 distinct clips to hand out. What we *can* guarantee, and do:
 *   - Session 1 and 2 are dealt from one shuffle of the full 6-clip pool,
 *     split in half — zero overlap between them, guaranteed.
 *   - When the deck runs out (every 2 sessions), it's reshuffled, retrying
 *     until the new deck's first 3 aren't the exact same set as the last
 *     3 just shown — so session 3 can't be an identical repeat of session 2.
 *   - Beyond that it's a fresh shuffle each time, same as before.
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
 * with the exact same 3 ids that were just dealt. */
function freshDeck(poolIds: string[], avoidLeadingSet: string[]): string[] {
  let order = shuffle(poolIds);
  let attempts = 0;
  while (
    avoidLeadingSet.length === VIDEOS_PER_BREAK &&
    sameIdSet(order.slice(0, VIDEOS_PER_BREAK), avoidLeadingSet) &&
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

  let deck = loadDeck(poolKey);

  // Pool composition changed (or first run) — start a fresh deck.
  if (!deck || !sameIdSet(deck.order, poolIds)) {
    deck = { order: shuffle(poolIds), cursor: 0 };
  }

  // Deck exhausted — reshuffle, avoiding an exact repeat of the last deal.
  if (deck.cursor + VIDEOS_PER_BREAK > deck.order.length) {
    const lastDealt = deck.order.slice(
      Math.max(0, deck.order.length - VIDEOS_PER_BREAK),
    );
    deck = { order: freshDeck(poolIds, lastDealt), cursor: 0 };
  }

  const dealt = deck.order.slice(deck.cursor, deck.cursor + VIDEOS_PER_BREAK);
  deck.cursor += VIDEOS_PER_BREAK;
  saveDeck(poolKey, deck);

  return dealt.map((id) => byId.get(id)!);
}

export const ENCOURAGEMENTS: string[] = [
  "Nice work — your body just got a well-earned reset.",
  "That's the move. Small breaks, big compounding gains.",
  "Solid recovery rep. Back to it with a clearer head.",
  "You showed up for yourself. That's the whole game.",
  "Loosened up and locked in. Let's keep shipping.",
  "Recovery complete. Your future self says thanks.",
  "That's how sustainable careers are built — one break at a time.",
  "Nicely done. Fresh posture, fresh focus.",
];

export function pickEncouragement(): string {
  return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
}
