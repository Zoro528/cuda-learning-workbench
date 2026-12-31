import { useState } from 'react';
import { Cpu, Layers3 } from 'lucide-react';

export function ExecutionModelDiagram() {
  const [block, setBlock] = useState(0);
  const [thread, setThread] = useState(0);
  const globalIndex = block * 4 + thread;

  return (
    <section className="execution-model-card" aria-labelledby="execution-model-title">
      <div className="execution-model-head"><div><span className="simulator-kicker">CUDA EXECUTION MODEL</span><h2 id="execution-model-title">点选层级，查看线程坐标</h2></div><span className="concept-badge"><i />概念示意</span></div>
      <div className="execution-model-flow">
        <div className="execution-grid-side"><span className="hierarchy-label">GRID / 1D</span><div className="execution-blocks" role="group" aria-label="Grid 中的 Block">
          {[0, 1, 2].map((blockId) => <button aria-label={`选择 Block ${blockId}`} aria-pressed={block === blockId} className={`execution-block${block === blockId ? ' selected' : ''}`} key={blockId} onClick={() => setBlock(blockId)} type="button"><span><Layers3 size={13} />Block {blockId}</span><div className="execution-thread-mini">{[0, 1, 2, 3].map((threadId) => <i className={block === blockId && thread === threadId ? 'selected' : ''} key={threadId} />)}</div></button>)}
        </div></div>
        <div className="execution-model-arrow" aria-hidden="true">→</div>
        <div className="execution-thread-side"><span className="hierarchy-label">THREAD BLOCK</span><div className="execution-threads" role="group" aria-label={`Block ${block} 中的 Thread`}>
          {[0, 1, 2, 3].map((threadId) => <button aria-label={`选择 Block ${block} Thread ${threadId}`} aria-pressed={thread === threadId} className={`execution-thread${thread === threadId ? ' selected' : ''}`} key={threadId} onClick={() => setThread(threadId)} type="button"><Cpu size={13} /><span>Thread {threadId}</span></button>)}
        </div></div>
      </div>
      <div className="execution-model-readout" aria-live="polite"><span className="readout-label">当前选择</span><code>blockIdx.x = {block} · threadIdx.x = {thread}</code><strong>全局索引 i = {block} × 4 + {thread} = {globalIndex}</strong><p>{block === 0 ? '同一个 Block 中的线程可以通过 shared memory 协作。' : `此线程属于 Block ${block}；块内可通过 shared memory 协作。`}</p></div>
    </section>
  );
}
