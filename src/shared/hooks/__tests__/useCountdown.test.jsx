import { describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountdown } from '@/shared/hooks/useCountdown.js';

describe('useCountdown', () => {
  it('ticks every second and updates countdown text', () => {
    vi.useFakeTimers();
    const target = new Date(Date.now() + 120_000).toISOString();
    const { result } = renderHook(() => useCountdown(target));

    const initial = result.current.text;
    expect(initial).toMatch(/^Safe for /);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.text).not.toBe(initial);
    vi.useRealTimers();
  });
});
