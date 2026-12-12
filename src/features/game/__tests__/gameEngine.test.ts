import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../../../stores/gameStore'
import { calculateLevelFromXp } from '../scoringEngine'

describe('Game Progression & Achievement Engine', () => {
  beforeEach(() => {
    useGameStore.getState().resetProgress()
  })

  it('awards XP, levels up, and unlocks First Command achievement', () => {
    const store = useGameStore.getState()
    expect(store.xp).toBe(0)
    expect(store.level).toBe(1)

    store.completeMission('mission-1', 200)
    const updated = useGameStore.getState()
    expect(updated.completedMissions).toContain('mission-1')
    expect(updated.unlockedAchievements).toContain('first-command')
    // 200 mission XP + 50 achievement bonus = 250 XP -> Level 2
    expect(updated.xp).toBe(250)
    expect(updated.level).toBe(calculateLevelFromXp(250))
    expect(updated.level).toBeGreaterThanOrEqual(2)
  })

  it('records attempt stats accurately', () => {
    const store = useGameStore.getState()
    store.recordAttempt('ctrl-a', true, 500, 15)
    store.recordAttempt('ctrl-a', false)

    const updated = useGameStore.getState()
    expect(updated.totalAttempts).toBe(2)
    expect(updated.totalSuccesses).toBe(1)
    expect(updated.shortcutStats['ctrl-a'].attempts).toBe(2)
    expect(updated.shortcutStats['ctrl-a'].successes).toBe(1)
  })
})
