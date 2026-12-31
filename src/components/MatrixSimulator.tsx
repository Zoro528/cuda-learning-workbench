import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { buildMatrixTileSteps } from '../lib/simulations';
import { usePlayback } from '../lib/usePlayback';
import { PlaybackControls } from './PlaybackControls';

interface Props { onHighlightChange: (highlight?: string) => void; }

export function MatrixSimulator({ onHighlightChange }: Props) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [inner, setInner] = useState(3);
  const [tileSize, setTileSize] = useState(2);
  const steps = useMemo(() => buildMatrixTileSteps(rows, cols, inner, tileSize), [rows, cols, inner, tileSize]);
  const playback = usePlayback(steps.length);
  const current = steps[playback.step];
  const setStep = (step: number) => { playback.setStep(step); onHighlightChange(steps[step]?.codeHighlight); };
  useEffect(() => { onHighlightChange(current?.codeHighlight); }, [current?.codeHighlight, onHighlightChange]);
  const matrix = (name: 'A' | 'B' | 'C') => {
    const matrixRows = name === 'A' ? rows : name === 'B' ? inner : rows;
    const matrixCols = name === 'A' ? inner : cols;
    return Array.from({ length: matrixRows * matrixCols }, (_, index) => {
      const row = Math.floor(index / matrixCols); const col = index % matrixCols;
      let inTile = false;
      if (current && name === 'A') inTile = row >= current.rowStart && row < current.rowStart + current.validRows && col >= current.kStart && col < current.kStart + current.validInner;
      if (current && name === 'B') inTile = row >= current.kStart && row < current.kStart + current.validInner && col >= current.colStart && col < current.colStart + current.validCols;
      if (current && name === 'C') inTile = row >= current.rowStart && row < current.rowStart + current.validRows && col >= current.colStart && col < current.colStart + current.validCols;
      const phaseClass = name === 'C'
        ? current?.phase === 'store' ? 'store' : current?.phase === 'multiply' ? 'multiply' : 'target'
        : current?.phase === 'store' ? '' : current?.phase;
      return <span className={inTile ? `matrix-cell ${phaseClass}` : 'matrix-cell'} key={`${name}-${index}`}>{name}{row}{col}</span>;
    });
  };

  const updateDimension = (update: (value: number) => void, value: string) => {
    update(Number(value));
    playback.reset();
  };

  return (
    <section className="simulator-card" aria-labelledby="simulator-title">
      <div className="simulator-header"><div><span className="simulator-kicker">INTERACTIVE MODEL / 03</span><h2 id="simulator-title">一个 Block 计算一个输出 Tile</h2></div><span className="concept-badge"><i />概念模拟</span></div>
      <p className="simulator-intro">每轮加载 A、B 子块，块内同步后做乘加，再同步以便覆盖共享内存进入下一轮。</p>
      <div className="simulator-settings matrix-settings">
        <label>行数 M<select aria-label="矩阵行数 M" value={rows} onChange={(event) => updateDimension(setRows, event.target.value)}><option value="3">3</option><option value="4">4</option></select></label>
        <label>列数 N<select aria-label="矩阵列数 N" value={cols} onChange={(event) => updateDimension(setCols, event.target.value)}><option value="3">3</option><option value="4">4</option></select></label>
        <label>内积维度 K<select aria-label="内积维度 K" value={inner} onChange={(event) => updateDimension(setInner, event.target.value)}><option value="3">3</option><option value="4">4</option></select></label>
        <label>Tile 边长<select aria-label="Tile 边长" value={tileSize} onChange={(event) => updateDimension(setTileSize, event.target.value)}><option value="1">1 × 1</option><option value="2">2 × 2</option><option value="4">4 × 4</option></select></label>
        <span className="grid-config">Block ({current?.blockRow}, {current?.blockCol}) · K tile {current?.kTile ?? 0}</span>
      </div>
      <div className="matrix-board" role="img" aria-label={`矩阵乘法 A ${rows} × ${inner}，B ${inner} × ${cols}，C ${rows} × ${cols}`}>
        <MatrixGrid name="A" rows={rows} cols={inner} cells={matrix('A')} /><span className="matrix-operator matrix-multiply">×</span><MatrixGrid name="B" rows={inner} cols={cols} cells={matrix('B')} /><span className="matrix-operator matrix-transfer">→</span><MatrixGrid name="C" rows={rows} cols={cols} cells={matrix('C')} />
      </div>
      <div className="matrix-phase-card" aria-live="polite"><span className="phase-index">{String(playback.step + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span><div><strong>{phaseLabel(current?.phase)}</strong><p>{phaseDescription(current?.phase, current?.validRows, current?.validCols, current?.validInner)}</p></div><span className="phase-coordinate">Block {current?.blockRow},{current?.blockCol}</span></div>
      <div className="matrix-phase-track">{(['load', 'sync', 'multiply', 'store'] as const).map((phase) => <button className={`phase-chip${current?.phase === phase ? ' selected' : ''}`} key={phase} onClick={() => { const index = steps.findIndex((step) => step.phase === phase); if (index >= 0) setStep(index); }} type="button">{phaseLabel(phase)}</button>)}</div>
      <PlaybackControls step={playback.step} stepCount={steps.length} playing={playback.playing} speed={playback.speed} onStepChange={setStep} onPlayingChange={playback.setPlaying} onSpeedChange={playback.setSpeed} />
      <div className="matrix-legend"><span><i className="load" />读取 Tile</span><span><i className="multiply" />本轮计算</span><span><i className="target" />输出目标 Tile</span><span><i className="store" />结果写回</span></div>
    </section>
  );
}

function MatrixGrid({ name, rows, cols, cells }: { name: string; rows: number; cols: number; cells: ReactNode[] }) {
  return <div className={`matrix-grid-wrap matrix-grid-${name.toLowerCase()}`}><span className="matrix-grid-label">{name} · {rows} × {cols}</span><div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${cols}, var(--matrix-cell-size))` }}>{cells}</div></div>;
}
function phaseLabel(phase?: string) { return phase === 'load' ? '加载共享内存' : phase === 'sync' ? '块内同步' : phase === 'multiply' ? '乘加累积' : '写回结果'; }
function phaseDescription(phase?: string, rows = 0, cols = 0, inner = 0) {
  if (phase === 'load') return `本轮从 A、B 读取 ${rows} × ${inner} 与 ${inner} × ${cols} 的有效数据。`;
  if (phase === 'sync') return '同一 Block 的线程到达屏障后，才能读取刚加载的数据或进入下一轮。';
  if (phase === 'multiply') return '每个输出位置累加 A、B Tile 的乘积；这些数据由块内线程共同复用。';
  return '累加完成后，将当前 Block 负责的输出 Tile 写回全局内存。';
}
