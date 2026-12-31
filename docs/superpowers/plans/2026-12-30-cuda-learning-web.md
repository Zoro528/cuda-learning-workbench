# CUDA 学习 Web 体验实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在空工作区交付中文交互式 CUDA 入门课程网站，以浏览器概念动画教学并持久化学习进度，不执行 CUDA kernel。

**Architecture:** React 单页应用按课程数据驱动页面；纯函数计算模拟状态，SVG/DOM 呈现线程、内存、矩阵 tile、规约和转置；localStorage 保存进度。通过章节 ID 与模拟器 ID 解耦课程导航和具体实验。

**Tech Stack:** React、TypeScript、Vite、CSS Modules/普通 CSS、Vitest、Testing Library。

**Spec:** 用户在本会话确认的 CUDA 学习网站设计；摘要在 `/memories/session/plan.md`。

## Global Constraints

- 全站中文，保留 CUDA API、代码和必要英文术语。
- 概念模拟不宣称真实 GPU 调度、CUDA 执行或性能测量。
- 示例与解释链接 NVIDIA CUDA Samples 和官方文档；如复制/改编上游代码，保留 BSD 3-Clause 许可和版权声明，不暗示 NVIDIA 背书。
- 不接后端、登录、云进度、CUDA 编译执行或远程 GPU 服务。
- 响应式支持桌面与窄屏、键盘交互及 `prefers-reduced-motion`。

## Review Focus

- `elementCount` 小于/不能整除 block size 时不能漏掉尾部或标错越界线程；由 Task 3 的 `buildVectorThreads` 边界测试覆盖。
- 非 2 次幂规约输入及单元素输入必须得到正确结果；由 Task 3 的 `buildReductionLevels` 测试覆盖。
- 矩阵维度不能被 tile 整除时不得越界取数；由 Task 3 的 `buildMatrixTileSteps` 测试覆盖。
- localStorage 缺失、损坏或不可写时页面仍应可用；由 Task 4 的 progress storage 测试覆盖。
- 快速连续操作、减少动态效果设置及窄屏下控制仍可用；由 Task 5 的应用检查清单覆盖。

---

### Task 1: 建立项目骨架和基础验证

**Files:**
- Create: `package.json`, `index.html`, `tsconfig.json`, `vite.config.ts`
- Create: `src/main.tsx`, `src/App.tsx`, `src/styles/global.css`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: Vite React/TypeScript 应用入口；`App` 渲染主课程界面容器。

- [x] **Step 1: 建立 Vite React TypeScript 项目**，配置 `dev`、`build`、`test` 脚本和 Vitest/jsdom/Testing Library。
- [x] **Step 2: 写应用冒烟测试**，断言课程名称和主导航可见。
- [x] **Step 3: 运行 `npm run test -- --run`**，确认冒烟测试通过。
- [x] **Step 4: 运行 `npm run build`**，确认初始工程成功构建。

### Task 2: 课程数据与工作台布局

**Files:**
- Create: `src/data/lessons.ts`, `src/data/sources.ts`, `src/types.ts`
- Create: `src/components/StudyShell.tsx`, `src/components/LessonNav.tsx`, `src/components/LessonContent.tsx`, `src/components/SourceLinks.tsx`
- Modify: `src/App.tsx`, `src/App.test.tsx`

**Interfaces:**
- `Lesson`: `{ id: string; title: string; eyebrow: string; summary: string; objectives: string[]; sections: LessonSection[]; simulator?: SimulatorKind; quiz: QuizQuestion[]; sources: SourceLink[] }`。
- `LessonSection`: `{ heading: string; body: string[]; code?: CodeLine[]; callout?: string }`。
- `CodeLine`: `{ text: string; explanation?: string; highlight?: string }`。
- `SimulatorKind`: `'vector' | 'memory' | 'matrix' | 'reduction' | 'transpose'`。
- `QuizQuestion`: `{ prompt: string; options: string[]; answer: number; explanation: string }`。
- `SourceLink`: `{ label: string; url: string }`。
- Produces: 七个有序课程：执行模型、vectorAdd、内存流、矩阵分块、规约、转置优化、复习检查；课程数据为原创说明和简短示例代码，所有课程有来源。

- [x] **Step 1: 写课程数据测试**，断言课程 ID 唯一、顺序正确、每课至少一个目标/问题/来源，所有来源均为 HTTPS。
- [x] **Step 2: 实现类型和课程数据**，为关键代码行提供解释，准确区分 managed memory 和显式拷贝。
- [x] **Step 3: 实现课程工作台与导航**，支持选择章节、当前课程高亮、课程目标/正文/代码/出处展示，加入明确的“概念模拟”提示。
- [x] **Step 4: 验证课程切换和内容渲染**，测试通过按钮/链接进入不同章节，渲染来源链接。
- [x] **Step 5: 运行 `npm run test -- --run`**，确认课程数据与导航测试通过。

### Task 3: 模拟计算与交互可视化

**Files:**
- Create: `src/lib/simulations.ts`, `src/lib/simulations.test.ts`
- Create: `src/components/SimulatorPanel.tsx`, `src/components/PlaybackControls.tsx`, `src/components/VectorSimulator.tsx`, `src/components/MemorySimulator.tsx`, `src/components/MatrixSimulator.tsx`, `src/components/ReductionSimulator.tsx`, `src/components/TransposeSimulator.tsx`
- Modify: `src/App.tsx`, `src/components/LessonContent.tsx`

**Interfaces:**
- `buildVectorThreads(elementCount: number, blockSize: number): VectorThread[]`；`VectorThread` 为 `{ block: number; thread: number; index: number; valid: boolean }`。
- `buildMemorySteps(mode: 'unified' | 'explicit'): MemoryStep[]`；每步 `{ label: string; hostHasData: boolean; deviceHasData: boolean; operation: 'allocate' | 'copy' | 'kernel' | 'sync' }`。
- `buildMatrixTileSteps(rows: number, cols: number, inner: number, tileSize: number): MatrixStep[]`；每步含 tile 坐标、K 迭代、加载/同步/乘加/写回阶段。
- `buildReductionLevels(values: number[]): ReductionLevel[]`；level 为 `{ values: number[]; pairs: [number, number, number][] }`，pair 是 `[leftIndex, rightIndex, sum]`，单元素直接保留。
- `buildTransposeAccesses(rows: number, cols: number, tileSize: number, mode: 'naive' | 'coalesced'): TransposeAccess[]`；access 给出输出坐标和对应读/写线性地址。
- Produces: `usePlayback` 或同等本地 hook 约定，状态 `{ step, playing, speed }`，控制 `play/pause/next/reset/setSpeed`；动画时钟使用可清理 interval/timeout，不在 reduced-motion 下自动播放。

- [x] **Step 1: 先写模拟函数测试**，覆盖 vector 索引和尾部越界、block/grid 边界、memory 步骤序列、非整除 tile 边界、1 元素/奇数长度 reduction、两种 transpose 地址模式及非法参数。
- [x] **Step 2: 运行 `npm run test -- --run`**，确认新测试因函数缺失/行为不符而失败。
- [x] **Step 3: 实现纯函数模拟模型**，对尺寸参数进行正整数校验；结果确定、可测试、不依赖 DOM 或定时器。
- [x] **Step 4: 运行模拟测试并修正**，确认全部边界用例通过。
- [x] **Step 5: 实现播放控件和五种 SVG/DOM 实验**，显示参数控制、当前步骤、高亮代码行、图例和文字说明；允许步进/播放/暂停/重置/速度切换，边界处按钮状态正确。
- [x] **Step 6: 将模拟器接入课程页面**，根据 lesson `simulator` 类型挂载对应视图；窄屏布局不隐藏关键控制。
- [x] **Step 7: 运行全部测试**，确认模拟数据与交互组件无回归。

### Task 4: 测验、进度保存和恢复

**Files:**
- Create: `src/lib/progress.ts`, `src/lib/progress.test.ts`, `src/components/Quiz.tsx`, `src/components/ProgressSummary.tsx`
- Modify: `src/App.tsx`, `src/components/StudyShell.tsx`, `src/App.test.tsx`

**Interfaces:**
- `ProgressState`: `{ completedLessonIds: string[]; lastLessonId: string; answeredQuestionIds: string[] }`。
- `loadProgress(storage?: Storage): ProgressState`、`saveProgress(progress: ProgressState, storage?: Storage): void`、`clearProgress(storage?: Storage): void`；storage 不可用/数据无效时退化为初始状态，不让异常中断学习。
- Produces: 每题提交后显示正确/错误及解释；每课完成更新进度；刷新后恢复最近章节；用户可清空全部进度。

- [x] **Step 1: 写 progress 测试**，覆盖空 storage、有效 JSON、损坏 JSON、未知课程 ID、storage 抛错和 clear。
- [x] **Step 2: 实现 progress helper**，使用版本化 key 和合法 lesson ID 集过滤。
- [x] **Step 3: 写 Quiz 组件测试**，断言提交前不显示答案、提交后显示判定/解析、可键盘选择。
- [x] **Step 4: 实现 Quiz 和 ProgressSummary**，连接课程完成、最后访问章节、进度恢复和清除确认。
- [x] **Step 5: 运行所有测试**，确认刷新恢复及坏数据降级。

### Task 5: 视觉、无障碍与交付检查

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/app.css`, `README.md`
- Modify: `index.html`, `src/styles/global.css`, relevant components and tests

**Interfaces:**
- Produces: 课程工作台完成视觉系统，使用语义化按钮/导航、可见焦点、ARIA 标签和适配 reduced-motion 的动画规则；README 包含安装、启动、测试、构建说明及概念模拟边界。

- [x] **Step 1: 实现桌面/平板/手机布局及视觉细节**，桌面采用章节目录+学习内容+实验视图布局，窄屏改为可折叠章节目录和纵向内容，不使用无意义占位卡。
- [x] **Step 2: 覆盖键盘与 reduced-motion**，模拟器控制可用键盘操作，交互控件有 focus-visible，系统减少动态偏好时停用循环/平滑动效。
- [x] **Step 3: 运行 `npm run test -- --run && npm run build`**，预期全部测试通过且生产构建成功。
- [x] **Step 4: 浏览器验收**，在 1440px、768px、390px 检查七课导航、五个实验、播放控制、小测、进度刷新恢复/清除、键盘焦点、控制台错误与窄屏溢出；修复并复测。
- [x] **Step 5: 编写 README**，记录在 macOS/常规浏览器使用方式、验证命令、上游出处和“不真实执行 CUDA”的限制。

## 覆盖自检

- 课程、目标、术语、交互控制、五种概念可视化、测验、本地学习进度、出处、响应式、键盘与 reduced-motion 均由 Task 2–5 覆盖。
- 无 CUDA 安装、执行、云端服务或性能承诺由 Global Constraints 和课程提示约束。
- Review Focus 中五个关键故障类别分别由 Task 3、Task 4、Task 5 验收覆盖。
