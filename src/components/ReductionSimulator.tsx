import { useEffect, useMemo, useState } from 'react';
import { buildReductionLevels } from '../lib/simulations';
import { usePlayback } from '../lib/usePlayback';
import { PlaybackControls } from './PlaybackControls';

interface Props { onHighlightChange: (highlight?: string) => void; }
const initialValues = [4, 1, 7, 3, 5];

export function ReductionSimulator({ onHighlightChange }: Props) {
  const [values, setValues] = useState(initialValues);
  const levels = useMemo(() => buildReductionLevels(values), [values]);
  const playback = usePlayback(levels.length);
  const current = levels[playback.step];
  const pairs = current?.pairs ?? [];
  const finalSum = levels.at(-1)?.values[0] ?? 0;

  useEffect(() => { onHighlightChange('reduce'); }, [onHighlightChange, playback.step]);

  return (
    <section className="simulator-card" aria-labelledby="simulator-title">
      <div className="simulator-header"><div><span className="simulator-kicker">INTERACTIVE MODEL / 04</span><h2 id="simulator-title">部分和逐层合并</h2></div><span className="concept-badge"><i />概念模拟</span></div>
      <p className="simulator-intro">点击输入格改变数值。未配对的尾项会原样进入下一层，不会丢失。</p>
      <div className="reduction-tree" role="group" aria-label={`归约第 ${playback.step + 1} 层，当前和为 ${current?.values.join(', ')}`}>
        {levels.map((level, levelIndex) => (
          <div className={`reduction-level${levelIndex === playback.step ? ' current' : ''}`} key={`level-${levelIndex}`}>
            <div className="reduction-level-label"><span>LEVEL {String(levelIndex).padStart(2, '0')}</span><b>{level.values.length} 项</b></div>
            <div className="reduction-values">{level.values.map((value, index) => <button className={`reduction-value${levelIndex === playback.step ? ' active' : ''}${levelIndex === levels.length - 1 ? ' final' : ''}`} key={`${levelIndex}-${index}`} onClick={() => { if (levelIndex === 0) { const next = [...values]; next[index] = next[index] % 9 + 1; setValues(next); playback.reset(); } }} type="button" aria-label={levelIndex === 0 ? `修改输入 ${index + 1}，当前值 ${value}` : `第 ${levelIndex} 层部分和 ${value}`} disabled={levelIndex !== 0}>{value}</button>)}</div>
            {levelIndex < levels.length - 1 && <div className="reduction-connectors" aria-hidden="true">{level.values.map((_, index) => <i className={pairs.some(([left, right]) => left === index || right === index) ? 'connected' : 'carry'} key={index} />)}</div>}
          </div>
        ))}
      </div>
      <div className="reduction-summary" aria-live="polite"><span>当前阶段</span><strong>{playback.step === 0 ? '每个输入值由一个线程读取' : playback.step === levels.length - 1 ? `最终求和 = ${finalSum}` : `${pairs.length} 对参与合并${current && current.values.length % 2 ? '，剩余 1 项直接保留' : ''}`}</strong></div>
      <PlaybackControls step={playback.step} stepCount={levels.length} playing={playback.playing} speed={playback.speed} onStepChange={(step) => { playback.setStep(step); onHighlightChange('reduce'); }} onPlayingChange={playback.setPlaying} onSpeedChange={playback.setSpeed} />
    </section>
  );
}
