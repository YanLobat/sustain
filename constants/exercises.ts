import { mmkv } from '@/stores/storage';
import type { BreakSource, ExerciseZone, Tier } from '@/types';

/**
 * The 18 filmed exercises, mapped to the 3 real anatomical zones they
 * actually cover. Each zone has 6 clips — 2 free, 4 Pro.
 *
 * NOTE: zone/tier assignment was made by eyeballing a still frame from each
 * clip — correct `zone` below if a video landed in the wrong bucket.
 */
export interface Exercise {
  id: string;
  zone: ExerciseZone;
  tier: Tier;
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
  { id: 'IMG_5657', zone: 'neck', tier: 'free', source: require('../exerciseVideos/IMG_5657.MOV') },
  { id: 'IMG_5662', zone: 'neck', tier: 'free', source: require('../exerciseVideos/IMG_5662.MOV') },
  { id: 'IMG_5652', zone: 'neck', tier: 'pro', source: require('../exerciseVideos/IMG_5652.MOV') },
  { id: 'IMG_5658', zone: 'neck', tier: 'pro', source: require('../exerciseVideos/IMG_5658.MOV') },
  { id: 'IMG_5647', zone: 'neck', tier: 'pro', source: require('../exerciseVideos/IMG_5647.MOV') },
  { id: 'IMG_5654', zone: 'neck', tier: 'pro', source: require('../exerciseVideos/IMG_5654.MOV') },

  // Hip Decompress
  { id: 'IMG_5643', zone: 'hips', tier: 'free', source: require('../exerciseVideos/IMG_5643.MOV') },
  { id: 'IMG_5648', zone: 'hips', tier: 'free', source: require('../exerciseVideos/IMG_5648.MOV') },
  { id: 'IMG_5646', zone: 'hips', tier: 'pro', source: require('../exerciseVideos/IMG_5646.MOV') },
  { id: 'IMG_5650', zone: 'hips', tier: 'pro', source: require('../exerciseVideos/IMG_5650.MOV') },
  { id: 'IMG_5664', zone: 'hips', tier: 'pro', source: require('../exerciseVideos/IMG_5664.MOV') },
  { id: 'IMG_5665', zone: 'hips', tier: 'pro', source: require('../exerciseVideos/IMG_5665.MOV') },

  // Full Body Reboot (core & stability)
  { id: 'IMG_5656', zone: 'core', tier: 'free', source: require('../exerciseVideos/IMG_5656.MOV') },
  { id: 'IMG_5653', zone: 'core', tier: 'free', source: require('../exerciseVideos/IMG_5653.MOV') },
  { id: 'IMG_5649', zone: 'core', tier: 'pro', source: require('../exerciseVideos/IMG_5649.MOV') },
  { id: 'IMG_5651', zone: 'core', tier: 'pro', source: require('../exerciseVideos/IMG_5651.MOV') },
  { id: 'IMG_5655', zone: 'core', tier: 'pro', source: require('../exerciseVideos/IMG_5655.MOV') },
  { id: 'IMG_5663', zone: 'core', tier: 'pro', source: require('../exerciseVideos/IMG_5663.MOV') },
];

export const VIDEOS_PER_BREAK = 3;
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
 * No-repeat "deck" per pool (auto / each zone), persisted in MMKV.
 *
 * Each pool only has 6 clips and a break deals 3, so a literal "no repeats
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
 *  - `auto` (post-work-timer break, always free): the 6 free clips.
 *  - `zone` (Quick Targeted Relief, Pro-only): that zone's 6 clips.
 * Draws from a persisted no-repeat deck (see above) rather than a fresh
 * independent random pick every time.
 */
export function pickBreakVideos(
  source: BreakSource,
  zone?: ExerciseZone,
): number[] {
  const pool =
    source === 'zone' && zone
      ? EXERCISES.filter((e) => e.zone === zone)
      : FREE_EXERCISES;
  const poolIds = pool.map((e) => e.id);
  const poolKey = source === 'zone' && zone ? `zone:${zone}` : 'auto';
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

  return dealt.map((id) => byId.get(id)!.source);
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
