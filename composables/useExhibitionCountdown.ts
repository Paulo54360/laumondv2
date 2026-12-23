import type { ComputedRef } from 'vue';
import { computed, onMounted, onUnmounted, ref } from 'vue';

import { EXHIBITION_END, EXHIBITION_START } from '../utils/exhibition';

export type ExhibitionStatus = 'upcoming' | 'open' | 'closed';

export interface ICountdownUnit {
  key: 'days' | 'hours' | 'minutes' | 'seconds';
  value: string;
}

export interface IUseExhibitionCountdownReturn {
  status: ComputedRef<ExhibitionStatus>;
  units: ComputedRef<ICountdownUnit[]>;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const pad = (value: number): string => value.toString().padStart(2, '0');

const toUnits = (remaining: number): ICountdownUnit[] => [
  { key: 'days', value: pad(Math.floor(remaining / DAY)) },
  { key: 'hours', value: pad(Math.floor((remaining % DAY) / HOUR)) },
  { key: 'minutes', value: pad(Math.floor((remaining % HOUR) / MINUTE)) },
  { key: 'seconds', value: pad(Math.floor((remaining % MINUTE) / SECOND)) },
];

export function useExhibitionCountdown(): IUseExhibitionCountdownReturn {
  // null jusqu'au montage : évite un écart d'hydratation entre serveur et client
  const now = ref<number | null>(null);
  let timer: ReturnType<typeof setInterval> | null = null;

  const status = computed<ExhibitionStatus>(() => {
    const current = now.value ?? 0;
    if (current < EXHIBITION_START.getTime()) return 'upcoming';
    return current < EXHIBITION_END.getTime() ? 'open' : 'closed';
  });

  const units = computed(() =>
    now.value === null
      ? toUnits(0).map((unit) => ({ ...unit, value: '--' }))
      : toUnits(Math.max(0, EXHIBITION_START.getTime() - now.value))
  );

  const tick = (): void => {
    now.value = Date.now();
  };

  onMounted(() => {
    tick();
    timer = setInterval(tick, SECOND);
  });

  onUnmounted(() => {
    if (timer) clearInterval(timer);
  });

  return { status, units };
}
