import { useEffect, useMemo, useState } from 'react';
import { buildVectorThreads } from '../lib/simulations';
import { PlaybackControls } from './PlaybackControls';
import { usePlayback } from '../lib/usePlayback';

interface Props { onHighlightChange: (highlight?: string) => void; }

export function VectorSimulator({ onHighlightChange }: Props) {
  const [elementCount, setElementCount] = useState(10);
  const [blockSize, setBlockSize] = useState(4);
  const threads = useMemo(() => buildVectorThreads(elementCount, blockSize), [elementCount, blockSize]);
  const playback = usePlayback(threads.length);
  const active = threads[playback.step];

  useEffect(() => { onHighlightChange(active?.valid ? 'thread' : 'guard'); }, [active?.valid, onHighlightChange]);

  const selectElementCount = (value: number) => { setElementCount(value); playback.reset(); };
  const selectBlockSize = (value: number) => { setBlockSize(value); playback.reset(); };

  return (
    <section className="simulator-card" aria-labelledby="simulator-title">
      <div className="simulator-header"><div><span className="simulator-kicker">INTERACTIVE MODEL / 01</span><h2 id="simulator-title">线程如何映射到数组</h2></div><span className="concept-badge"><i />概念模拟</span></div>
      <p className="simulator-intro">选中一个线程，追踪它的 Block、Thread 与全局索引。末尾越界线程会被条件判断拦下。</p>
      <div className="simulator-settings">
        <label>数组长度 <select value={elementCount} onChange={(event) => selectElementCount(Number(event.target.value))}>{[8, 10, 12, 16].map((size) => <option key={size} value={size}>{size} 个元素</option>)}</select></label>
        <label>每块线程数 <select value={blockSize} onChange={(event) => selectBlockSize(Number(event.target.value))}>{[2, 4, 8].map((size) => <option key={size} value={size}>{size} threads</option>)}</select></label>
        <span className="grid-config">gridDim.x = {Math.ceil(elementCount / blockSize)}</span>
      </div>
      <div className="vector-visual" role="group" aria-label={`${elementCount} 个数组元素映射到 ${threads.length} 个线程槽位`}>
        {Array.from({ length: Math.ceil(threads.length / blockSize) }, (_, block) => (
          <div className="vector-block" key={block}>
            <div className="vector-block-title"><span>Block {block}</span><span>threadIdx.x</span></div>
            <div className="vector-lanes">
              {threads.filter((thread) => thread.block === block).map((thread) => (
                <button aria-label={`Block ${thread.block} Thread ${thread.thread} 索引 ${thread.index}${thread.valid ? '' : ' 越界'}`} aria-pressed={playback.step === thread.index} className={`vector-lane${playback.step === thread.index ? ' selected' : ''}${thread.valid ? '' : ' out-of-range'}`} key={thread.index} onClick={() => playback.setStep(thread.index)} type="button">
                  <span className="lane-thread">T{thread.thread}</span><span className="lane-index">{thread.valid ? `i=${thread.index}` : '越界'}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="array-result">
        <div className="array-label"><span>输出数组 C</span><span>i &lt; N 才写入</span></div>
        <div className="array-cells">{Array.from({ length: elementCount }, (_, index) => <div className={`array-cell${active?.valid && active.index === index ? ' current' : ''}`} key={index}><span>C[{index}]</span><b>{index + 1} + {index + 2} = {2 * index + 3}</b></div>)}</div>
      </div>
      <div className="active-thread-readout" aria-live="polite">
        <span className="readout-label">当前线程</span>
        <code>i = {active?.block} × {blockSize} + {active?.thread} = {active?.index}</code>
        <strong className={active?.valid ? 'valid-result' : 'invalid-result'}>{active?.valid ? `写入 C[${active.index}]` : 'i ≥ N，跳过写入'}</strong>
      </div>
      <PlaybackControls step={playback.step} stepCount={threads.length} playing={playback.playing} speed={playback.speed} onStepChange={playback.setStep} onPlayingChange={playback.setPlaying} onSpeedChange={playback.setSpeed} />
    </section>
  );
}
