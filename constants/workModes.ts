import type { WorkMode } from '@/types';

export const WORK_MODES: WorkMode[] = [
  { id: 'code', label: 'Code Mode', workMinutes: 50, breakMinutes: 5 },
  { id: 'review', label: 'Review Mode', workMinutes: 25, breakMinutes: 5 },
  { id: 'debug', label: 'Debug Sprint', workMinutes: 90, breakMinutes: 10 },
];
