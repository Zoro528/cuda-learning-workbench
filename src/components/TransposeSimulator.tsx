import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowRightLeft } from 'lucide-react';
import { buildTransposeAccesses } from '../lib/simulations';
import { usePlayback } from '../lib/usePlayback';
import { PlaybackControls } from './PlaybackControls';

interface Props { onHighlightChange: (highlight?: string) => void; }

export function TransposeSimulator({ onHighlightChange }: Props) {
  const [mode, setMode] = useState<'naive' | 'coalesced'>('naive');
  const reads = useMemo(() => buildTransposeAccesses(8, 8, 8, mode, 'read'), [mode]);
  const writes = useMemo(() => buildTransposeAccesses(8, 8, 8, mode, 'write'), [mode]);
  const laneCount = Math.max(reads.length, writes.length);
  const playback = usePlayback(laneCount);
  const activeRead = reads[playback.step];
  const activeWrite = writes[playback.step];
  useEffect(() => { onHighlightChange(mode === 'naive' ? 'transpose-naive' : 'transpose-tile'); }, [mode, onHighlightChange, playback.step]);
  const changeMode = (next: 'naive' | 'coalesced') => { setMode(next); playback.reset(); onHighlightChange(next === 'naive' ? 'transpose-naive' : 'transpose-tile'); };

  return (
    <section className="simulator-card" aria-labelledby="simulator-title">
      <div className="simulator-header"><div><span className="simulator-kicker">INTERACTIVE MODEL / 05</span><h2 id="simulator-title">观察一组线程访问的地址</h2></div><span className="concept-badge"><i />概念模拟</span></div>
      <p className="simulator-intro">选择实现后逐线程查看。访问条只展示逻辑线性地址，不推导硬件事务或耗时。</p>
      <div className="transpose-mode" role="group" aria-label="转置访存方案">
        <button className={mode === 'naive' ? 'selected' : ''} onClick={() => changeMode('naive')} type="button">朴素转置</button>
        <button className={mode === 'coalesced' ? 'selected' : ''} onClick={() => changeMode('coalesced')} type="button">Shared-memory Tile</button>
      </div>
      <div className="transpose-access-diagram" role="img" aria-label={mode === 'naive' ? '朴素实现的读阶段连续读取，写阶段按行跨度存储' : 'Tile 实现分别以连续地址执行读阶段和写阶段'}>
        <div className="access-lane-list"><div className="access-axis">LANE</div>{Array.from({ length: laneCount }, (_, lane) => <span className={playback.step === lane ? 'selected' : ''} key={lane}>L{lane}</span>)}</div>
        <div className="access-column"><div className="access-axis"><span>READ / input</span><ArrowRight size={13} /></div><div className="access-cells">{reads.map((access) => <span className={playback.step === access.lane ? 'selected' : ''} key={access.lane}>A[{access.index}]</span>)}</div></div>
        <div className="access-column write-column"><div className="access-axis"><span>WRITE / output</span><ArrowDown size={13} /></div><div className="access-cells">{writes.map((access) => <span className={playback.step === access.lane ? 'selected' : ''} key={access.lane}>B[{access.index}]</span>)}</div></div>
      </div>
      <div className="transpose-readout" aria-live="polite"><ArrowRightLeft size={15} /><span>Lane {playback.step}</span><code>读阶段 A[{activeRead?.index ?? '—'}] · 写阶段 B[{activeWrite?.index ?? '—'}]</code><b>{mode === 'naive' ? `写入间隔 ${8} 个元素` : 'Tile 转置后按连续地址写出'}</b></div>
      <div className="transpose-caveat">Tile 会在 shared memory 中交换元素位置；读阶段和写阶段分别列出逻辑 Lane，不表示同一 Lane 保存相同矩阵元素。shared-memory 排布还可能遇到 bank conflict。</div>
      <PlaybackControls step={playback.step} stepCount={laneCount} playing={playback.playing} speed={playback.speed} onStepChange={playback.setStep} onPlayingChange={playback.setPlaying} onSpeedChange={playback.setSpeed} />
    </section>
  );
}
