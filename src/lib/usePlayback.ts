import { useEffect, useState } from 'react';

export function usePlayback(stepCount: number) {
  const lastStep = Math.max(0, stepCount - 1);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setStep((current) => Math.min(current, lastStep));
  }, [lastStep]);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      return;
    }
    if (step >= lastStep) {
      setPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStep((current) => Math.min(lastStep, current + 1));
    }, 900 / speed);
    return () => window.clearTimeout(timer);
  }, [lastStep, playing, speed, step]);

  const reset = () => {
    setPlaying(false);
    setStep(0);
  };

  return { step, setStep, playing, setPlaying, speed, setSpeed, reset };
}
