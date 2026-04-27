import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import AdminDashboard from './pages/AdminDashboard'
import CandidateLogin from './pages/CandidateLogin'
import TestEnvironment from './pages/TestEnvironment'
import ResultsView from './pages/ResultsView'

function AppRoutes() {
  const { isTestActive, currentScore } = useApp()

  if (isTestActive) return <TestEnvironment />
  if (currentScore && !isTestActive) return <ResultsView />

  return (
    <Routes>
      <Route path="/" element={<CandidateLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  )
}
