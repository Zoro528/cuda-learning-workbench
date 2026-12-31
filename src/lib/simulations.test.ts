import { describe, expect, it } from 'vitest';
import {
  buildMatrixTileSteps,
  buildMemorySteps,
  buildReductionLevels,
  buildTransposeAccesses,
  buildVectorThreads,
} from './simulations';

describe('vectorAdd thread mapping', () => {
  it('maps ten values across three blocks and marks tail lanes out of bounds', () => {
    const threads = buildVectorThreads(10, 4);

    expect(threads).toHaveLength(12);
    expect(threads[4]).toEqual({ block: 1, thread: 0, index: 4, valid: true });
    expect(threads[10]).toEqual({ block: 2, thread: 2, index: 10, valid: false });
  });

  it('validates positive integer launch dimensions', () => {
    expect(() => buildVectorThreads(0, 4)).toThrow(RangeError);
    expect(() => buildVectorThreads(5, 0)).toThrow(RangeError);
    expect(() => buildVectorThreads(4.5, 2)).toThrow(RangeError);
  });
});

describe('memory flow', () => {
  it('keeps Unified Memory accessible on both sides without explicit copy stages', () => {
    const steps = buildMemorySteps('unified');

    expect(steps.map(({ operation }) => operation)).toEqual(['allocate', 'write', 'kernel', 'sync']);
    expect(steps[1]).toMatchObject({ hostHasData: true, deviceHasData: true });
    expect(steps.some(({ operation }) => operation === 'copy')).toBe(false);
  });

  it('shows explicit host-to-device and device-to-host copies around the kernel', () => {
    const steps = buildMemorySteps('explicit');

    expect(steps.map(({ operation }) => operation)).toEqual(['allocate', 'write', 'copy', 'kernel', 'sync', 'copy']);
    expect(steps[2].label).toMatch(/Host → Device/);
    expect(steps[4].label).toMatch(/等待 Kernel/);
    expect(steps[5].label).toMatch(/Device → Host/);
  });
});

describe('shared-memory matrix tiles', () => {
  it('keeps partial edge tiles within bounds for dimensions not divisible by tile size', () => {
    const steps = buildMatrixTileSteps(3, 2, 3, 2);
    const edgeLoad = steps.find((step) => step.blockRow === 1 && step.kTile === 1 && step.phase === 'load');

    expect(steps).toHaveLength(18);
    expect(edgeLoad).toMatchObject({ validRows: 1, validCols: 2, validInner: 1 });
    expect(steps.at(-1)).toMatchObject({ phase: 'store', blockRow: 1, blockCol: 0 });
  });

  it('rejects empty or invalid matrix shapes', () => {
    expect(() => buildMatrixTileSteps(0, 2, 3, 2)).toThrow(RangeError);
    expect(() => buildMatrixTileSteps(2, 2, 2, 0)).toThrow(RangeError);
  });
});

describe('parallel reduction levels', () => {
  it('carries unpaired values until all inputs contribute to the sum', () => {
    const levels = buildReductionLevels([1, 2, 3, 4, 5]);

    expect(levels[1].values).toEqual([3, 7, 5]);
    expect(levels.at(-1)?.values).toEqual([15]);
    expect(levels[1].pairs).toEqual([[0, 1, 3], [2, 3, 7]]);
  });

  it('preserves a single value and rejects empty or non-finite inputs', () => {
    expect(buildReductionLevels([9])).toEqual([{ values: [9], pairs: [] }]);
    expect(() => buildReductionLevels([])).toThrow(RangeError);
    expect(() => buildReductionLevels([1, Number.NaN])).toThrow(RangeError);
  });
});

describe('transpose access patterns', () => {
  it('shows a strided naive write and contiguous shared-tile write pattern', () => {
    const naiveRead = buildTransposeAccesses(4, 4, 4, 'naive', 'read');
    const naiveWrite = buildTransposeAccesses(4, 4, 4, 'naive', 'write');
    const coalescedRead = buildTransposeAccesses(4, 4, 4, 'coalesced', 'read');
    const coalescedWrite = buildTransposeAccesses(4, 4, 4, 'coalesced', 'write');

    expect(naiveRead.map(({ index }) => index)).toEqual([0, 1, 2, 3]);
    expect(naiveWrite.map(({ index }) => index)).toEqual([0, 4, 8, 12]);
    expect(coalescedRead.map(({ index }) => index)).toEqual([0, 1, 2, 3]);
    expect(coalescedWrite.map(({ index }) => index)).toEqual([0, 1, 2, 3]);
    expect(coalescedWrite.map(({ row, col }) => [row, col])).toEqual([[0, 0], [0, 1], [0, 2], [0, 3]]);
  });

  it('limits lanes to valid edge dimensions', () => {
    expect(buildTransposeAccesses(2, 5, 4, 'naive', 'read')).toHaveLength(4);
    const naiveWrites = buildTransposeAccesses(2, 5, 4, 'naive', 'write');
    const coalescedWrites = buildTransposeAccesses(2, 5, 4, 'coalesced', 'write');

    expect(naiveWrites.map(({ index, sourceIndex }) => [index, sourceIndex])).toEqual([[0, 0], [2, 1], [4, 2], [6, 3]]);
    expect(coalescedWrites.map(({ index, row, col, sourceIndex, valid }) => [index, row, col, sourceIndex, valid])).toEqual([
      [0, 0, 0, 0, true],
      [1, 0, 1, 5, true],
    ]);
    expect(() => buildTransposeAccesses(3, 3, 0, 'naive', 'read')).toThrow(RangeError);
  });
});
