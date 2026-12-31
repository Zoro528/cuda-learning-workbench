import type { SourceLink } from '../types';

const sample = (label: string, path: string): SourceLink => ({
  label,
  url: `https://github.com/NVIDIA/cuda-samples/tree/master/${path}`,
});

const guide = (label: string, path: string): SourceLink => ({
  label,
  url: `https://docs.nvidia.com/cuda/cuda-programming-guide/${path}`,
});

export const sources = {
  execution: [
    guide('CUDA 编程模型', '01-introduction/programming-model.html'),
    sample('CUDA Samples：vectorAdd', 'cpp/0_Introduction/vectorAdd'),
  ],
  vectorAdd: [
    sample('CUDA Samples：vectorAdd', 'cpp/0_Introduction/vectorAdd'),
    sample('CUDA Samples：vectorAddDrv', 'cpp/0_Introduction/vectorAddDrv'),
    guide('CUDA C++ 入门', '02-basics/intro-to-cuda-cpp.html'),
  ],
  memory: [
    sample('CUDA Samples：vectorAdd（统一内存）', 'cpp/0_Introduction/vectorAdd'),
    sample('CUDA Samples：vectorAddDrv（Driver API）', 'cpp/0_Introduction/vectorAddDrv'),
    guide('统一内存与显式内存管理', '02-basics/understanding-memory.html'),
  ],
  matrix: [
    sample('CUDA Samples：matrixMul', 'cpp/0_Introduction/matrixMul'),
    guide('CUDA 编程模型与内存层级', '01-introduction/programming-model.html'),
  ],
  reduction: [
    sample('CUDA Samples：reduction', 'cpp/2_Concepts_and_Techniques/reduction'),
    guide('CUDA C++ 编程指南', 'index.html'),
  ],
  transpose: [
    sample('CUDA Samples：transpose', 'cpp/6_Performance/transpose'),
    guide('CUDA C++ 编程指南：合并全局内存访问', '02-basics/writing-cuda-kernels.html'),
  ],
  review: [
    sample('CUDA Samples 总览', 'cpp/0_Introduction'),
    guide('CUDA C++ 编程指南', 'index.html'),
  ],
} satisfies Record<string, SourceLink[]>;
