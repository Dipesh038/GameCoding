import { useEffect, useMemo } from 'react'
import { useGameStore } from '../stores/gameStore'
import {
  calculateAccuracy,
  calculateAverageResponseMs,
  getLevelProgress,
  getRecommendedNextMission,
  getWeakestCategory,
} from '../features/game/scoringEngine'
import { MISSIONS } from '../data/missions'

export function useGameProgress(trackPracticeTimer = false) {
  const store = useGameStore()

  useEffect(() => {
    if (!trackPracticeTimer) return
    const timer = window.setInterval(() => {
      store.addPracticeSeconds(5)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [trackPracticeTimer, store.addPracticeSeconds])

  const levelInfo = useMemo(() => getLevelProgress(store.xp), [store.xp])
  const accuracy = useMemo(() => calculateAccuracy(store), [store.totalAttempts, store.totalSuccesses])
  const avgResponseMs = useMemo(
    () => calculateAverageResponseMs(store),
    [store.shortcutStats],
  )
  const weakestCategory = useMemo(
    () => getWeakestCategory(store),
    [store.shortcutStats],
  )
  const nextMission = useMemo(
    () => getRecommendedNextMission(store),
    [store.completedMissions],
  )
  const missionCompletionPct = useMemo(
    () => Math.round((store.completedMissions.length / MISSIONS.length) * 100),
    [store.completedMissions.length],
  )

  return {
    ...store,
    levelInfo,
    accuracy,
    avgResponseMs,
    weakestCategory,
    nextMission,
    missionCompletionPct,
  }
}
