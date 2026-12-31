import type { Lesson } from '../types';
import { sources } from './sources';

export const lessons: Lesson[] = [
  {
    id: 'model',
    title: 'CUDA 执行模型',
    eyebrow: '01 / 基础概念',
    summary: '先建立 Host、Device、Kernel 与线程层级的整体地图。',
    objectives: ['区分 CPU 主机与 GPU 设备', '理解 Kernel 是由 GPU 线程执行的函数', '说清 Grid、Block、Thread 的包含关系'],
    sections: [
      {
        heading: 'Host 发起，Device 执行',
        body: [
          'Host 通常指 CPU 及其运行的程序；Device 指执行 CUDA 工作的 GPU。它们是两个执行端，各有自己的执行资源和内存访问路径。',
          'Kernel 是使用 `__global__` 声明的设备函数。Host 代码配置执行规模并发起调用，GPU 按许多线程并行处理数据。',
        ],
        code: [
          { text: '__global__ void add(const float* a, const float* b, float* c) {' },
          { text: '  // 此函数体会由 GPU 线程执行', explanation: '一份 Kernel 定义可由许多线程执行；线程通过内置索引区分工作。' },
          { text: '}' },
          { text: 'add<<<gridSize, blockSize>>>(a, b, c);', explanation: '三尖括号配置 Grid 中的 Block 数与每个 Block 的线程数。' },
        ],
        callout: 'Kernel 启动通常是异步的：Host 可能先继续执行，之后再通过同步点等待 GPU 工作完成。',
      },
      {
        heading: '三层线程组织',
        body: [
          '一个 Grid 由多个 Block 组成，一个 Block 由多个 Thread 组成。每个线程块内的线程可以协作使用共享内存并进行块内同步。',
          '不同 Block 之间通常不能在普通 Kernel 中随意做全局同步。不要把示意图上的排列顺序理解为 GPU 的实际调度顺序。',
        ],
      },
    ],
    quiz: [{ id: 'model-q1', prompt: '在普通 CUDA Kernel 启动中，Grid、Block、Thread 的关系是什么？', options: ['Grid 包含 Blocks，Block 包含 Threads', 'Thread 包含 Blocks，Block 包含 Grids', '每个 Grid 只能有一个 Thread'], answer: 0, explanation: '执行配置描述一组 Blocks；每个 Block 再包含一组 Threads。' }],
    sources: sources.execution,
  },
  {
    id: 'vector-add',
    title: '线程索引与 vectorAdd',
    eyebrow: '02 / 第一个 Kernel',
    summary: '让每个线程负责一个元素，并处理数组末尾不满一块的情况。',
    objectives: ['计算线程的全局索引', '从索引反推 Block 与 Thread', '解释边界检查如何避免越界写入'],
    simulator: 'vector',
    simulationNotice: '此处不执行 CUDA Kernel；页面只运行 JavaScript 概念模型。',
    sections: [
      {
        heading: '为线程分配数组元素',
        body: [
          '`threadIdx.x` 是线程在线程块内的位置；`blockIdx.x` 是线程块在 Grid 内的位置。乘上块宽后，两者就能合成数组中的全局索引。',
          '当元素总数不能被 blockSize 整除，最后一个 Block 会有多余线程。因此 Kernel 需要先检查索引是否仍在数组范围内。',
        ],
        code: [
          { text: 'int i = blockIdx.x * blockDim.x + threadIdx.x;', explanation: '把块坐标换算成块起始索引，再加上线程在块内的偏移。', highlight: 'thread' },
          { text: 'if (i < n) {', highlight: 'guard' },
          { text: '  c[i] = a[i] + b[i];', explanation: '范围内的线程计算一个输出元素；范围外的尾部线程不读写数组。', highlight: 'thread' },
          { text: '}', highlight: 'guard' },
          { text: 'int blocks = (n + threads - 1) / threads;', explanation: '向上取整，确保每个输入元素都有对应线程。', highlight: 'grid' },
        ],
      },
      {
        heading: '索引公式',
        body: ['对一维配置，全局索引为 `i = blockIdx.x × blockDim.x + threadIdx.x`。例如 blockSize 为 4 时，Block 1 的 Thread 2 处理索引 6。'],
        callout: '线程索引只表示逻辑工作编号，不承诺不同 Block 在硬件上按编号依次运行。',
      },
    ],
    quiz: [{ id: 'vector-q1', prompt: 'N = 10、blockSize = 4 时，需要多少个 Block？', options: ['2', '3', '4'], answer: 1, explanation: '向上取整得到 3 个 Block，共 12 个线程槽位；索引 10、11 的线程必须由 `i < N` 检查拦住。' }],
    sources: sources.vectorAdd,
  },
  {
    id: 'memory',
    title: 'Host 与 Device 的数据流',
    eyebrow: '03 / 内存路径',
    summary: '理解 Unified Memory 与显式数据复制的不同编程路径。',
    objectives: ['识别 Host、Device 内存中的数据', '比较 cudaMallocManaged 与显式复制流程', '理解异步 Kernel 与同步点的关系'],
    simulator: 'memory',
    simulationNotice: '此处不执行 CUDA Kernel；内存图只展示数据可访问关系，不代表硬件传输时序或带宽。',
    sections: [
      {
        heading: '两种内存管理路径',
        body: [
          'Unified Memory 使用 `cudaMallocManaged` 分配统一管理的地址，Host 和 Device 代码都能通过该地址访问数据。它简化了入门示例，但不会让所有访问都没有成本。',
          '显式设备内存路径通常先用 `cudaMalloc` 分配 Device 缓冲区，再用 `cudaMemcpy` 把输入送到 GPU，Kernel 完成后将输出复制回来。',
        ],
        code: [
          { text: 'cudaMallocManaged(&values, bytes);', explanation: '统一内存示例使用一个 Host/Device 都能访问的指针。', highlight: 'allocate' },
          { text: 'values[i] = inputValue;', explanation: 'Host 在启动 Kernel 前写入 Unified Memory 输入。', highlight: 'write' },
          { text: 'vectorAdd<<<grid, block>>>(a, b, out, n);', highlight: 'kernel' },
          { text: 'cudaDeviceSynchronize();', explanation: 'CPU 需要 GPU 结果时，可以等待设备上已提交的工作完成。', highlight: 'sync' },
        ],
      },
      {
        heading: '显式复制顺序',
        body: ['显式复制能让数据移动发生的位置更清楚，也便于控制传输和 Kernel 的先后关系。实际项目中还要考虑异步复制、Stream 和同步粒度，本课程先聚焦基础路径。'],
        code: [
          { text: 'cudaMalloc(&d_input, bytes);', highlight: 'allocate' },
          { text: 'h_input[i] = inputValue;', highlight: 'write' },
          { text: 'cudaMemcpy(d_input, h_input, bytes, cudaMemcpyHostToDevice);', highlight: 'copy' },
          { text: 'kernel<<<grid, block>>>(d_input, d_output, n);', highlight: 'kernel' },
          { text: 'cudaDeviceSynchronize();', highlight: 'sync' },
          { text: 'cudaMemcpy(h_output, d_output, bytes, cudaMemcpyDeviceToHost);', highlight: 'copy' },
          { text: 'verify(h_output);' },
        ],
        callout: 'Runtime API 提供较高层的 CUDA 设备管理接口；Driver API 提供更显式的上下文、模块与 Kernel 加载控制。同步等待 Kernel 完成后再读取结果；同步的 Device → Host cudaMemcpy 本身也会等待之前的 GPU 工作。',
      },
    ],
    quiz: [{ id: 'memory-q1', prompt: '显式 Device 内存流程中，Host 输入通常何时复制到设备？', options: ['Kernel 启动前', 'Kernel 写回后', '不需要复制'], answer: 0, explanation: '在常规显式复制路径中，先将 Host 输入复制到 Device 缓冲区，再启动读取它的 Kernel。' }],
    sources: sources.memory,
  },
  {
    id: 'matrix-mul',
    title: '共享内存与矩阵分块',
    eyebrow: '04 / 数据复用',
    summary: '把矩阵乘法拆成 tile，让一个线程块复用从全局内存读入的数据。',
    objectives: ['理解矩阵乘法的 K 维累加', '追踪 Tile 从全局内存到共享内存的路径', '指出 __syncthreads() 的协作边界'],
    simulator: 'matrix',
    simulationNotice: '此处不执行 CUDA Kernel；Tile 与同步阶段是教学示意，不表示真实 GPU 的调度时间。',
    sections: [
      {
        heading: '一个输出元素的计算',
        body: [
          '矩阵乘法中，输出 C[row, col] 是 A 的一行与 B 的一列做点积。K 维的每一项相乘后累加，才能得到这个输出值。',
          '朴素写法会让相邻输出重复读取相同的输入数据。分块 Kernel 让一个 Block 共同加载小块数据到共享内存，再由块内多个线程复用。',
        ],
        code: [
          { text: 'float sum = 0.0f;' },
          { text: 'for (int k = 0; k < K; ++k) {' },
          { text: '  sum += A[row * K + k] * B[k * N + col];', explanation: '对 K 维做乘加，生成输出矩阵的一个元素。' },
          { text: '}' },
          { text: 'C[row * N + col] = sum;' },
        ],
      },
      {
        heading: 'Tile 复用与同步',
        body: [
          '线程块先把当前 K 区间对应的 A、B 子矩阵搬入 shared memory。块内线程读取这些较小的 Tile 计算部分乘积，然后进入下一轮。',
          '`__syncthreads()` 是块内屏障：所有参与线程都到达后，才能安全地开始下一阶段，避免一个线程覆盖数据时其他线程还在读取。',
        ],
        code: [
          { text: 'As[ty][tx] = A[aRow * K + aCol];', highlight: 'load' },
          { text: 'Bs[ty][tx] = B[bRow * N + bCol];', highlight: 'load' },
          { text: '__syncthreads();', explanation: '确保本轮 Tile 已完成协作加载。', highlight: 'sync' },
          { text: 'sum += As[ty][k] * Bs[k][tx];', highlight: 'multiply' },
          { text: '__syncthreads();', explanation: '在复用共享内存前，确保所有线程都完成上一轮读取。', highlight: 'sync' },
          { text: 'C[cRow * N + cCol] = sum;', highlight: 'store' },
        ],
        callout: '如果条件分支让同一个 Block 中只有部分线程到达屏障，程序可能无法正确同步。',
      },
    ],
    quiz: [{ id: 'matrix-q1', prompt: '矩阵乘法 Tile 的主要作用是什么？', options: ['让 Block 内的多个线程复用加载的数据', '让所有 GPU Block 共享同一块内存', '省略输出矩阵的写入'], answer: 0, explanation: '共享内存 Tile 让块内线程复用当前子矩阵，减少对同一数据的重复全局内存读取。' }],
    sources: sources.matrix,
  },
  {
    id: 'reduction',
    title: '并行规约',
    eyebrow: '05 / 多线程合并',
    summary: '通过树形合并把许多输入值缩减为一个和或其他聚合结果。',
    objectives: ['观察规约层数逐步减少', '理解块内部分和', '辨认非 2 次幂输入的尾部处理'],
    simulator: 'reduction',
    simulationNotice: '此处不执行 CUDA Kernel；归约树以小数组展示算法关系，不会测量 GPU 时间。',
    sections: [
      {
        heading: '从多项变成一项',
        body: [
          '规约把一组值组合成较少的结果。例如求和时，每一轮都把相邻值两两相加，下一轮再对部分和执行相同操作。',
          'GPU 中常先由每个 Block 生成一个部分和，再通过后续 Kernel 或库实现合并。普通不同 Block 之间不能默认存在全局屏障。',
        ],
        code: [
          { text: 'int lane = threadIdx.x;', highlight: 'reduce' },
          { text: 'for (int stride = blockDim.x / 2; stride > 0; stride >>= 1) {', highlight: 'reduce' },
          { text: '  if (lane < stride) shared[lane] += shared[lane + stride];', explanation: '每一轮活跃线程数减半，合并共享内存中的部分结果。', highlight: 'reduce' },
          { text: '  __syncthreads();', highlight: 'reduce' },
          { text: '}' },
        ],
      },
      {
        heading: '同步必须和数据依赖匹配',
        body: ['同一个 Block 的线程可以通过 shared memory 交换部分结果，并用 `__syncthreads()` 建立块内阶段边界。真实实现还要处理输入长度、Warp 规约以及多个 Block 的最终汇总。'],
        callout: '奇数长度输入最后一项不能丢失；课程模拟会将没有配对的元素原样带到下一层。',
      },
    ],
    quiz: [{ id: 'reduction-q1', prompt: '树形求和的一轮中，未配对的最后一个值应如何处理？', options: ['丢弃它', '保留并带到下一层', '改成 0 后停止'], answer: 1, explanation: '没有配对的值仍属于输入集合，应原样进入下一层，最终才能得到正确总和。' }],
    sources: sources.reduction,
  },
  {
    id: 'transpose',
    title: '访存合并与矩阵转置',
    eyebrow: '06 / 访存模式',
    summary: '同一个转置结果，可以因线程访问地址不同而产生不同访存模式。',
    objectives: ['区分输出索引与输入线性地址', '理解合并访存的直觉', '知道共享内存布局可能引入 bank conflict'],
    simulator: 'transpose',
    simulationNotice: '此处不执行 CUDA Kernel；地址条带用于比较访问模式，不提供硬件事务数、耗时或性能结论。',
    sections: [
      {
        heading: '结果相同，访问方式不同',
        body: [
          '行优先矩阵的地址通常按 `row * width + col` 计算。转置会交换行列坐标；朴素实现可能让同一 Warp 中相邻线程跨行读取，地址间隔变大。',
          'Coalesced 实现利用 shared-memory Tile 转换读写方向，让全局内存读取和写入尽量分别保持连续，再以转置后的索引从 Tile 取数。',
        ],
        code: [
          { text: 'int readIndex = row * width + col;', highlight: 'transpose-naive' },
          { text: 'int writeIndex = col * height + row;', highlight: 'transpose-naive' },
          { text: 'out[writeIndex] = input[readIndex];', explanation: '这个映射得到转置后的值；实验对照线程批次访问的地址。', highlight: 'transpose-tile' },
        ],
      },
      {
        heading: '共享内存也要看布局',
        body: ['将 Tile 放入 shared memory 可以改变全局访存方向，但线程块的共享内存访问还受 bank 布局影响。样例中的填充策略用于降低特定访问形态下的 bank conflict。'],
        code: [
          { text: 'tile[ty][tx] = input[row * width + col];', highlight: 'transpose-tile' },
          { text: '__syncthreads();', highlight: 'transpose-tile' },
          { text: 'output[col * height + row] = tile[tx][ty];', highlight: 'transpose-tile' },
        ],
        callout: '访存动画解释地址的连续性，不会模拟 GPU 缓存、总线或不同显卡的具体行为。',
      },
    ],
    quiz: [{ id: 'transpose-q1', prompt: '矩阵转置优化中的 shared-memory Tile 主要帮助什么？', options: ['让全局内存读和写更容易各自合并', '消除所有内存访问', '让每个线程都访问同一个地址'], answer: 0, explanation: 'Tile 允许线程先以适合读取的模式装入，再以适合写出的转置索引访问共享数据。' }],
    sources: sources.transpose,
  },
  {
    id: 'review',
    title: '复习与下一步',
    eyebrow: '07 / 知识检查',
    summary: '回顾线程映射、数据路径、共享内存与并行访存的核心关系。',
    objectives: ['复述一维全局索引公式', '比较显式复制与统一内存', '按数据依赖理解同步和规约'],
    sections: [
      {
        heading: '从正确性到优化',
        body: [
          '先确定每个线程负责什么数据，并为不完整的最后一个 Block 做范围检查。再检查 Host 和 Device 如何共享或传递数据。',
          '随后寻找可复用的数据块，确认屏障覆盖所有生产者与消费者，最后观察同一批线程的地址是否连续。优化时要以实际硬件测量验证，而不是从示意图推断速度。',
        ],
      },
      {
        heading: '继续阅读上游样例',
        body: ['CUDA Samples 还包含 Streams、原子操作、Warp、异步复制和 Tensor Core 等主题。选择样例时先读 README 的先决条件和目标架构，再查看调用端、Kernel 和验证方式。'],
      },
    ],
    quiz: [
      { id: 'review-q1', prompt: '一维 Kernel 如何由 Block 和线程内索引计算全局元素位置？', options: ['blockIdx.x + threadIdx.x', 'blockIdx.x * blockDim.x + threadIdx.x', 'gridDim.x * threadIdx.x'], answer: 1, explanation: '块索引乘以每块线程数得到块起始位置，再加线程索引。' },
      { id: 'review-q2', prompt: '普通 Kernel 中哪个协作范围可以用 __syncthreads() 同步？', options: ['同一个 Thread Block', '整个 Grid 的所有 Blocks', '不同 CUDA 设备'], answer: 0, explanation: '`__syncthreads()` 是块内屏障，不会创建普通 Grid 范围的全局屏障。' },
      { id: 'review-q3', prompt: '浏览器中的地址动画能否作为真实 GPU 性能基准？', options: ['能，动画更快就代表 GPU 更快', '不能，它只展示教学模型', '只有在手机上可以'], answer: 1, explanation: '浏览器中的模拟不执行 CUDA，也不测量设备、缓存或内存事务。' },
    ],
    sources: sources.review,
  },
];

export const lessonById = Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson])) as Record<string, Lesson>;
