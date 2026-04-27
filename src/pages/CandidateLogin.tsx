import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function CandidateLogin() {
  const { loginAsCandidate, startTest, currentCandidate, isTestActive } = useApp()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [step, setStep] = useState<'login' | 'consent' | 'ready'>('login')

  const handleLogin = () => {
    const ok = loginAsCandidate(email.trim())
    if (ok) {
      setError('')
      setStep('consent')
    } else {
      setError('候选人信息未找到，请检查邮箱地址')
    }
  }

  const handleConsent = () => {
    setStep('ready')
  }

  const handleStart = () => {
    startTest()
  }

  if (isTestActive) return null

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: 40,
        width: 480,
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🧠</div>
          <h1 style={{ fontSize: 22, margin: 0, color: '#1a1a2e' }}>AI Talent Evaluation</h1>
          <p style={{ fontSize: 13, color: '#999', marginTop: 6 }}>新一代 AI 协作能力评估</p>
        </div>

        {step === 'login' && (
          <>
            <div style={{
              background: '#f0f7ff',
              padding: 14,
              borderRadius: 8,
              fontSize: 13,
              color: '#1565c0',
              marginBottom: 20,
              lineHeight: 1.6,
            }}>
              📋 本评测共 <strong>4 道题，45 分钟</strong><br />
              📡 全程录屏 + AI 对话记录<br />
              ⚙ 请在安静环境中独立完成
            </div>
            <label style={{ fontSize: 13, color: '#333', fontWeight: 600, display: 'block', marginBottom: 6 }}>
              请输入学校邮箱 / 评测码
            </label>
            <input
              type="text"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="zhangsan@university.edu.cn"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 8,
                border: error ? '2px solid #ef5350' : '2px solid #e0e0e0',
                fontSize: 15,
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border 0.2s',
              }}
              autoFocus
            />
            {error && <p style={{ color: '#ef5350', fontSize: 12, marginTop: 6 }}>{error}</p>}
            <button
              onClick={handleLogin}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: 16,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              验证身份
            </button>
            <p style={{ fontSize: 11, color: '#aaa', marginTop: 12, textAlign: 'center' }}>
              Demo: 输入 zhangsan@university.edu.cn 等邮箱
            </p>
          </>
        )}

        {step === 'consent' && (
          <>
            <h2 style={{ fontSize: 18, margin: '0 0 16px', color: '#1a1a2e' }}>
              👤 {currentCandidate?.name}，欢迎参加评估
            </h2>
            <div style={{
              background: '#fffde7',
              padding: 16,
              borderRadius: 8,
              border: '1px solid #f59e0b',
              marginBottom: 16,
              fontSize: 13,
              lineHeight: 1.7,
              color: '#5d4037',
            }}>
              <strong>请确认以下规则：</strong><br />
              ✅ 我同意本评测全程录屏<br />
              ✅ 我同意系统记录我的 AI 对话和代码操作<br />
              ✅ 我不会使用其他设备或外部帮助<br />
              ✅ 我不会尝试切出沙箱环境<br />
              ✅ 我理解作弊行为会导致评估无效
            </div>
            <button
              onClick={handleConsent}
              style={{
                width: '100%',
                padding: '12px',
                background: '#1a1a2e',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              我同意，进入评测
            </button>
          </>
        )}

        {step === 'ready' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🚀</div>
              <h2 style={{ fontSize: 20, margin: '0 0 8px', color: '#1a1a2e' }}>准备就绪</h2>
              <p style={{ fontSize: 13, color: '#666', lineHeight: 1.6 }}>
                沙箱环境已配置完毕<br />
                评测共 45 分钟，包含 4 道题目<br />
                点击开始后自动计时
              </p>
            </div>
            <button
              onClick={handleStart}
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, #66bb6a 0%, #43a047 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              开始评测
            </button>
          </>
        )}
      </div>
    </div>
  )
}
