// ====== Core Types for AI Talent Evaluation ======

export interface Candidate {
  id: string
  name: string
  email: string
  university?: string
  status: 'pending' | 'in_progress' | 'completed' | 'passed' | 'failed'
  score?: EvaluationScore
}

export interface Question {
  id: string
  type: 'A' | 'B' | 'C' | 'D'
  title: string
  description: string
  timeLimit: number // minutes
  weight: number   // percentage
  detail: string   // markdown content
  starterCode?: string
  testCases?: TestCase[]
  aiBuggyCode?: string     // for type B
  aiExplanation?: string   // for type B (wrong explanation)
  solutions?: Solution[]   // for type C
  learningTask?: string    // for type D
}

export interface TestCase {
  id: string
  name: string
  input: string
  expectedOutput: string
  hidden: boolean
}

export interface Solution {
  id: string
  label: string
  description: string
  isGood: boolean
}

export interface EvaluationScore {
  l1Score: number       // 0-100 auto score
  l2Score: number       // 0-100 AI behavior score
  totalScore: number    // 0-100 combined
  grade: 'S' | 'A' | 'B' | 'C'
  stars: number         // 1-5
  l2Details: {
    promptQuality: number
    debugIndependence: number
    taskDecomposition: number
    aiDependency: 'low' | 'medium' | 'high'
    flags: string[]
  }
}

export interface TestBatch {
  id: string
  name: string
  createdAt: string
  candidates: Candidate[]
  questions: Question[]
  passLine: number      // baseline score
  timeWindow: { start: string; end: string }
}

export interface BehaviorLog {
  timestamp: number
  type: 'prompt_sent' | 'code_change' | 'test_run' | 'error' | 'tab_switch' | 'question_switch'
  detail: string
}

export interface AIAssistantState {
  messages: AIMessage[]
  isThinking: boolean
}

export interface AIMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}
