import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Database, HardDrive, Monitor, ArrowRightLeft } from 'lucide-react';
import { buildMemorySteps } from '../lib/simulations';
import { usePlayback } from '../lib/usePlayback';
import { PlaybackControls } from './PlaybackControls';

interface Props { onHighlightChange: (highlight?: string) => void; }

export function MemorySimulator({ onHighlightChange }: Props) {
  const [mode, setMode] = useState<'unified' | 'explicit'>('unified');
  const steps = useMemo(() => buildMemorySteps(mode), [mode]);
  const playback = usePlayback(steps.length);
  const current = steps[playback.step];
  const setStep = (step: number) => playback.setStep(step);

  useEffect(() => { onHighlightChange(current?.codeHighlight); }, [current?.codeHighlight, onHighlightChange]);

  return (
    <section className="simulator-card" aria-labelledby="simulator-title">
      <div className="simulator-header"><div><span className="simulator-kicker">INTERACTIVE MODEL / 02</span><h2 id="simulator-title">数据经过哪些阶段</h2></div><span className="concept-badge"><i />概念模拟</span></div>
      <p className="simulator-intro">逐步查看数据流。灰色表示当前阶段尚未将数据送到该执行端。</p>
      <div className="transpose-mode memory-mode" role="group" aria-label="内存管理模式"><button className={mode === 'unified' ? 'selected' : ''} onClick={() => { setMode('unified'); playback.reset(); }} type="button">Unified Memory</button><button className={mode === 'explicit' ? 'selected' : ''} onClick={() => { setMode('explicit'); playback.reset(); }} type="button">显式复制</button></div>
      <div className="memory-diagram" role="img" aria-label="Host 与 Device 之间的内存流">
        <MemorySide title="Host / CPU" icon={<Monitor size={17} />} active={current.hostHasData} label={current.hostHasData ? '输入与结果缓冲区' : '尚无计算数据'} />
        <div className={`memory-transfer${current.operation === 'copy' ? ' is-active' : ''}`}><ArrowRightLeft size={17} /><span>{current.operation === 'copy' ? current.label : '互连与显式复制'}</span></div>
        <MemorySide title="Device / GPU" icon={<HardDrive size={17} />} active={current.deviceHasData} label={current.deviceHasData ? '设备缓冲区可用' : '等待 Host → Device'} />
      </div>
      <div className="memory-step-readout" aria-live="polite"><span className="readout-label">阶段 {String(playback.step + 1).padStart(2, '0')}</span><strong>{current.label}</strong><span>操作：{current.operation === 'copy' ? 'cudaMemcpy' : current.operation === 'kernel' ? 'Kernel' : current.operation === 'sync' ? '同步点' : current.operation === 'write' ? 'Host 写入' : '内存分配'}</span></div>
      <div className="memory-stage-list">{steps.map((step, index) => <button className={`memory-stage${playback.step === index ? ' selected' : ''}${playback.step > index ? ' done' : ''}`} key={`${step.operation}-${index}`} onClick={() => setStep(index)} type="button"><span>{String(index + 1).padStart(2, '0')}</span><b>{step.label}</b></button>)}</div>
      <PlaybackControls step={playback.step} stepCount={steps.length} playing={playback.playing} speed={playback.speed} onStepChange={setStep} onPlayingChange={playback.setPlaying} onSpeedChange={playback.setSpeed} />
      <div className="memory-note"><Database size={14} />{mode === 'unified' ? 'Unified Memory 使用单一可访问分配；底层驻留与迁移由运行环境管理，表现会因系统而异。' : '显式内存通过 cudaMemcpy 指定传输时机；此图不表示实际带宽或复制时长。'}</div>
    </section>
  );
}

function MemorySide({ title, icon, active, label }: { title: string; icon: ReactNode; active: boolean; label: string }) {
  return <div className={`memory-side${active ? ' active' : ''}`}><div className="memory-side-title">{icon}{title}</div><div className="memory-slab"><i /><i /><i /><i /></div><span>{label}</span></div>;
}
