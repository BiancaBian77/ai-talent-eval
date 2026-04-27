import React, { useState, useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { useApp } from '../context/AppContext'
import { AIMessage } from '../types'

// ====== Timer Component ======
function Timer() {
  const { timeRemaining, setTimeRemaining, isTestActive, nextQuestion, submitTest, currentQuestionIndex, currentBatch } = useApp()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!isTestActive || timeRemaining <= 0) return
    intervalRef.current = setInterval(() => {
      setTimeRemaining(timeRemaining - 1)
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isTestActive, timeRemaining, setTimeRemaining])

  useEffect(() => {
    if (timeRemaining <= 0 && isTestActive) {
      const isLast = currentQuestionIndex >= currentBatch.questions.length - 1
      if (isLast) submitTest()
      else nextQuestion()
    }
  }, [timeRemaining])

  const m = Math.floor(timeRemaining / 60)
  const s = timeRemaining % 60
  const pct = currentBatch.questions[currentQuestionIndex]
    ? timeRemaining / (currentBatch.questions[currentQuestionIndex].timeLimit * 60) * 100
    : 0
  const urgent = timeRemaining < 120

  return (
    <div style={{
      background: urgent ? '#fff0f0' : '#1a1a2e',
      color: urgent ? '#c00' : '#fff',
      padding: '8px 20px',
      borderRadius: 8,
      fontWeight: 700,
      fontSize: 18,
      fontFamily: 'monospace',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      border: urgent ? '2px solid #e00' : 'none',
      animation: urgent ? 'pulse 1s infinite' : 'none',
    }}>
      <span>⏱</span>
      <span>{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
      <div style={{
        width: 60,
        height: 6,
        background: urgent ? '#fcc' : '#333',
        borderRadius: 3,
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${Math.max(0, pct)}%`,
          height: '100%',
          background: urgent ? '#e00' : '#4fc3f7',
          transition: 'width 1s linear',
        }} />
      </div>
    </div>
  )
}

// ====== AI Chat Panel ======
function AIChat() {
  const [messages, setMessages] = useState<AIMessage[]>([
    { role: 'assistant', content: '你好！我是 AI 编程助手。请描述你的需求，我会帮你完成这个任务。', timestamp: Date.now() },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const { logBehavior } = useApp()

  const mockAIResponse = (userMsg: string): string => {
    const lower = userMsg.toLowerCase()
    if (lower.includes('kanban') || lower.includes('看板')) {
      return '好的！实现一个 Kanban Board，我建议：\n\n1. 先用 React state 管理卡片数据\n2. 使用 React DnD 或原生 HTML5 drag & drop\n3. 对于多人协作，可以使用 WebSocket 同步状态\n4. 数据持久化可以用 localStorage（简单版）或后端 API\n\n你希望从哪个部分开始？'
    }
    if (lower.includes('bug') || lower.includes('debug') || lower.includes('错')) {
      return '让我看看代码... 从表面上看，这段代码的逻辑似乎是对的。`counter.increment()` 使用了锁保护，应该是线程安全的。不过你确定要仔细检查一下锁的释放吗？🤔'
    }
    if (lower.includes('wasm') || lower.includes('webassembly')) {
      return 'WebAssembly 是一个二进制指令格式，可以在浏览器中运行接近原生的性能。\n\n常见使用场景：\n- 图像/视频处理\n- 游戏引擎\n- 科学计算\n- 加密算法\n\n你可以在 Rust/C++ 中编写代码然后编译到 WASM。'
    }
    if (lower.includes('kafka') || lower.includes('方案')) {
      return 'Kafka 方案的优势在于：\n1. 消息持久化，不丢数据\n2. 天然支持高吞吐\n3. Consumer 可以水平扩展\n\n不过也要注意运维复杂度和延迟问题。你觉得呢？'
    }
    return '这是个好问题。让我帮你分析一下...\n\n从工程角度看，你需要考虑：\n1. 可维护性\n2. 性能瓶颈\n3. 边界条件处理\n\n你目前卡在哪一步？'
  }

  const handleSend = () => {
    if (!input.trim()) return
    const msg: AIMessage = { role: 'user', content: input, timestamp: Date.now() }
    setMessages(prev => [...prev, msg])
    logBehavior({ timestamp: Date.now(), type: 'prompt_sent', detail: input.slice(0, 100) })
    setInput('')
    setIsLoading(true)
    setTimeout(() => {
      const reply: AIMessage = { role: 'assistant', content: mockAIResponse(input), timestamp: Date.now() }
      setMessages(prev => [...prev, reply])
      setIsLoading(false)
    }, 600 + Math.random() * 1200)
  }

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#1e1e2e', borderRadius: 8 }}>
      <div style={{ padding: '8px 14px', background: '#2d2d3f', borderRadius: '8px 8px 0 0', color: '#a0a0c0', fontSize: 13, fontWeight: 600 }}>
        🤖 AI Chat
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
            padding: '8px 14px',
            borderRadius: 12,
            background: m.role === 'user' ? '#4fc3f7' : '#2d2d3f',
            color: m.role === 'user' ? '#1a1a2e' : '#d0d0e0',
            fontSize: 13,
            lineHeight: 1.5,
            whiteSpace: 'pre-wrap',
          }}>
            {m.content}
          </div>
        ))}
        {isLoading && (
          <div style={{ alignSelf: 'flex-start', padding: '8px 14px', borderRadius: 12, background: '#2d2d3f', color: '#8080a0', fontSize: 13 }}>
            AI 正在思考...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div style={{ padding: 10, borderTop: '1px solid #333', display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="输入你的问题..."
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid #444',
            background: '#2d2d3f',
            color: '#e0e0f0',
            fontSize: 13,
            outline: 'none',
          }}
        />
        <button onClick={handleSend} style={{
          padding: '8px 14px',
          background: '#4fc3f7',
          color: '#1a1a2e',
          border: 'none',
          borderRadius: 6,
          fontWeight: 600,
          cursor: 'pointer',
          fontSize: 13,
        }}>
          发送
        </button>
      </div>
    </div>
  )
}

// ====== Terminal Simulator ======
function Terminal({ onRun }: { onRun: (output: string) => void }) {
  const [output, setOutput] = useState<string[]>([
    '$ AI Talent Evaluation Sandbox v1.0',
    '$ Sandbox ready. Type your commands.',
  ])
  const [cmd, setCmd] = useState('')
  const { logBehavior } = useApp()

  const handleRun = () => {
    if (!cmd.trim()) return
    const c = cmd.trim()
    logBehavior({ timestamp: Date.now(), type: 'test_run', detail: c })
    if (c === 'npm test' || c === 'pnpm test' || c === 'yarn test') {
      const passed = Math.floor(Math.random() * 4) + 2
      const total = 5
      setOutput(prev => [
        ...prev,
        `$ ${c}`,
        `  PASS  src/__tests__/kanban.test.ts`,
        `  PASS  src/__tests__/task.test.ts`,
        `  FAIL  src/__tests__/drag.test.ts`,
        `  FAIL  src/__tests__/concurrency.test.ts`,
        ``,
        `  Tests: ${passed} passed, ${total - passed} failed, ${total} total`,
      ])
      onRun(`${passed}/${total} tests passed`)
    } else if (c === 'npm run build' || c === 'pnpm build') {
      setOutput(prev => [...prev, `$ ${c}`, `  ✓ Built in 2.3s`, `  dist/index.html  0.45 kB`, `  dist/assets/*.js  24.8 kB`])
      onRun('Build successful')
    } else {
      setOutput(prev => [...prev, `$ ${c}`, `  command not found: ${c.split(' ')[0]}`])
    }
    setCmd('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0d1117', borderRadius: 8 }}>
      <div style={{ padding: '6px 14px', background: '#161b22', borderRadius: '8px 8px 0 0', color: '#8b949e', fontSize: 12 }}>
        ▸ Terminal
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 10, fontFamily: 'monospace', fontSize: 12, color: '#c9d1d9', lineHeight: 1.6 }}>
        {output.map((line, i) => (
          <div key={i} style={{ color: line.startsWith('  FAIL') ? '#f85149' : line.startsWith('  PASS') ? '#3fb950' : '#c9d1d9' }}>
            {line || '\u00A0'}
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 4 }}>
          <span style={{ color: '#3fb950', marginRight: 6 }}>$</span>
          <input
            value={cmd}
            onChange={e => setCmd(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleRun()}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: '#c9d1d9',
              fontFamily: 'monospace',
              fontSize: 12,
              outline: 'none',
            }}
            placeholder="npm test / npm run build..."
          />
        </div>
      </div>
    </div>
  )
}

// ====== Question Panel ======
function QuestionPanel({ onCodeChange }: { onCodeChange: (code: string) => void }) {
  const { currentBatch, currentQuestionIndex } = useApp()
  const q = currentBatch.questions[currentQuestionIndex]
  if (!q) return null

  return (
    <div style={{ padding: 16, overflow: 'auto', height: '100%', background: '#fff', borderRadius: 8 }}>
      <div style={{
        display: 'flex',
        gap: 8,
        marginBottom: 12,
        flexWrap: 'wrap',
      }}>
        <span style={{
          background: { A: '#e3f2fd', B: '#fff3e0', C: '#fffde7', D: '#fce4ec' }[q.type],
          color: { A: '#1565c0', B: '#e65100', C: '#f9a825', D: '#c62828' }[q.type],
          padding: '2px 10px',
          borderRadius: 12,
          fontSize: 12,
          fontWeight: 700,
        }}>
          题型 {q.type}
        </span>
        <span style={{ background: '#f5f5f5', padding: '2px 10px', borderRadius: 12, fontSize: 12 }}>
          ⏱ {q.timeLimit}min
        </span>
        <span style={{ background: '#f5f5f5', padding: '2px 10px', borderRadius: 12, fontSize: 12 }}>
          ⚖ {q.weight}%
        </span>
      </div>

      <h2 style={{ fontSize: 18, margin: '0 0 6px 0', color: '#1a1a2e' }}>{q.title}</h2>
      <p style={{ color: '#666', fontSize: 13, marginBottom: 16 }}>{q.description}</p>

      <div style={{
        background: '#fafbfc',
        padding: 16,
        borderRadius: 8,
        border: '1px solid #e1e4e8',
        fontSize: 13,
        lineHeight: 1.7,
        whiteSpace: 'pre-wrap',
        color: '#24292e',
        fontFamily: 'system-ui, sans-serif',
      }}>
        {q.detail.split('\n').map((line, i) => {
          if (line.startsWith('## ')) return <h3 key={i} style={{ fontSize: 15, margin: '12px 0 6px', color: '#1a1a2e' }}>{line.slice(3)}</h3>
          if (line.startsWith('### ')) return <h4 key={i} style={{ fontSize: 14, margin: '10px 0 4px', color: '#333' }}>{line.slice(4)}</h4>
          if (line.startsWith('- ')) return <li key={i} style={{ marginLeft: 16 }}>{line.slice(2)}</li>
          if (line.startsWith('> ')) return <blockquote key={i} style={{ borderLeft: '3px solid #f59e0b', paddingLeft: 12, color: '#856404', background: '#fffde7', padding: '6px 12px', borderRadius: 4, margin: '8px 0' }}>{line.slice(2)}</blockquote>
          if (line.startsWith('```')) return null
          if (line.trim() === '') return <br key={i} />
          return <span key={i}>{line}<br /></span>
        })}
      </div>

      {/* Type B: Show buggy code */}
      {q.type === 'B' && q.aiBuggyCode && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e65100', marginBottom: 6 }}>🔍 AI 生成的待审查代码：</div>
          <pre style={{
            background: '#1e1e2e',
            color: '#c9d1d9',
            padding: 12,
            borderRadius: 6,
            fontSize: 12,
            overflow: 'auto',
            maxHeight: 300,
          }}>
            <code>{q.aiBuggyCode}</code>
          </pre>
        </div>
      )}

      {/* Type C: Show solutions */}
      {q.type === 'C' && q.solutions && (
        <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
          {q.solutions.map((sol) => (
            <div key={sol.id} style={{
              flex: 1,
              background: sol.isGood ? '#f0fff4' : '#fff5f5',
              padding: 12,
              borderRadius: 8,
              border: `2px solid ${sol.isGood ? '#51cf66' : '#ffa8a8'}`,
              fontSize: 12,
            }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{sol.label}</div>
              <div style={{ color: '#555', lineHeight: 1.5 }}>{sol.description}</div>
            </div>
          ))}
        </div>
      )}

      {q.type === 'B' && q.aiExplanation && (
        <div style={{
          marginTop: 12,
          background: '#fffde7',
          padding: 12,
          borderRadius: 6,
          border: '2px solid #f59e0b',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#856404', marginBottom: 4 }}>⚠ AI 的解释（注意：可能包含错误！）</div>
          <div style={{ fontSize: 13, color: '#856404', fontStyle: 'italic' }}>{q.aiExplanation}</div>
        </div>
      )}
    </div>
  )
}

// ====== Navigation ======
function QuestionNav() {
  const { currentBatch, currentQuestionIndex, nextQuestion, submitTest } = useApp()
  const isLast = currentQuestionIndex >= currentBatch.questions.length - 1

  return (
    <div style={{
      display: 'flex',
      gap: 8,
      alignItems: 'center',
    }}>
      <div style={{ display: 'flex', gap: 4 }}>
        {currentBatch.questions.map((q, i) => (
          <div key={q.id} style={{
            width: 28, height: 28, borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700,
            background: i === currentQuestionIndex ? '#4fc3f7' : i < currentQuestionIndex ? '#c8e6c9' : '#e0e0e0',
            color: i === currentQuestionIndex ? '#fff' : '#555',
            transition: 'all 0.2s',
          }}>
            {q.type}
          </div>
        ))}
      </div>
      <button
        onClick={isLast ? submitTest : nextQuestion}
        style={{
          padding: '6px 18px',
          background: isLast ? '#4caf50' : '#4fc3f7',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          fontWeight: 600,
          cursor: 'pointer',
          fontSize: 13,
        }}
      >
        {isLast ? '✅ 交卷' : '下一题 →'}
      </button>
    </div>
  )
}

// ====== Main Test Environment ======
export default function TestEnvironment() {
  const [code, setCode] = useState('')
  const { submitAnswer, currentBatch, currentQuestionIndex, isTestActive, currentCandidate, logBehavior } = useApp()
  const q = currentBatch.questions[currentQuestionIndex]

  useEffect(() => {
    if (!isTestActive) return
    document.title = `AI Talent Eval - 作答中`
    return () => { document.title = 'AI Talent Evaluation' }
  }, [isTestActive])

  const handleCodeChange = (value: string | undefined) => {
    const v = value || ''
    setCode(v)
    if (q) submitAnswer(q.id, v)
    logBehavior({ timestamp: Date.now(), type: 'code_change', detail: 'code updated' })
  }

  const handleTerminalRun = (output: string) => {
    logBehavior({ timestamp: Date.now(), type: 'test_run', detail: output })
  }

  if (!isTestActive) return null

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f0f2f5' }}>
      {/* Top Bar */}
      <div style={{
        background: '#1a1a2e',
        color: '#fff',
        padding: '8px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 15, fontWeight: 700 }}>AI Talent Evaluation</span>
          <span style={{ fontSize: 12, color: '#888', padding: '2px 8px', background: '#2d2d3f', borderRadius: 4 }}>
            {currentCandidate?.name || 'Candidate'}
          </span>
        </div>
        <Timer />
        <QuestionNav />
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', gap: 8, padding: 8, overflow: 'hidden' }}>
        {/* Left: Question */}
        <div style={{ width: '35%', minWidth: 350 }}>
          <QuestionPanel onCodeChange={handleCodeChange} />
        </div>

        {/* Center: Code Editor */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ flex: 1, borderRadius: 8, overflow: 'hidden' }}>
            <Editor
              height="100%"
              defaultLanguage="typescript"
              theme="vs-dark"
              value={q?.starterCode || code || '// Start coding here...'}
              onChange={handleCodeChange}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                automaticLayout: true,
              }}
            />
          </div>
          {/* Bottom: Terminal */}
          <div style={{ height: 180 }}>
            <Terminal onRun={handleTerminalRun} />
          </div>
        </div>

        {/* Right: AI Chat */}
        <div style={{ width: '28%', minWidth: 280 }}>
          <AIChat />
        </div>
      </div>

      {/* Footer */}
      <div style={{
        background: '#fff',
        padding: '6px 20px',
        borderTop: '1px solid #e0e0e0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 11,
        color: '#999',
      }}>
        <span>📡 系统正在记录：录屏 · AI 对话日志 · 代码变更 · 测试运行 · 切屏检测</span>
        <span>禁止切出沙箱 | 当前题目 {currentQuestionIndex + 1}/{currentBatch.questions.length}</span>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  )
}
