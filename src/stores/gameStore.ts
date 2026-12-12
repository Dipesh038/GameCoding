import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { GameProgressState, PageId } from '../types'
import { calculateLevelFromXp } from '../features/game/scoringEngine'
import {
  evaluateNewAchievements,
  getAchievementBonusXp,
} from '../features/game/achievementEngine'
import { audioEngine } from '../utils/audioEngine'
import { useSettingsStore } from './settingsStore'

interface TransientToast {
  id: string
  title: string
  subtitle: string
  type: 'xp' | 'achievement' | 'level-up'
}

interface GameActions {
  setCurrentPage: (page: PageId) => void
  setSelectedMissionId: (id: string) => void
  recordAttempt: (
    shortcutId: string,
    success: boolean,
    responseMs?: number,
    xpAward?: number,
  ) => void
  markShortcutLearned: (shortcutId: string, xpAward?: number) => void
  completeMission: (missionId: string, xpReward: number) => void
  addPracticeSeconds: (seconds: number) => void
  updateBestTimeAttackScore: (score: number) => void
  updateBestMemoryStreak: (streak: number) => void
  recordTypingRun: (wpm: number, xpEarned: number) => void
  dismissToast: (id: string) => void
  resetProgress: () => void
}

interface GameStore extends GameProgressState, GameActions {
  currentPage: PageId
  selectedMissionId: string
  toasts: TransientToast[]
}

const INITIAL_PROGRESS: GameProgressState = {
  xp: 0,
  level: 1,
  completedMissions: [],
  learnedShortcuts: [],
  unlockedAchievements: [],
  totalAttempts: 0,
  totalSuccesses: 0,
  totalTimePracticingSec: 0,
  dailyStreak: 1,
  lastPracticeDate: null,
  shortcutStats: {},
  bestTimeAttackScore: 0,
  bestMemoryStreak: 0,
  bestTypingWpm: 0,
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function computeStreak(
  lastDate: string | null,
  currentStreak: number,
): { dailyStreak: number; lastPracticeDate: string } {
  const today = getTodayIsoDate()
  if (!lastDate) return { dailyStreak: 1, lastPracticeDate: today }
  if (lastDate === today) return { dailyStreak: currentStreak, lastPracticeDate: today }

  const prev = new Date(lastDate)
  const curr = new Date(today)
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000)
  if (diffDays === 1) {
    return { dailyStreak: currentStreak + 1, lastPracticeDate: today }
  }
  return { dailyStreak: 1, lastPracticeDate: today }
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_PROGRESS,
      currentPage: 'landing',
      selectedMissionId: 'mission-1',
      toasts: [],

      setCurrentPage: (currentPage) => set({ currentPage }),
      setSelectedMissionId: (selectedMissionId) => set({ selectedMissionId }),

      recordAttempt: (shortcutId, success, responseMs = 900, xpAward = 15) => {
        const state = get()
        const prevStat = state.shortcutStats[shortcutId] ?? {
          attempts: 0,
          successes: 0,
          totalResponseMs: 0,
        }
        const nextStat = {
          attempts: prevStat.attempts + 1,
          successes: prevStat.successes + (success ? 1 : 0),
          totalResponseMs: prevStat.totalResponseMs + (success ? responseMs : 0),
        }

        const gainedXp = success ? xpAward : 0
        const nextXp = state.xp + gainedXp
        const nextLevel = calculateLevelFromXp(nextXp)
        const streakUpdate = computeStreak(state.lastPracticeDate, state.dailyStreak)

        const newToasts = [...state.toasts]
        if (nextLevel > state.level) {
          const settings = useSettingsStore.getState()
          if (!settings.muted) {
            audioEngine.playLevelUp(settings.masterVolume * settings.sfxVolume)
          }
          newToasts.push({
            id: `lvl-${Date.now()}`,
            title: `Level ${nextLevel} Reached!`,
            subtitle: 'Your terminal mastery rank increased.',
            type: 'level-up',
          })
        }

        set({
          xp: nextXp,
          level: nextLevel,
          totalAttempts: state.totalAttempts + 1,
          totalSuccesses: state.totalSuccesses + (success ? 1 : 0),
          shortcutStats: { ...state.shortcutStats, [shortcutId]: nextStat },
          ...streakUpdate,
          toasts: newToasts.slice(-4),
        })
      },

      markShortcutLearned: (shortcutId, xpAward = 25) => {
        const state = get()
        if (state.learnedShortcuts.includes(shortcutId)) return
        const nextXp = state.xp + xpAward
        const nextLevel = calculateLevelFromXp(nextXp)
        set({
          learnedShortcuts: [...state.learnedShortcuts, shortcutId],
          xp: nextXp,
          level: nextLevel,
        })
      },

      completeMission: (missionId, xpReward) => {
        const state = get()
        const alreadyDone = state.completedMissions.includes(missionId)
        const nextCompleted = alreadyDone
          ? state.completedMissions
          : [...state.completedMissions, missionId]

        const baseXpGain = alreadyDone ? Math.round(xpReward * 0.25) : xpReward
        const draftProgress: GameProgressState = {
          ...state,
          completedMissions: nextCompleted,
          xp: state.xp + baseXpGain,
        }

        const newAchievements = evaluateNewAchievements(draftProgress)
        const bonusXp = getAchievementBonusXp(newAchievements)
        const finalXp = draftProgress.xp + bonusXp
        const finalLevel = calculateLevelFromXp(finalXp)

        const settings = useSettingsStore.getState()
        if (!settings.muted) {
          audioEngine.playMissionComplete(settings.masterVolume * settings.sfxVolume)
        }

        const newToasts = [...state.toasts]
        newToasts.push({
          id: `mission-${Date.now()}`,
          title: alreadyDone ? 'Mission Replayed!' : 'Mission Complete!',
          subtitle: `+${baseXpGain + bonusXp} XP awarded`,
          type: 'xp',
        })
        if (finalLevel > state.level) {
          newToasts.push({
            id: `lvl-${Date.now() + 1}`,
            title: `Level ${finalLevel} Unlocked!`,
            subtitle: 'Keep pushing your ZLE speed.',
            type: 'level-up',
          })
        }

        set({
          completedMissions: nextCompleted,
          unlockedAchievements: [
            ...state.unlockedAchievements,
            ...newAchievements,
          ],
          xp: finalXp,
          level: finalLevel,
          toasts: newToasts.slice(-4),
        })
      },

      addPracticeSeconds: (seconds) =>
        set((s) => ({ totalTimePracticingSec: s.totalTimePracticingSec + seconds })),

      updateBestTimeAttackScore: (score) => {
        const state = get()
        const nextBest = Math.max(state.bestTimeAttackScore, score)
        const draft: GameProgressState = { ...state, bestTimeAttackScore: nextBest }
        const newAchievements = evaluateNewAchievements(draft)
        const bonus = getAchievementBonusXp(newAchievements)
        const nextXp = state.xp + bonus
        set({
          bestTimeAttackScore: nextBest,
          unlockedAchievements: [
            ...state.unlockedAchievements,
            ...newAchievements,
          ],
          xp: nextXp,
          level: calculateLevelFromXp(nextXp),
        })
      },

      updateBestMemoryStreak: (streak) =>
        set((s) => ({ bestMemoryStreak: Math.max(s.bestMemoryStreak, streak) })),

      recordTypingRun: (wpm, xpEarned) => {
        const state = get()
        const nextXp = state.xp + Math.max(0, xpEarned)
        const nextLevel = calculateLevelFromXp(nextXp)
        const nextBestWpm = Math.max(state.bestTypingWpm ?? 0, wpm)
        const streakUpdate = computeStreak(state.lastPracticeDate, state.dailyStreak)
        set({
          bestTypingWpm: nextBestWpm,
          xp: nextXp,
          level: nextLevel,
          ...streakUpdate,
        })
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      resetProgress: () => set({ ...INITIAL_PROGRESS, toasts: [] }),
    }),
    {
      name: 'terminal-quest-progress-v1',
      partialize: (state) => ({
        xp: state.xp,
        level: state.level,
        completedMissions: state.completedMissions,
        learnedShortcuts: state.learnedShortcuts,
        unlockedAchievements: state.unlockedAchievements,
        totalAttempts: state.totalAttempts,
        totalSuccesses: state.totalSuccesses,
        totalTimePracticingSec: state.totalTimePracticingSec,
        dailyStreak: state.dailyStreak,
        lastPracticeDate: state.lastPracticeDate,
        shortcutStats: state.shortcutStats,
        bestTimeAttackScore: state.bestTimeAttackScore,
        bestMemoryStreak: state.bestMemoryStreak,
        bestTypingWpm: state.bestTypingWpm,
      }),
    },
  ),
)
