export type Tier = 'free' | 'pro';

/** The three real anatomical zones the 18 filmed exercises cover. */
export type ExerciseZone = 'neck' | 'hips' | 'core';

export interface WorkMode {
  id: string;
  label: string;
  workMinutes: number;
  breakMinutes: number;
}

export type TimerPhase = 'idle' | 'work' | 'break';

/** How a break-video session was entered. */
export type BreakSource = 'auto' | 'zone';
