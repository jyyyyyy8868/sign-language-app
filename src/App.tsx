import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useSettings } from './store/useSettings'
import BottomNav from './components/BottomNav'
import HomePage from './pages/Home'
import TranslatePage from './pages/Translate'
import SignToTextPage from './pages/translate/SignToText'
import TextToSignPage from './pages/translate/TextToSign'
import LearnPage from './pages/Learn'
import LessonDetailPage from './pages/learn/LessonDetail'
import PracticePage from './pages/learn/Practice'
import QuizPage from './pages/learn/Quiz'
import ScenarioListPage from './pages/learn/ScenarioList'
import ScenarioPlayPage from './pages/learn/ScenarioPlay'
import LibraryPage from './pages/Library'
import ProfilePage from './pages/Profile'

/** 只有首页/翻译/学习/词库/我的五个主页面显示底部导航 */
function Layout() {
  const location = useLocation()
  const showNav = ['/', '/translate', '/learn', '/library', '/profile'].includes(location.pathname)
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col">
      <main className={`flex-1 ${showNav ? 'pb-24' : 'pb-8'}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/translate" element={<TranslatePage />} />
          <Route path="/translate/sign-to-text" element={<SignToTextPage />} />
          <Route path="/translate/text-to-sign" element={<TextToSignPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/lesson/:lessonId" element={<LessonDetailPage />} />
          <Route path="/learn/lesson/:lessonId/practice" element={<PracticePage />} />
          <Route path="/learn/lesson/:lessonId/quiz" element={<QuizPage />} />
          <Route path="/learn/scenarios" element={<ScenarioListPage />} />
          <Route path="/learn/scenarios/:scenarioId" element={<ScenarioPlayPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showNav && <BottomNav />}
    </div>
  )
}

export default function App() {
  const darkMode = useSettings((s) => s.darkMode)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  )
}
