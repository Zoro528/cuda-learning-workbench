export interface VectorThread {
  block: number;
  thread: number;
  index: number;
  valid: boolean;
}

export type MemoryOperation = 'allocate' | 'write' | 'copy' | 'kernel' | 'sync';

export interface MemoryStep {
  label: string;
  hostHasData: boolean;
  deviceHasData: boolean;
  operation: MemoryOperation;
  codeHighlight: string;
}

export type MatrixPhase = 'load' | 'sync' | 'multiply' | 'store';

export interface MatrixStep {
  blockRow: number;
  blockCol: number;
  kTile: number;
  phase: MatrixPhase;
  rowStart: number;
  colStart: number;
  kStart: number;
  validRows: number;
  validCols: number;
  validInner: number;
  codeHighlight: string;
}

export type ReductionPair = [leftIndex: number, rightIndex: number, sum: number];

export interface ReductionLevel {
  values: number[];
  pairs: ReductionPair[];
}

export interface TransposeAccess {
  lane: number;
  index: number;
  row: number;
  col: number;
  sourceIndex: number;
  valid: boolean;
}

export type TransposeMode = 'naive' | 'coalesced';
export type TransposePhase = 'read' | 'write';

function assertPositiveIntegers(...values: number[]): void {
  if (values.some((value) => !Number.isInteger(value) || value <= 0)) {
    throw new RangeError('Dimensions must be positive integers.');
  }
}

export function buildVectorThreads(elementCount: number, blockSize: number): VectorThread[] {
  assertPositiveIntegers(elementCount, blockSize);
  const blockCount = Math.ceil(elementCount / blockSize);

  return Array.from({ length: blockCount * blockSize }, (_, index) => ({
    block: Math.floor(index / blockSize),
    thread: index % blockSize,
    index,
    valid: index < elementCount,
  }));
}

export function buildMemorySteps(mode: 'unified' | 'explicit'): MemoryStep[] {
  if (mode === 'unified') {
    return [
      { label: '分配 Unified Memory 缓冲区', hostHasData: false, deviceHasData: false, operation: 'allocate', codeHighlight: 'allocate' },
      { label: 'Host 写入输入值；同一分配对 Host 与 Device 可访问', hostHasData: true, deviceHasData: true, operation: 'write', codeHighlight: 'write' },
      { label: 'Kernel 读取输入并写入结果', hostHasData: true, deviceHasData: true, operation: 'kernel', codeHighlight: 'kernel' },
      { label: '同步后，Host 读取计算结果', hostHasData: true, deviceHasData: true, operation: 'sync', codeHighlight: 'sync' },
    ];
  }

  if (mode !== 'explicit') throw new RangeError('Unknown memory mode.');

  return [
    { label: '分别准备 Host 与 Device 缓冲区', hostHasData: false, deviceHasData: false, operation: 'allocate', codeHighlight: 'allocate' },
    { label: 'Host 写入输入数组', hostHasData: true, deviceHasData: false, operation: 'write', codeHighlight: 'write' },
    { label: 'Host → Device：复制输入数据', hostHasData: true, deviceHasData: true, operation: 'copy', codeHighlight: 'copy' },
    { label: 'Device 执行 Kernel', hostHasData: true, deviceHasData: true, operation: 'kernel', codeHighlight: 'kernel' },
    { label: '等待 Kernel 完成（cudaDeviceSynchronize）', hostHasData: true, deviceHasData: true, operation: 'sync', codeHighlight: 'sync' },
    { label: 'Device → Host：复制输出结果', hostHasData: true, deviceHasData: true, operation: 'copy', codeHighlight: 'copy' },
  ];
}

export function buildMatrixTileSteps(rows: number, cols: number, inner: number, tileSize: number): MatrixStep[] {
  assertPositiveIntegers(rows, cols, inner, tileSize);
  const blockRows = Math.ceil(rows / tileSize);
  const blockCols = Math.ceil(cols / tileSize);
  const innerTiles = Math.ceil(inner / tileSize);
  const steps: MatrixStep[] = [];

  for (let blockRow = 0; blockRow < blockRows; blockRow += 1) {
    for (let blockCol = 0; blockCol < blockCols; blockCol += 1) {
      for (let kTile = 0; kTile < innerTiles; kTile += 1) {
        const common = {
          blockRow,
          blockCol,
          kTile,
          rowStart: blockRow * tileSize,
          colStart: blockCol * tileSize,
          kStart: kTile * tileSize,
          validRows: Math.min(tileSize, rows - blockRow * tileSize),
          validCols: Math.min(tileSize, cols - blockCol * tileSize),
          validInner: Math.min(tileSize, inner - kTile * tileSize),
        };
        steps.push({ ...common, phase: 'load', codeHighlight: 'load' });
        steps.push({ ...common, phase: 'sync', codeHighlight: 'sync' });
        steps.push({ ...common, phase: 'multiply', codeHighlight: 'multiply' });
        steps.push({ ...common, phase: 'sync', codeHighlight: 'sync' });
      }
      steps.push({
        blockRow,
        blockCol,
        kTile: innerTiles - 1,
        rowStart: blockRow * tileSize,
        colStart: blockCol * tileSize,
        kStart: (innerTiles - 1) * tileSize,
        validRows: Math.min(tileSize, rows - blockRow * tileSize),
        validCols: Math.min(tileSize, cols - blockCol * tileSize),
        validInner: Math.min(tileSize, inner - (innerTiles - 1) * tileSize),
        phase: 'store',
        codeHighlight: 'store',
      });
    }
  }

  return steps;
}

export function buildReductionLevels(values: number[]): ReductionLevel[] {
  if (values.length === 0 || values.some((value) => !Number.isFinite(value))) {
    throw new RangeError('Reduction requires at least one finite value.');
  }

  const levels: ReductionLevel[] = [{ values: [...values], pairs: [] }];
  let current = [...values];

  while (current.length > 1) {
    const next: number[] = [];
    const pairs: ReductionPair[] = [];

    for (let index = 0; index < current.length; index += 2) {
      if (index + 1 < current.length) {
        const sum = current[index] + current[index + 1];
        pairs.push([index, index + 1, sum]);
        next.push(sum);
      } else {
        next.push(current[index]);
      }
    }

    levels.push({ values: next, pairs });
    current = next;
  }

  return levels;
}

export function buildTransposeAccesses(rows: number, cols: number, tileSize: number, mode: TransposeMode, phase: TransposePhase): TransposeAccess[] {
  assertPositiveIntegers(rows, cols, tileSize);
  if (mode !== 'naive' && mode !== 'coalesced') throw new RangeError('Unknown transpose mode.');
  if (phase !== 'read' && phase !== 'write') throw new RangeError('Unknown transpose phase.');

  const laneCount = phase === 'read'
    ? Math.min(tileSize, cols)
    : Math.min(tileSize, mode === 'naive' ? cols : rows);

  return Array.from({ length: laneCount }, (_, lane) => {
    if (phase === 'read') {
      return { lane, index: lane, row: 0, col: lane, sourceIndex: lane, valid: lane < cols };
    }

    const row = mode === 'naive' ? lane : 0;
    const col = mode === 'naive' ? 0 : lane;
    const sourceIndex = mode === 'naive' ? lane : lane * cols;
    return {
      lane,
      index: row * rows + col,
      row,
      col,
      sourceIndex,
      valid: row < cols && col < rows && sourceIndex < rows * cols,
    };
  });
}
