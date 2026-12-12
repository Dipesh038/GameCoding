import { GameProgressState, ShortcutCategory } from '../../types'
import { SHORTCUTS } from '../../data/shortcuts'
import { MISSIONS } from '../../data/missions'

export function calculateLevelFromXp(xp: number): number {
  // Progressive curve: Level 1 = 0, Level 2 = 150, Level 3 = 350, ...
  let level = 1
  let threshold = 150
  let remaining = Math.max(0, xp)
  while (remaining >= threshold) {
    remaining -= threshold
    level++
    threshold = Math.round(threshold * 1.35)
  }
  return level
}

export function getLevelProgress(xp: number): {
  level: number
  currentLevelXp: number
  nextLevelXp: number
  percent: number
} {
  let level = 1
  let threshold = 150
  let remaining = Math.max(0, xp)
  while (remaining >= threshold) {
    remaining -= threshold
    level++
    threshold = Math.round(threshold * 1.35)
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
    percent: Math.min(100, Math.round((remaining / threshold) * 100)),
  }
}

export function calculateAccuracy(progress: GameProgressState): number {
  if (progress.totalAttempts === 0) return 100
  return Math.round((progress.totalSuccesses / progress.totalAttempts) * 100)
}

export function calculateAverageResponseMs(progress: GameProgressState): number {
  let totalSuccess = 0
  let totalMs = 0
  for (const stat of Object.values(progress.shortcutStats)) {
    totalSuccess += stat.successes
    totalMs += stat.totalResponseMs
  }
  if (totalSuccess === 0) return 0
  return Math.round(totalMs / totalSuccess)
}

export function getWeakestCategory(
  progress: GameProgressState,
): ShortcutCategory | null {
  const categoryStats: Record<string, { attempts: number; successes: number }> = {}
  for (const shortcut of SHORTCUTS) {
    const stat = progress.shortcutStats[shortcut.id]
    if (!stat || stat.attempts === 0) continue
    if (!categoryStats[shortcut.category]) {
      categoryStats[shortcut.category] = { attempts: 0, successes: 0 }
    }
    categoryStats[shortcut.category].attempts += stat.attempts
    categoryStats[shortcut.category].successes += stat.successes
  }

  let weakest: ShortcutCategory | null = null
  let lowestRate = 1.01
  for (const [cat, data] of Object.entries(categoryStats)) {
    const rate = data.successes / data.attempts
    if (rate < lowestRate) {
      lowestRate = rate
      weakest = cat as ShortcutCategory
    }
  }
  return weakest
}

export function getRecommendedNextMission(progress: GameProgressState) {
  const next = MISSIONS.find((m) => !progress.completedMissions.includes(m.id))
  return next ?? MISSIONS[MISSIONS.length - 1]
}
