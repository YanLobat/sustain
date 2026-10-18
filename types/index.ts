export type Tier = 'free' | 'pro';

/** The three real anatomical zones the 18 filmed exercises cover. */
export type ExerciseZone = 'neck' | 'hips' | 'core';

export interface WorkMode {
  id: string;
  label: string;
  workMinutes: number;
}

export type TimerPhase = 'idle' | 'work' | 'break';

/**
 * How a break-video session was entered.
 *  - `auto`  — the work timer finished (offers "back to work" afterwards)
 *  - `zone`  — Quick Targeted Relief, Pro-only
 *  - `quick` — the free first-run "try it now" reset, no timer attached
 */
export type BreakSource = 'auto' | 'zone' | 'quick';
