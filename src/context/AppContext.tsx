import React, { createContext, useContext, useState, useCallback } from 'react'
import { Candidate, Question, EvaluationScore, BehaviorLog, TestBatch } from '../types'
import { demoBatch, passLine } from '../data/demoData'

interface AppState {
  // Admin view
  currentBatch: TestBatch

  // Candidate test flow
  currentCandidate: Candidate | null
  currentQuestionIndex: number
  timeRemaining: number      // seconds
  isTestActive: boolean
  behaviorLogs: BehaviorLog[]
  answers: Record<string, string>  // questionId -> code/answer

  // Scoring
  currentScore: EvaluationScore | null

  // Actions
  loginAsCandidate: (email: string) => boolean
  startTest: () => void
  submitAnswer: (questionId: string, code: string) => void
  logBehavior: (log: BehaviorLog) => void
  nextQuestion: () => void
  submitTest: () => void
  setTimeRemaining: (t: number) => void

  // Admin
  setPassLine: (line: number) => void
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [batch, setBatch] = useState<TestBatch>({ ...demoBatch })
  const [currentCandidate, setCurrentCandidate] = useState<Candidate | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isTestActive, setIsTestActive] = useState(false)
  const [behaviorLogs, setBehaviorLogs] = useState<BehaviorLog[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [currentScore, setCurrentScore] = useState<EvaluationScore | null>(null)

  const loginAsCandidate = useCallback((email: string): boolean => {
    const candidate = batch.candidates.find(c => c.email === email)
    if (!candidate) return false
    setCurrentCandidate(candidate)
    return true
  }, [batch])

  const startTest = useCallback(() => {
    setIsTestActive(true)
    setCurrentQuestionIndex(0)
    setTimeRemaining(batch.questions[0]?.timeLimit * 60 || 1200)
    setBehaviorLogs([])
    setAnswers({})
    setCurrentScore(null)
  }, [batch])

  const logBehavior = useCallback((log: BehaviorLog) => {
    setBehaviorLogs(prev => [...prev, log])
  }, [])

  const submitAnswer = useCallback((questionId: string, code: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: code }))
  }, [])

  const nextQuestion = useCallback(() => {
    if (currentQuestionIndex < batch.questions.length - 1) {
      const nextIdx = currentQuestionIndex + 1
      setCurrentQuestionIndex(nextIdx)
      setTimeRemaining(batch.questions[nextIdx].timeLimit * 60)
    }
  }, [currentQuestionIndex, batch])

  const submitTest = useCallback(() => {
    setIsTestActive(false)
    // Simulate scoring
    const l1 = Math.floor(50 + Math.random() * 50)
    const l2 = Math.floor(50 + Math.random() * 50)
    const total = Math.floor((l1 + l2) / 2)
    const grade = total >= 90 ? 'S' as const : total >= 75 ? 'A' as const : total >= 60 ? 'B' as const : 'C' as const
    const stars = total >= 90 ? 5 : total >= 75 ? 4 : total >= 60 ? 3 : total >= 40 ? 2 : 1
    const score: EvaluationScore = {
      l1Score: l1,
      l2Score: l2,
      totalScore: total,
      grade,
      stars,
      l2Details: {
        promptQuality: Math.floor(Math.random() * 5) + 1,
        debugIndependence: Math.floor(Math.random() * 5) + 1,
        taskDecomposition: Math.floor(Math.random() * 5) + 1,
        aiDependency: total >= 75 ? 'low' : total >= 60 ? 'medium' : 'high',
        flags: total >= 90 ? ['完美交付', '自主 Debug 能力强'] : total >= 75 ? ['基本达标', '有一定独立性'] : ['过度依赖 AI'],
      },
    }
    setCurrentScore(score)
    // Update candidate in batch
    if (currentCandidate) {
      setBatch(prev => ({
        ...prev,
        candidates: prev.candidates.map(c =>
          c.id === currentCandidate.id
            ? { ...c, status: total >= passLine ? 'passed' as const : 'failed' as const, score }
            : c
        ),
      }))
    }
  }, [currentCandidate])

  const setPassLine = useCallback((line: number) => {
    setBatch(prev => ({ ...prev, passLine: line }))
  }, [])

  return (
    <AppContext.Provider value={{
      currentBatch: batch,
      currentCandidate,
      currentQuestionIndex,
      timeRemaining,
      isTestActive,
      behaviorLogs,
      answers,
      currentScore,
      loginAsCandidate,
      startTest,
      submitAnswer,
      logBehavior,
      nextQuestion,
      submitTest,
      setTimeRemaining,
      setPassLine,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
