# CUDA 学习工作台

面向 CUDA 初学者的中文互动课程，内容参考 NVIDIA [CUDA Samples](https://github.com/NVIDIA/cuda-samples) 与 [CUDA C++ Programming Guide](https://docs.nvidia.com/cuda/cuda-programming-guide/)。

## 本地运行

需要 Node.js 18+ 和 npm。

- `npm install`：安装依赖
- `npm run dev`：启动本地开发服务器
- `npm test -- --run`：运行单元和组件测试
- `npm run build`：执行 TypeScript 检查并生成 `dist/`
- `npm run preview`：预览生产构建

应用没有服务端依赖；学习进度保存在当前浏览器的 localStorage，可在课程栏重置。

## 课程

1. CUDA 执行模型：Host、Device、Kernel、Grid、Block 和 Thread
2. 线程索引与 vectorAdd：全局索引、grid/block 配置和尾部边界检查
3. Host 与 Device 的数据流：Unified Memory 与显式复制
4. 共享内存与矩阵分块：Tile 复用、乘加和块内同步
5. 并行规约：逐层合并、未配对值保留和块内部分和
6. 访存合并与矩阵转置：逻辑地址模式、Shared-memory Tile 和 bank conflict
7. 复习与下一步：核心概念检查题

## 模拟范围

所有实验均为浏览器中的教学概念模型，用于解释索引、数据路径和阶段关系。页面不会编译或执行 CUDA Kernel，不测量实际 GPU 性能，也不代表某款 GPU 的调度、缓存、带宽或内存迁移行为。浏览器环境本身不需要安装 CUDA Toolkit 或 NVIDIA GPU。

页面不隶属于 NVIDIA。示例课程链接回上游项目和官方文档；代码展示以为教学重写的短片段为主，没有把上游样例作为可执行文件复制到本项目中。上游来源与其 BSD 3-Clause 许可说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
