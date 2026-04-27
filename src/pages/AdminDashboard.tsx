import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function AdminDashboard() {
  const { currentBatch, setPassLine } = useApp()
  const [view, setView] = useState<'overview' | 'detail'>('overview')
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null)

  const completed = currentBatch.candidates.filter(c => c.status === 'completed' || c.status === 'passed' || c.status === 'failed')
  const passed = completed.filter(c => c.score && c.score.totalScore >= currentBatch.passLine)
  const failed = completed.filter(c => c.score && c.score.totalScore < currentBatch.passLine)
  const pending = currentBatch.candidates.filter(c => c.status === 'pending' || c.status === 'in_progress')

  // Score distribution
  const dist = [
    { range: '90-100 (S)', count: completed.filter(c => c.score && c.score.totalScore >= 90).length, color: '#66bb6a' },
    { range: '75-89 (A)', count: completed.filter(c => c.score && c.score.totalScore >= 75 && c.score.totalScore < 90).length, color: '#42a5f5' },
    { range: '60-74 (B)', count: completed.filter(c => c.score && c.score.totalScore >= 60 && c.score.totalScore < 75).length, color: '#ffa726' },
    { range: '< 60 (C)', count: completed.filter(c => c.score && c.score.totalScore < 60).length, color: '#ef5350' },
  ]

  const GradeBadge = ({ grade }: { grade: string }) => {
    const colors: Record<string, string> = { S: '#66bb6a', A: '#42a5f5', B: '#ffa726', C: '#ef5350' }
    return (
      <span style={{
        background: colors[grade] || '#999',
        color: '#fff',
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 12,
        fontWeight: 700,
      }}>
        {grade}
      </span>
    )
  }

  const Stars = ({ n }: { n: number }) => (
    <span>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Header */}
      <div style={{ background: '#1a1a2e', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20 }}>📊 AI Talent Evaluation - 管理台</h1>
          <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
            {currentBatch.name} | 通过线: {currentBatch.passLine}分 | {currentBatch.timeWindow.start} ~ {currentBatch.timeWindow.end}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <label style={{ fontSize: 12, color: '#aaa' }}>
            通过线
            <input
              type="number"
              value={currentBatch.passLine}
              onChange={e => setPassLine(Number(e.target.value))}
              style={{
                marginLeft: 6, width: 50, padding: '4px 8px', borderRadius: 4, border: '1px solid #444',
                background: '#2d2d3f', color: '#fff', fontSize: 13,
              }}
            />
          </label>
        </div>
      </div>

      <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
        {/* Stats Cards */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          {[
            { label: '总人数', value: currentBatch.candidates.length, color: '#1a1a2e' },
            { label: '已完成', value: completed.length, color: '#42a5f5' },
            { label: '通过', value: passed.length, color: '#66bb6a' },
            { label: '未通过', value: failed.length, color: '#ef5350' },
            { label: '待考', value: pending.length, color: '#999' },
          ].map(s => (
            <div key={s.label} style={{
              flex: 1,
              background: '#fff',
              padding: 16,
              borderRadius: 8,
              textAlign: 'center',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div style={{ background: '#fff', padding: 20, borderRadius: 8, marginBottom: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: 15 }}>分数分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dist}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {dist.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Candidate Table */}
        <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: 15 }}>候选人列表</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0', textAlign: 'left' }}>
                <th style={{ padding: '8px 12px', color: '#999' }}>姓名</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>学校</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>状态</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>L1</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>L2</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>总分</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>定级</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>评分</th>
                <th style={{ padding: '8px 12px', color: '#999' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {currentBatch.candidates.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '10px 12px', color: '#666' }}>{c.university}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 4, fontSize: 11,
                      background: c.status === 'passed' ? '#e8f5e9' : c.status === 'failed' ? '#ffebee' : c.status === 'in_progress' ? '#e3f2fd' : '#f5f5f5',
                      color: c.status === 'passed' ? '#2e7d32' : c.status === 'failed' ? '#c62828' : c.status === 'in_progress' ? '#1565c0' : '#999',
                    }}>
                      {c.status === 'passed' ? '✅ 通过' : c.status === 'failed' ? '❌ 未通过' : c.status === 'in_progress' ? '🔄 进行中' : '⏳ 待考'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{c.score?.l1Score ?? '-'}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{c.score?.l2Score ?? '-'}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, fontFamily: 'monospace' }}>{c.score?.totalScore ?? '-'}</td>
                  <td style={{ padding: '10px 12px' }}>{c.score ? <GradeBadge grade={c.score.grade} /> : '-'}</td>
                  <td style={{ padding: '10px 12px', color: '#f59e0b' }}>{c.score ? <Stars n={c.score.stars} /> : '-'}</td>
                  <td style={{ padding: '10px 12px' }}>
                    {c.score && (
                      <button
                        onClick={() => { setView('detail'); setSelectedCandidate(c.id) }}
                        style={{
                          padding: '4px 10px', fontSize: 11, border: '1px solid #42a5f5', color: '#42a5f5',
                          background: '#fff', borderRadius: 4, cursor: 'pointer',
                        }}
                      >
                        详情
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail Modal */}
        {view === 'detail' && selectedCandidate && (() => {
          const c = currentBatch.candidates.find(x => x.id === selectedCandidate)
          if (!c?.score) return null
          const s = c.score
          return (
            <div style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
            }} onClick={() => setView('overview')}>
              <div style={{
                background: '#fff', borderRadius: 12, padding: 28, maxWidth: 500, width: '90%',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
              }} onClick={e => e.stopPropagation()}>
                <h2 style={{ margin: '0 0 4px 0' }}>{c.name}</h2>
                <p style={{ color: '#999', marginBottom: 16, fontSize: 13 }}>{c.university} · {c.email}</p>

                <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                  <div style={{ flex: 1, textAlign: 'center', padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
                    <div style={{ fontSize: 32, fontWeight: 700, color: '#1a1a2e' }}>{s.totalScore}</div>
                    <div style={{ fontSize: 11, color: '#999' }}>总分</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
                    <div style={{ fontSize: 32 }}><GradeBadge grade={s.grade} /></div>
                    <div style={{ fontSize: 11, color: '#999' }}>定级</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
                    <div style={{ fontSize: 24, color: '#f59e0b' }}><Stars n={s.stars} /></div>
                    <div style={{ fontSize: 11, color: '#999' }}>评分</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                  <div style={{ flex: 1, textAlign: 'center', padding: 8, background: '#e3f2fd', borderRadius: 6 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#1565c0' }}>L1: {s.l1Score}</div>
                    <div style={{ fontSize: 10, color: '#666' }}>自动评分</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', padding: 8, background: '#f3e5f5', borderRadius: 6 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#7b1fa2' }}>L2: {s.l2Score}</div>
                    <div style={{ fontSize: 10, color: '#666' }}>AI 行为分析</div>
                  </div>
                </div>

                <div style={{ fontSize: 13 }}>
                  <h4 style={{ margin: '0 0 8px' }}>AI 行为分析</h4>
                  <div>Prompt 质量：{'★'.repeat(s.l2Details.promptQuality)}</div>
                  <div>Debug 独立性：{'★'.repeat(s.l2Details.debugIndependence)}</div>
                  <div>任务拆解：{'★'.repeat(s.l2Details.taskDecomposition)}</div>
                  <div>AI 依赖度：<span style={{
                    color: { low: '#2e7d32', medium: '#f59e0b', high: '#c62828' }[s.l2Details.aiDependency],
                    fontWeight: 600,
                  }}>{s.l2Details.aiDependency === 'low' ? '低 ✓' : s.l2Details.aiDependency === 'medium' ? '中' : '高 ⚠'}</span></div>
                  {s.l2Details.flags.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>标记：</div>
                      {s.l2Details.flags.map(f => (
                        <span key={f} style={{
                          display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11,
                          background: f.includes('强') || f.includes('完美') ? '#e8f5e9' : '#ffebee',
                          color: f.includes('强') || f.includes('完美') ? '#2e7d32' : '#c62828',
                          marginRight: 6, marginBottom: 4,
                        }}>{f}</span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setView('overview')}
                  style={{
                    marginTop: 20, width: '100%', padding: '8px', background: '#1a1a2e', color: '#fff',
                    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14,
                  }}
                >
                  关闭
                </button>
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
