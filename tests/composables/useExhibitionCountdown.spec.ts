import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, type VNode } from 'vue';

import {
  useExhibitionCountdown,
  type IUseExhibitionCountdownReturn,
} from '../../composables/useExhibitionCountdown';

const mountAt = async (date: string): Promise<IUseExhibitionCountdownReturn> => {
  vi.setSystemTime(new Date(date));
  let countdown!: IUseExhibitionCountdownReturn;
  mount(
    defineComponent({
      setup(): () => VNode {
        countdown = useExhibitionCountdown();
        return (): VNode => h('div');
      },
    })
  );
  await nextTick();
  return countdown;
};

describe('useExhibitionCountdown', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers();
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it("décompte jusqu'au 1er février 2027 et avance chaque seconde", async (): Promise<void> => {
    const { status, units } = await mountAt('2027-01-30T21:58:57+01:00');
    expect(status.value).toBe('upcoming');
    expect(units.value.map((unit) => unit.value)).toEqual(['01', '02', '01', '03']);

    vi.advanceTimersByTime(1000);
    expect(units.value[3].value).toBe('02');
  });

  it("signale l'exposition ouverte jusqu'au 31 mars inclus", async (): Promise<void> => {
    expect((await mountAt('2027-02-01T00:00:00+01:00')).status.value).toBe('open');
    expect((await mountAt('2027-03-31T23:59:59+02:00')).status.value).toBe('open');
  });

  it("signale l'exposition terminée après le 31 mars", async (): Promise<void> => {
    expect((await mountAt('2027-04-01T00:00:00+02:00')).status.value).toBe('closed');
  });
});
