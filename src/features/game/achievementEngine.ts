import { GameProgressState } from '../../types'
import { ACHIEVEMENTS } from '../../data/achievements'
import { MISSIONS } from '../../data/missions'

export function evaluateNewAchievements(progress: GameProgressState): string[] {
  const completed = new Set(progress.completedMissions)
  const unlocked = new Set(progress.unlockedAchievements)
  const newlyUnlocked: string[] = []

  const check = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      newlyUnlocked.push(id)
    }
  }

  check('first-command', completed.size >= 1)
  check('word-navigator', completed.has('mission-1') && completed.has('mission-2'))
  check('selection-master', completed.has('mission-3'))
  check(
    'command-editor',
    completed.has('mission-4') &&
      completed.has('mission-5') &&
      completed.has('mission-6'),
  )
  check('process-controller', completed.has('mission-7'))
  check('bindkey-engineer', completed.has('mission-8') && completed.has('mission-9'))
  check('terminal-expert', completed.size >= MISSIONS.length)
  check('speed-demon', progress.bestTimeAttackScore >= 500)

  return newlyUnlocked
}

export function getAchievementBonusXp(achievementIds: string[]): number {
  return achievementIds.reduce((sum, id) => {
    const def = ACHIEVEMENTS.find((a) => a.id === id)
    return sum + (def?.xpBonus ?? 0)
  }, 0)
}
