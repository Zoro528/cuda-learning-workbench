import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePlayback } from './usePlayback';

afterEach(() => vi.useRealTimers());

describe('simulator playback clock', () => {
  it('advances one step per interval and stops at the final step', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => usePlayback(3));

    act(() => result.current.setPlaying(true));
    await act(async () => { await vi.advanceTimersByTimeAsync(900); });
    expect(result.current.step).toBe(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(900); });
    expect(result.current.step).toBe(2);
    expect(result.current.playing).toBe(false);
  });

  it('does not auto-play when the system requests reduced motion', () => {
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => ({ matches: true }) });
    const { result } = renderHook(() => usePlayback(3));

    act(() => result.current.setPlaying(true));

    expect(result.current.playing).toBe(false);
    expect(result.current.step).toBe(0);
  });
});
