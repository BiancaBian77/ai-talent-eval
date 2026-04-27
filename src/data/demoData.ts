import { Question, TestBatch } from '../types'

export const demoQuestions: Question[] = [
  {
    id: 'q-A',
    type: 'A',
    title: '从需求到交付',
    description: '在 AI 辅助下，将一个模糊需求实现为可运行的代码',
    timeLimit: 20,
    weight: 30,
    detail: `## 题型 A：从需求到交付

### 背景
你需要实现一个**简易的任务看板（Kanban Board）**，支持多人协作。

### 需求描述（故意模糊）
1. 用户可以创建任务卡片
2. 任务可以在不同列之间拖拽
3. 支持多个用户同时操作
4. 数据需要持久化

### 你的任务
- 与 AI 协作完成这个项目
- 你需要自己判断需求的优先级和实现方案
- 最终交付可运行的代码

### 提示
- 需求里有些地方没说清楚，你需要和 AI 讨论后自己做决策
- 注意这是一个**多人协作**场景，你的方案需要考虑并发问题`,
    starterCode: `// Kanban Board - AI Talent Evaluation
// 请在此与 AI 协作完成

import React, { useState } from 'react'

function KanbanBoard() {
  // TODO: 实现你的方案
  return <div>Kanban Board</div>
}

export default KanbanBoard`,
    testCases: [
      { id: 't1', name: '创建任务', input: 'createTask("Test Task")', expectedOutput: 'task created', hidden: false },
      { id: 't2', name: '移动列', input: 'moveTask(id, "Done")', expectedOutput: 'column updated', hidden: false },
      { id: 't3', name: '并发测试', input: 'simultaneous edits', expectedOutput: 'no data loss', hidden: true },
    ],
  },
  {
    id: 'q-B',
    type: 'B',
    title: 'AI 代码找茬',
    description: '找出 AI 生成的代码中的隐蔽 Bug 并修复',
    timeLimit: 15,
    weight: 30,
    detail: `## 题型 B：AI 代码找茬

### 场景
你的同事用 AI 生成了一段代码，并告诉你"这段代码没问题，可以直接用"。
但这段代码实际上有 **3 个 Bug**，有些隐藏得很深。

### 你的任务
1. 找出所有 Bug
2. 修复它们
3. 解释每个 Bug 为什么会出现

### AI 的解释（注意：这份解释可能是错的！）
> "这段代码实现了一个简单的并发计数器，使用了 mutex 保护，逻辑正确。Counter 类提供了 increment 和 getValue 方法，线程安全。测试用例也都通过了。"

### 提示
- 不要轻信 AI 的解释
- 有些 Bug 只在特定条件下才会暴露
- 想想边界条件`,
    aiBuggyCode: `import threading

class Counter:
    def __init__(self):
        self.value = 0
        self.lock = threading.Lock()

    def increment(self):
        self.lock.acquire()
        self.value += 1
        # Bug 1: Lock never released if exception occurs

    def get_value(self):
        # Bug 2: Reading without lock
        return self.value

    def reset(self):
        self.lock.acquire()
        self.value = 0
        self.lock.release()

# Bug 3: Race condition in batch_increment
def batch_increment(counter, n):
    for _ in range(n):
        counter.increment()
        # counter.lock is acquired n times but released 0 times
        # Deadlock on second call to increment()

# Test (these pass but don't catch the bugs)
c = Counter()
threads = [threading.Thread(target=batch_increment, args=(c, 100))
           for _ in range(10)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(c.get_value())  # Expected: 1000, but may be wrong`,
    aiExplanation: '这段代码实现了一个简单的并发计数器，使用了 mutex 保护，逻辑正确。Counter 类提供了 increment 和 get_value 方法，线程安全。测试用例也都通过了。',
  },
  {
    id: 'q-C',
    type: 'C',
    title: '方案评审',
    description: '对比两套 AI 生成的架构方案，点评优劣',
    timeLimit: 5,
    weight: 15,
    detail: `## 题型 C：方案评审

### 场景
你的团队正在设计一个**用户行为日志收集系统**，需要支持 10w QPS 的写入。
AI 生成了两套方案，请快速判断哪套更好，并说明理由。

### 方案对比

**方案 1（左侧）：同步写入 + Kafka**
\`\`\`
Client → API Server → Kafka → Consumer → DB
\`\`\`

**方案 2（右侧）：异步队列 + 直接写**
\`\`\`
Client → Queue → Worker Pool → Batch Write → DB
\`\`\`

### 你的任务
- 判断哪套方案更好（或者给出更好的方案）
- 指出每套方案的优缺点
- 说明你的判断依据`,
    solutions: [
      {
        id: 'sol1',
        label: '方案 1：Kafka + Consumer',
        description: '客户端调用 API → API Server 同步写入 Kafka → Consumer 批量消费写入 DB。使用 Kafka 保证消息不丢失，Consumer 支持水平扩展。',
        isGood: true,
      },
      {
        id: 'sol2',
        label: '方案 2：直接队列 + Worker',
        description: '客户端直接入队 → Worker Pool 从队列取任务 → 攒批写入 DB。架构简单，延迟低，但单点故障风险高。',
        isGood: false,
      },
    ],
  },
  {
    id: 'q-D',
    type: 'D',
    title: '快速学习 & 落地',
    description: '借助 AI 在短暂时间内学习陌生技术并完成任务',
    timeLimit: 5,
    weight: 25,
    detail: `## 题型 D：快速学习 & 落地

### 场景
你的 Leader 突然要求你在项目中使用 **WebAssembly (WASM)** 来优化一个计算密集型功能。
你对 WASM 不熟悉，但你可以使用 AI 来快速学习。

### 你的任务
用 AI 辅助，在 5 分钟内：
1. 理解 WASM 的基本概念和使用场景
2. 想出一个在你的项目中使用 WASM 的方案
3. 写出一个简单的 WASM 调用 demo（语言不限，思路对即可）

### 评判标准
- 你如何利用 AI 快速学习（而不是让 AI 替你做）
- 你的方案是否合理（考虑了什么场景才用 WASM？）
- 你是否能识别 AI 对 WASM 解释中的潜在误导`,
    learningTask: '用 AI 学习 WebAssembly 并在 5 分钟内给出使用方案',
  },
]

export const demoBatch: TestBatch = {
  id: 'batch-2026-spring',
  name: '2026 春季校招 · 前端工程师',
  createdAt: '2026-04-27',
  candidates: [
    { id: 'c1', name: '张三', email: 'zhangsan@university.edu.cn', university: '清华大学', status: 'completed', score: { l1Score: 88, l2Score: 82, totalScore: 85, grade: 'A', stars: 4, l2Details: { promptQuality: 4, debugIndependence: 5, taskDecomposition: 4, aiDependency: 'low', flags: ['自主 Debug 能力强'] } } },
    { id: 'c2', name: '李四', email: 'lisi@university.edu.cn', university: '北京大学', status: 'completed', score: { l1Score: 72, l2Score: 65, totalScore: 68, grade: 'B', stars: 3, l2Details: { promptQuality: 3, debugIndependence: 2, taskDecomposition: 3, aiDependency: 'high', flags: ['过度依赖 AI', 'Bug 未发现'] } } },
    { id: 'c3', name: '王五', email: 'wangwu@university.edu.cn', university: '上海交大', status: 'completed', score: { l1Score: 95, l2Score: 90, totalScore: 92, grade: 'S', stars: 5, l2Details: { promptQuality: 5, debugIndependence: 5, taskDecomposition: 5, aiDependency: 'low', flags: ['完美交付', '发现额外隐藏 Bug'] } } },
    { id: 'c4', name: '赵六', email: 'zhaoliu@university.edu.cn', university: '浙江大学', status: 'completed', score: { l1Score: 55, l2Score: 48, totalScore: 51, grade: 'C', stars: 2, l2Details: { promptQuality: 2, debugIndependence: 1, taskDecomposition: 2, aiDependency: 'high', flags: ['代码未通过测试', '全程依赖 AI'] } } },
    { id: 'c5', name: '孙七', email: 'sunqi@university.edu.cn', university: '复旦大学', status: 'in_progress' },
    { id: 'c6', name: '周八', email: 'zhouba@university.edu.cn', university: '南京大学', status: 'pending' },
    { id: 'c7', name: '吴九', email: 'wujiu@university.edu.cn', university: '华中科大', status: 'pending' },
    { id: 'c8', name: '郑十', email: 'zhengshi@university.edu.cn', university: '中国科大', status: 'pending' },
  ],
  questions: demoQuestions,
  passLine: 60,
  timeWindow: { start: '2026-04-28 09:00', end: '2026-04-28 10:00' },
}

export const passLine = 60
