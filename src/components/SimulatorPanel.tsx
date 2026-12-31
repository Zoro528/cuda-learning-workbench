import type { Lesson, SimulatorKind } from '../types';
import type { ComponentType } from 'react';
import { VectorSimulator } from './VectorSimulator';
import { MemorySimulator } from './MemorySimulator';
import { MatrixSimulator } from './MatrixSimulator';
import { ReductionSimulator } from './ReductionSimulator';
import { TransposeSimulator } from './TransposeSimulator';

interface SimulatorPanelProps {
  lesson: Lesson;
  onHighlightChange: (highlight?: string) => void;
}

const simulators: Record<SimulatorKind, ComponentType<{ onHighlightChange: (highlight?: string) => void }>> = {
  vector: VectorSimulator,
  memory: MemorySimulator,
  matrix: MatrixSimulator,
  reduction: ReductionSimulator,
  transpose: TransposeSimulator,
};

export function SimulatorPanel({ lesson, onHighlightChange }: SimulatorPanelProps) {
  if (!lesson.simulator) return null;
  const Simulator = simulators[lesson.simulator];
  return (
    <div className="simulator-panel">
      <div className="simulation-notice" role="note"><span className="notice-mark" aria-hidden="true">i</span><span>{lesson.simulationNotice}</span></div>
      <Simulator key={lesson.simulator} onHighlightChange={onHighlightChange} />
    </div>
  );
}
