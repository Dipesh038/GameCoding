import { useGameStore } from './stores/gameStore'
import { useSettingsStore } from './stores/settingsStore'
import { SidebarNav } from './components/Navigation/SidebarNav'
import { ToastOverlay } from './components/GameHUD/ToastOverlay'
import { LandingPage } from './pages/LandingPage'
import { DashboardPage } from './pages/DashboardPage'
import { TrainingArenaPage } from './pages/TrainingArenaPage'
import { LearnPage } from './pages/LearnPage'
import { PracticePage } from './pages/PracticePage'
import { MissionsPage } from './pages/MissionsPage'
import { TimeAttackPage } from './pages/TimeAttackPage'
import { TypingPage } from './pages/TypingPage'
import { MemoryPage } from './pages/MemoryPage'
import { KeyboardTesterPage } from './pages/KeyboardTesterPage'
import { KeyMappingPage } from './pages/KeyMappingPage'
import { StatsPage } from './pages/StatsPage'
import { SettingsPage } from './pages/SettingsPage'

export function App() {
  const currentPage = useGameStore((s) => s.currentPage)
  const highContrast = useSettingsStore((s) => s.highContrast)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage />
      case 'dashboard':
        return <DashboardPage />
      case 'training':
        return <TrainingArenaPage />
      case 'learn':
        return <LearnPage />
      case 'practice':
        return <PracticePage />
      case 'missions':
        return <MissionsPage />
      case 'time-attack':
        return <TimeAttackPage />
      case 'typing':
        return <TypingPage />
      case 'memory':
        return <MemoryPage />
      case 'tester':
        return <KeyboardTesterPage />
      case 'key-mapping':
        return <KeyMappingPage />
      case 'stats':
        return <StatsPage />
      case 'settings':
        return <SettingsPage />
      default:
        return <LandingPage />
    }
  }

  return (
    <div
      className={`min-h-screen cyber-grid-bg ${
        highContrast ? 'high-contrast' : ''
      } ${reducedMotion ? 'reduced-motion' : 'reduce-motion-auto'}`}
    >
      <SidebarNav />
      <main className="lg:pl-64 min-h-screen">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
          {renderPage()}
        </div>
      </main>
      <ToastOverlay />
    </div>
  )
}

export default App
