import React from 'react'
import { useApp } from '../context/AppContext'

export default function ResultsView() {
  const { currentCandidate, currentScore, currentBatch } = useApp()
  const s = currentScore
  if (!s) return null

  const passed = s.totalScore >= currentBatch.passLine

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: passed
        ? 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)'
        : 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: 40,
        width: 520,
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        textAlign: 'center',
      }}>
        {/* Result banner */}
        <div style={{ fontSize: 56, marginBottom: 12 }}>
          {passed ? '🎉' : '😔'}
        </div>
        <h1 style={{
          fontSize: 24,
          margin: '0 0 8px',
          color: passed ? '#2e7d32' : '#c62828',
        }}>
          {passed ? '恭喜，你已通过笔试！' : '很遗憾，本次未通过笔试'}
        </h1>
        <p style={{ color: '#666', fontSize: 13, marginBottom: 28 }}>
          {passed
            ? '你已进入面试短名单，后续会有人联系你安排面试。'
            : '感谢你的参与，期待下次有机会合作。'}
        </p>

        {/* Score cards */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
          <div style={{
            flex: 1,
            background: '#f5f5f5',
            padding: 16,
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 36, fontWeight: 700, color: '#1a1a2e' }}>
              {s.totalScore}
            </div>
            <div style={{ fontSize: 11, color: '#999' }}>总分</div>
          </div>
          <div style={{
            flex: 1,
            background: '#f5f5f5',
            padding: 16,
            borderRadius: 10,
          }}>
            <div style={{
              fontSize: 28,
              fontWeight: 700,
              padding: '4px 16px',
              borderRadius: 8,
              display: 'inline-block',
              background: { S: '#e8f5e9', A: '#e3f2fd', B: '#fff3e0', C: '#ffebee' }[s.grade],
              color: { S: '#2e7d32', A: '#1565c0', B: '#e65100', C: '#c62828' }[s.grade],
            }}>
              {s.grade}
            </div>
            <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>定级</div>
          </div>
          <div style={{
            flex: 1,
            background: '#f5f5f5',
            padding: 16,
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 24, color: '#f59e0b' }}>
              {'★'.repeat(s.stars)}{'☆'.repeat(5 - s.stars)}
            </div>
            <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>综合评分</div>
          </div>
        </div>

        {/* L1 L2 breakdown */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <div style={{ flex: 1, textAlign: 'left', padding: 12, background: '#e3f2fd', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: '#1565c0', fontWeight: 600 }}>L1 自动评分</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#1565c0' }}>{s.l1Score}</div>
            <div style={{ fontSize: 10, color: '#666' }}>代码通过率 · 测试覆盖</div>
          </div>
          <div style={{ flex: 1, textAlign: 'left', padding: 12, background: '#f3e5f5', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: '#7b1fa2', fontWeight: 600 }}>L2 AI 行为分析</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#7b1fa2' }}>{s.l2Score}</div>
            <div style={{ fontSize: 10, color: '#666' }}>Prompt 策略 · Debug 独立性</div>
          </div>
        </div>

        {/* AI analysis detail */}
        <div style={{
          background: '#fafbfc',
          padding: 16,
          borderRadius: 8,
          textAlign: 'left',
          fontSize: 13,
          lineHeight: 1.8,
          marginBottom: 20,
        }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>AI 行为分析详情</h4>
          <div>Prompt 有效性：{'★'.repeat(s.l2Details.promptQuality)}{'☆'.repeat(5 - s.l2Details.promptQuality)}</div>
          <div>Debug 独立性：{'★'.repeat(s.l2Details.debugIndependence)}{'☆'.repeat(5 - s.l2Details.debugIndependence)}</div>
          <div>任务拆解能力：{'★'.repeat(s.l2Details.taskDecomposition)}{'☆'.repeat(5 - s.l2Details.taskDecomposition)}</div>
          <div>
            AI 依赖度：
            <span style={{
              fontWeight: 600,
              color: { low: '#2e7d32', medium: '#f59e0b', high: '#c62828' }[s.l2Details.aiDependency],
              marginLeft: 6,
            }}>
              {s.l2Details.aiDependency === 'low' ? '✅ 低（独立思考能力强）' : s.l2Details.aiDependency === 'medium' ? '⚡ 中（部分依赖）' : '⚠ 高（过度依赖 AI）'}
            </span>
          </div>
          {s.l2Details.flags.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {s.l2Details.flags.map(f => (
                <span key={f} style={{
                  display: 'inline-block',
                  padding: '2px 8px',
                  borderRadius: 4,
                  marginRight: 6,
                  fontSize: 11,
                  background: f.includes('强') || f.includes('完美') ? '#e8f5e9' : '#ffebee',
                  color: f.includes('强') || f.includes('完美') ? '#2e7d32' : '#c62828',
                }}>{f}</span>
              ))}
            </div>
          )}
        </div>

        {/* Pass line info */}
        <div style={{
          background: passed ? '#e8f5e9' : '#ffebee',
          padding: 12,
          borderRadius: 8,
          fontSize: 12,
          color: passed ? '#2e7d32' : '#c62828',
        }}>
          本次通过线：<strong>{currentBatch.passLine} 分</strong>
          {passed ? ` | 你超出通过线 ${s.totalScore - currentBatch.passLine} 分` : ` | 距通过线差 ${currentBatch.passLine - s.totalScore} 分`}
        </div>
      </div>
    </div>
  )
}
