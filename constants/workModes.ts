import type { WorkMode } from '@/types';

export const WORK_MODES: WorkMode[] = [
  { id: 'code', label: 'Code Mode', workMinutes: 50 },
  { id: 'review', label: 'Review Mode', workMinutes: 25 },
  { id: 'debug', label: 'Debug Sprint', workMinutes: 90 },
];
