import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';

interface PlaybackControlsProps {
  step: number;
  stepCount: number;
  playing: boolean;
  speed: number;
  onStepChange: (step: number) => void;
  onPlayingChange: (playing: boolean) => void;
  onSpeedChange: (speed: number) => void;
}

export function PlaybackControls({ step, stepCount, playing, speed, onStepChange, onPlayingChange, onSpeedChange }: PlaybackControlsProps) {
  const lastStep = Math.max(0, stepCount - 1);
  const currentStep = Math.min(Math.max(step, 0), lastStep);

  return (
    <div className="playback-controls" role="group" aria-label="模拟步骤控制">
      <div className="playback-buttons">
        <button className="control-button play-button" aria-label={playing ? '暂停' : '播放'} onClick={() => onPlayingChange(!playing)} type="button">
          {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
        </button>
        <button className="control-button" aria-label="下一步" onClick={() => onStepChange(Math.min(lastStep, currentStep + 1))} disabled={currentStep >= lastStep} type="button"><StepForward size={15} /></button>
        <button className="control-button" aria-label="重置" onClick={() => { onPlayingChange(false); onStepChange(0); }} type="button"><RotateCcw size={14} /></button>
        <span className="step-count" aria-live="polite">{String(currentStep + 1).padStart(2, '0')} / {String(Math.max(stepCount, 1)).padStart(2, '0')}</span>
      </div>
      <label className="speed-control">速度
        <select aria-label="播放速度" value={speed} onChange={(event) => onSpeedChange(Number(event.target.value))}>
          <option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option>
        </select>
      </label>
      <input aria-label="模拟步骤" className="step-range" type="range" min="0" max={lastStep} value={currentStep} onChange={(event) => onStepChange(Number(event.target.value))} />
    </div>
  );
}
