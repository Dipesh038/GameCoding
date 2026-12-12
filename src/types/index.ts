export type PageId =
  | 'landing'
  | 'dashboard'
  | 'training'
  | 'learn'
  | 'practice'
  | 'missions'
  | 'time-attack'
  | 'typing'
  | 'memory'
  | 'tester'
  | 'key-mapping'
  | 'stats'
  | 'settings'

export type ShortcutCategory =
  | 'navigation'
  | 'selection'
  | 'deletion'
  | 'editing'
  | 'process'
  | 'zsh'

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export type KeyMappingProfileId =
  | 'macos-zsh'
  | 'zsh-emacs'
  | 'zsh-vi'
  | 'custom'

export type KeyboardPlatform = 'macos' | 'windows'

export interface ModifiersState {
  ctrl: boolean
  alt: boolean // Option on macOS, Alt on Windows/Linux
  shift: boolean
  meta: boolean // Command on macOS, Win on Windows
}

export interface KeyChord {
  key: string // Normalized logical key: e.g. 'a', 'b', 'Space', 'r', 'd', 'Escape', 'Enter'
  code?: string // Optional physical KeyboardEvent.code hint
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  meta?: boolean
}

export interface KeyCombo {
  steps: KeyChord[] // 1 step for single chord (Ctrl+A), 2+ steps for sequences (Ctrl+Space then Option+B)
  display: string // Human-readable representation e.g. "Ctrl + A" or "Ctrl + Space → Option + B"
}

export type ShortcutKind =
  | 'zle-shortcut'
  | 'terminal-control'
  | 'shell-command'
  | 'macos-terminal'

export interface ShortcutDefinition {
  id: string
  level: 1 | 2 | 3 | 4 | 5 | 6
  category: ShortcutCategory
  name: string
  action: string
  description: string
  example: string
  caveat: string
  kind: ShortcutKind
  difficulty: DifficultyLevel
  defaultCombo: KeyCombo
  viEquivalent?: string
  zshCommandText?: string // For Level 6 commands like "bindkey -e"
  terminalOp: string // Action ID dispatched to terminal engine
  xpReward: number
}

export interface KeyMappingProfile {
  id: KeyMappingProfileId
  name: string
  description: string
  mappings: Record<string, KeyCombo> // shortcutId -> KeyCombo
}

export interface NormalizedKeyEvent {
  rawKey: string
  normalizedKey: string
  code: string
  modifiers: ModifiersState
  repeat: boolean
  isModifierOnly: boolean
  supported: boolean
  displayLabel: string
  chord: KeyChord
  timestamp: number
}

export interface TerminalProcessState {
  status: 'idle' | 'running' | 'suspended' | 'paused-output' | 'exited'
  processName?: string
  statusMessage?: string
}

export interface TerminalState {
  lines: string[] // Previous scrollback output lines
  prompt: string
  input: string
  cursor: number // 0..input.length
  mark: number | null // Selection mark set by Ctrl+Space
  killRing: string // Yank buffer for Ctrl+Y
  history: string[]
  historyIndex: number // -1 when editing fresh buffer, 0..history.length-1 when navigating
  historySearchActive: boolean
  historySearchQuery: string
  historySearchMatchIndex: number
  process: TerminalProcessState
  keymapMode: 'emacs' | 'vi-insert' | 'vi-command'
  lastEventMessage: string
  lastActionId: string | null
  screenClearedCount: number
}

export interface MissionStep {
  id: string
  instruction: string
  hint: string
  expectedShortcutIds?: string[] // Allowed shortcut IDs for this step
  expectedCommand?: string // For Level 6 typed zsh command steps
  validate: (state: TerminalState, lastShortcutId: string | null) => boolean
}

export interface MissionDefinition {
  id: string
  number: number
  title: string
  subtitle: string
  category: ShortcutCategory
  difficulty: DifficultyLevel
  description: string
  briefing: string
  initialPrompt?: string
  initialInput: string
  initialCursor: number
  initialHistory?: string[]
  initialProcess?: TerminalProcessState
  xpReward: number
  unlockAfterMissionId?: string
  steps: MissionStep[]
}

export interface AchievementDefinition {
  id: string
  title: string
  description: string
  icon: string
  xpBonus: number
  conditionText: string
}

export interface ShortcutStats {
  attempts: number
  successes: number
  totalResponseMs: number
}

export interface PhysicalKeySpec {
  id: string // Matches KeyboardEvent.code or canonical code
  code: string
  label: string
  subLabel?: string
  width: number // In keycap units (1u = standard alpha key)
  row: number
  isModifier?: boolean
  modifierType?: keyof ModifiersState
  accentColor?: 'cyan' | 'purple' | 'emerald' | 'amber'
}

export interface GameProgressState {
  xp: number
  level: number
  completedMissions: string[]
  learnedShortcuts: string[]
  unlockedAchievements: string[]
  totalAttempts: number
  totalSuccesses: number
  totalTimePracticingSec: number
  dailyStreak: number
  lastPracticeDate: string | null
  shortcutStats: Record<string, ShortcutStats>
  bestTimeAttackScore: number
  bestMemoryStreak: number
  bestTypingWpm: number
}

export interface SettingsState {
  platform: KeyboardPlatform
  activeProfile: KeyMappingProfileId
  customMappings: Record<string, KeyCombo>
  capturePaused: boolean
  masterVolume: number
  keyboardVolume: number
  sfxVolume: number
  musicVolume: number
  muted: boolean
  reducedMotion: boolean
  highContrast: boolean
  show3D: boolean
  showKeyHints: boolean
}
