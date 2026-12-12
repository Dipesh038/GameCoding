import { MissionDefinition } from '../types'

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'mission-1',
    number: 1,
    title: 'Navigate the Command Line',
    subtitle: 'Line & Character Jumps',
    category: 'navigation',
    difficulty: 'beginner',
    description:
      'Jump effortlessly between line boundaries and individual characters without reaching for the mouse or arrow cluster.',
    briefing:
      'Start at the middle of a git command. Jump to the start, jump to the end, and step backward one character.',
    initialInput: 'git commit -m "deploy terminal quest"',
    initialCursor: 15,
    xpReward: 100,
    steps: [
      {
        id: 'm1-s1',
        instruction: 'Move the cursor to the beginning of the line',
        hint: 'Press Ctrl + A',
        expectedShortcutIds: ['ctrl-a'],
        validate: (state, lastId) => lastId === 'ctrl-a' && state.cursor === 0,
      },
      {
        id: 'm1-s2',
        instruction: 'Jump directly to the end of the line',
        hint: 'Press Ctrl + E',
        expectedShortcutIds: ['ctrl-e'],
        validate: (state, lastId) =>
          lastId === 'ctrl-e' && state.cursor === state.input.length,
      },
      {
        id: 'm1-s3',
        instruction: 'Step one character backward inside the quote',
        hint: 'Press Ctrl + B',
        expectedShortcutIds: ['ctrl-b'],
        validate: (state, lastId) =>
          lastId === 'ctrl-b' && state.cursor === state.input.length - 1,
      },
      {
        id: 'm1-s4',
        instruction: 'Step one character forward back to the end',
        hint: 'Press Ctrl + F',
        expectedShortcutIds: ['ctrl-f'],
        validate: (state, lastId) =>
          lastId === 'ctrl-f' && state.cursor === state.input.length,
      },
    ],
  },
  {
    id: 'mission-2',
    number: 2,
    title: 'Move Between Words',
    subtitle: 'Meta Word Navigation',
    category: 'navigation',
    difficulty: 'beginner',
    description:
      'Traverse multi-argument shell commands at word speed using Option (Meta) + B and Option + F.',
    briefing:
      'Hop backward across flags to reach the container name, then jump forward again.',
    initialInput: 'docker run --rm -it node:22-alpine zsh',
    initialCursor: 40,
    xpReward: 120,
    unlockAfterMissionId: 'mission-1',
    steps: [
      {
        id: 'm2-s1',
        instruction: 'Jump one word backward past "zsh"',
        hint: 'Press Option + B',
        expectedShortcutIds: ['opt-b'],
        validate: (state, lastId) =>
          lastId === 'opt-b' && state.input.slice(state.cursor).startsWith('zsh'),
      },
      {
        id: 'm2-s2',
        instruction: 'Jump backward again over "alpine"',
        hint: 'Press Option + B',
        expectedShortcutIds: ['opt-b'],
        validate: (state, lastId) => lastId === 'opt-b' && state.cursor < 37,
      },
      {
        id: 'm2-s3',
        instruction: 'Move one word forward using Meta motion',
        hint: 'Press Option + F',
        expectedShortcutIds: ['opt-f'],
        validate: (_state, lastId) => lastId === 'opt-f',
      },
    ],
  },
  {
    id: 'mission-3',
    number: 3,
    title: 'Select a Word Without a Mouse',
    subtitle: 'ZLE Mark & Region Selection',
    category: 'selection',
    difficulty: 'intermediate',
    description:
      'Learn zsh’s stateful mark-and-motion selection: set the mark with Ctrl + Space, then extend the region.',
    briefing:
      'Move to the end of `hello world testing terminal`, set the selection mark, and select the previous word.',
    initialInput: 'hello world testing terminal',
    initialCursor: 12,
    xpReward: 150,
    unlockAfterMissionId: 'mission-2',
    steps: [
      {
        id: 'm3-s1',
        instruction: 'Move the cursor to the end of the line',
        hint: 'Press Ctrl + E',
        expectedShortcutIds: ['ctrl-e'],
        validate: (state) => state.cursor === state.input.length,
      },
      {
        id: 'm3-s2',
        instruction: 'Set the ZLE selection mark at the end',
        hint: 'Press Ctrl + Space',
        expectedShortcutIds: ['ctrl-space'],
        validate: (state) => state.mark === state.input.length,
      },
      {
        id: 'm3-s3',
        instruction: 'Extend selection backward by one word to highlight "terminal"',
        hint: 'Press Option + B',
        expectedShortcutIds: ['opt-b', 'select-word-back'],
        validate: (state) => {
          if (state.mark === null) return false
          const start = Math.min(state.mark, state.cursor)
          const end = Math.max(state.mark, state.cursor)
          return state.input.slice(start, end) === 'terminal'
        },
      },
    ],
  },
  {
    id: 'mission-4',
    number: 4,
    title: 'Delete Words Efficiently',
    subtitle: 'Surgical ZLE Killing',
    category: 'deletion',
    difficulty: 'intermediate',
    description:
      'Eliminate characters, whole words, prefixes, and suffixes cleanly with ZLE kill commands.',
    briefing:
      'Clean up a noisy command line using Ctrl + W, Option + D, Ctrl + K, and Ctrl + H.',
    initialInput: 'npm run build --force-legacy --verbose --old-flag',
    initialCursor: 49,
    xpReward: 160,
    unlockAfterMissionId: 'mission-3',
    steps: [
      {
        id: 'm4-s1',
        instruction: 'Delete the final word ("flag") backward',
        hint: 'Press Ctrl + W',
        expectedShortcutIds: ['ctrl-w'],
        validate: (state, lastId) =>
          lastId === 'ctrl-w' && !state.input.endsWith('flag'),
      },
      {
        id: 'm4-s2',
        instruction: 'Jump to the beginning of the line',
        hint: 'Press Ctrl + A',
        expectedShortcutIds: ['ctrl-a'],
        validate: (state) => state.cursor === 0,
      },
      {
        id: 'm4-s3',
        instruction: 'Delete the next word ("npm") forward',
        hint: 'Press Option + D',
        expectedShortcutIds: ['opt-d'],
        validate: (state, lastId) =>
          lastId === 'opt-d' && !state.input.startsWith('npm'),
      },
      {
        id: 'm4-s4',
        instruction: 'Delete everything after the cursor to clear the line',
        hint: 'Press Ctrl + K',
        expectedShortcutIds: ['ctrl-k'],
        validate: (state, lastId) =>
          lastId === 'ctrl-k' && state.input.length === 0,
      },
    ],
  },
  {
    id: 'mission-5',
    number: 5,
    title: 'Edit an Entire Command',
    subtitle: 'Transpose, Kill & Yank',
    category: 'editing',
    difficulty: 'intermediate',
    description:
      'Fix transposed letters with Ctrl + T, cut a segment with Ctrl + K, and yank it back with Ctrl + Y.',
    briefing:
      'Fix the `gti` typo, clear the trailing branch name into the kill ring, then yank it back.',
    initialInput: 'gti checkout main',
    initialCursor: 3,
    xpReward: 170,
    unlockAfterMissionId: 'mission-4',
    steps: [
      {
        id: 'm5-s1',
        instruction: 'Swap the last two characters to turn "gti" into "git"',
        hint: 'Press Ctrl + T',
        expectedShortcutIds: ['ctrl-t'],
        validate: (state, lastId) =>
          lastId === 'ctrl-t' && state.input.startsWith('git'),
      },
      {
        id: 'm5-s2',
        instruction: 'Kill everything after the cursor into the ZLE kill ring',
        hint: 'Press Ctrl + K',
        expectedShortcutIds: ['ctrl-k'],
        validate: (state, lastId) =>
          lastId === 'ctrl-k' && state.killRing.includes('checkout main'),
      },
      {
        id: 'm5-s3',
        instruction: 'Yank (restore) the killed text back onto the line',
        hint: 'Press Ctrl + Y',
        expectedShortcutIds: ['ctrl-y'],
        validate: (state, lastId) =>
          lastId === 'ctrl-y' && state.input === 'git checkout main',
      },
      {
        id: 'm5-s4',
        instruction: 'Clear the terminal viewport without losing your command',
        hint: 'Press Ctrl + L',
        expectedShortcutIds: ['ctrl-l'],
        validate: (state, lastId) =>
          lastId === 'ctrl-l' && state.screenClearedCount > 0,
      },
    ],
  },
  {
    id: 'mission-6',
    number: 6,
    title: 'Search Command History',
    subtitle: 'History Navigation & Reverse Search',
    category: 'editing',
    difficulty: 'intermediate',
    description:
      'Recall previous commands with Ctrl + P / Ctrl + N and trigger incremental reverse search with Ctrl + R.',
    briefing:
      'Cycle backward and forward through zsh history, then activate reverse incremental search.',
    initialInput: '',
    initialCursor: 0,
    initialHistory: [
      'echo $SHELL',
      'git status -sb',
      'docker compose up -d',
      'npm run build',
    ],
    xpReward: 170,
    unlockAfterMissionId: 'mission-5',
    steps: [
      {
        id: 'm6-s1',
        instruction: 'Recall the previous command in history',
        hint: 'Press Ctrl + P',
        expectedShortcutIds: ['ctrl-p'],
        validate: (state, lastId) =>
          lastId === 'ctrl-p' && state.input === 'npm run build',
      },
      {
        id: 'm6-s2',
        instruction: 'Step back one more command to "docker compose up -d"',
        hint: 'Press Ctrl + P again',
        expectedShortcutIds: ['ctrl-p'],
        validate: (state, lastId) =>
          lastId === 'ctrl-p' && state.input === 'docker compose up -d',
      },
      {
        id: 'm6-s3',
        instruction: 'Step forward toward newer history',
        hint: 'Press Ctrl + N',
        expectedShortcutIds: ['ctrl-n'],
        validate: (state, lastId) =>
          lastId === 'ctrl-n' && state.input === 'npm run build',
      },
      {
        id: 'm6-s4',
        instruction: 'Activate reverse incremental history search',
        hint: 'Press Ctrl + R',
        expectedShortcutIds: ['ctrl-r'],
        validate: (state, lastId) =>
          lastId === 'ctrl-r' && state.historySearchActive,
      },
    ],
  },
  {
    id: 'mission-7',
    number: 7,
    title: 'Control Suspended Processes',
    subtitle: 'TTY Signals & Flow Control',
    category: 'process',
    difficulty: 'advanced',
    description:
      'Practice tty line-discipline control signals: suspend a job, interrupt a task, pause/resume flow, and send EOF.',
    briefing:
      'A simulated build watcher is running. Suspend it, pause/resume output flow, interrupt, then send EOF on an empty prompt.',
    initialInput: '',
    initialCursor: 0,
    initialProcess: {
      status: 'running',
      processName: 'vite dev --watch',
      statusMessage: 'Watching files for changes...',
    },
    xpReward: 200,
    unlockAfterMissionId: 'mission-6',
    steps: [
      {
        id: 'm7-s1',
        instruction: 'Suspend the active foreground process (SIGTSTP)',
        hint: 'Press Ctrl + Z',
        expectedShortcutIds: ['ctrl-z'],
        validate: (state, lastId) =>
          lastId === 'ctrl-z' && state.process.status === 'suspended',
      },
      {
        id: 'm7-s2',
        instruction: 'Pause terminal output flow (XOFF)',
        hint: 'Press Ctrl + S',
        expectedShortcutIds: ['ctrl-s'],
        validate: (state, lastId) =>
          lastId === 'ctrl-s' && state.process.status === 'paused-output',
      },
      {
        id: 'm7-s3',
        instruction: 'Resume terminal output paused by Ctrl + S (XON)',
        hint: 'Press Ctrl + Q',
        expectedShortcutIds: ['ctrl-q'],
        validate: (state, lastId) =>
          lastId === 'ctrl-q' && state.process.status !== 'paused-output',
      },
      {
        id: 'm7-s4',
        instruction: 'Send SIGINT interrupt signal to clear/abort',
        hint: 'Press Ctrl + C',
        expectedShortcutIds: ['ctrl-c'],
        validate: (state, lastId) =>
          lastId === 'ctrl-c' && state.process.status === 'idle',
      },
      {
        id: 'm7-s5',
        instruction: 'Send EOF on an empty prompt to close the subshell',
        hint: 'Press Ctrl + D (with empty input)',
        expectedShortcutIds: ['ctrl-d-eof'],
        validate: (state, lastId) =>
          lastId === 'ctrl-d-eof' && state.process.status === 'exited',
      },
    ],
  },
  {
    id: 'mission-8',
    number: 8,
    title: 'Understand zsh Keybindings',
    subtitle: 'Shell Inspection & History Commands',
    category: 'zsh',
    difficulty: 'intermediate',
    description:
      'Inspect your active shell, list keybindings with `bindkey`, and explore history built-ins.',
    briefing:
      'Type and execute real zsh diagnostic commands: `echo $SHELL`, `bindkey`, `bindkey -L`, and `history`.',
    initialInput: '',
    initialCursor: 0,
    xpReward: 190,
    unlockAfterMissionId: 'mission-7',
    steps: [
      {
        id: 'm8-s1',
        instruction: 'Display your current shell by running `echo $SHELL`',
        hint: 'Type `echo $SHELL` and press Enter',
        expectedCommand: 'echo $SHELL',
        validate: (state) => state.lastActionId === 'cmd:echo $SHELL',
      },
      {
        id: 'm8-s2',
        instruction: 'Display active ZLE keyboard bindings with `bindkey`',
        hint: 'Type `bindkey` and press Enter',
        expectedCommand: 'bindkey',
        validate: (state) => state.lastActionId === 'cmd:bindkey',
      },
      {
        id: 'm8-s3',
        instruction: "Inspect the Ctrl + R binding with `bindkey '^R'`",
        hint: "Type `bindkey '^R'` (use Shift + 6 for ^) and press Enter",
        expectedCommand: "bindkey '^R'",
        validate: (state) => state.lastActionId === "cmd:bindkey '^R'",
      },
      {
        id: 'm8-s4',
        instruction: 'List recent commands with `fc -l`',
        hint: 'Type `fc -l` and press Enter',
        expectedCommand: 'fc -l',
        validate: (state) => state.lastActionId === 'cmd:fc -l',
      },
    ],
  },
  {
    id: 'mission-9',
    number: 9,
    title: 'Customize bindkey Shortcuts',
    subtitle: 'Emacs, Vi & ~/.zshrc Workflow',
    category: 'zsh',
    difficulty: 'advanced',
    description:
      'Switch between ZLE Vi and Emacs keymaps, export reusable bindings, and reload `~/.zshrc`.',
    briefing:
      'Practice toggling ZLE keymaps (`bindkey -v`, `bindkey -e`), inspecting `bindkey -L`, and reloading `~/.zshrc`.',
    initialInput: '',
    initialCursor: 0,
    xpReward: 220,
    unlockAfterMissionId: 'mission-8',
    steps: [
      {
        id: 'm9-s1',
        instruction: 'Switch ZLE to Vi-style keybindings with `bindkey -v`',
        hint: 'Type `bindkey -v` and press Enter',
        expectedCommand: 'bindkey -v',
        validate: (state) =>
          state.lastActionId === 'cmd:bindkey -v' &&
          state.keymapMode.startsWith('vi'),
      },
      {
        id: 'm9-s2',
        instruction: 'Switch back to Emacs-style keybindings with `bindkey -e`',
        hint: 'Type `bindkey -e` and press Enter',
        expectedCommand: 'bindkey -e',
        validate: (state) =>
          state.lastActionId === 'cmd:bindkey -e' &&
          state.keymapMode === 'emacs',
      },
      {
        id: 'm9-s3',
        instruction: 'Display bindings in reusable format with `bindkey -L`',
        hint: 'Type `bindkey -L` and press Enter',
        expectedCommand: 'bindkey -L',
        validate: (state) => state.lastActionId === 'cmd:bindkey -L',
      },
      {
        id: 'm9-s4',
        instruction: 'Open your config with `nano ~/.zshrc` (simulated)',
        hint: 'Type `nano ~/.zshrc` and press Enter',
        expectedCommand: 'nano ~/.zshrc',
        validate: (state) => state.lastActionId === 'cmd:nano ~/.zshrc',
      },
      {
        id: 'm9-s5',
        instruction: 'Reload zsh configuration with `source ~/.zshrc`',
        hint: 'Type `source ~/.zshrc` and press Enter',
        expectedCommand: 'source ~/.zshrc',
        validate: (state) => state.lastActionId === 'cmd:source ~/.zshrc',
      },
    ],
  },
  {
    id: 'mission-10',
    number: 10,
    title: 'Complete Terminal Challenge',
    subtitle: 'Final Mastery Gauntlet',
    category: 'editing',
    difficulty: 'advanced',
    description:
      'Combine navigation, mark selection, word killing, yanking, and screen clearing in one fluid keyboard workflow.',
    briefing:
      'Repair a broken deployment command without using a mouse, then verify your config.',
    initialInput: 'kubectl applly --namespace=staging pod-alpha',
    initialCursor: 44,
    xpReward: 300,
    unlockAfterMissionId: 'mission-9',
    steps: [
      {
        id: 'm10-s1',
        instruction: 'Delete the final word ("alpha") using Ctrl + W',
        hint: 'Press Ctrl + W',
        expectedShortcutIds: ['ctrl-w'],
        validate: (state, lastId) =>
          lastId === 'ctrl-w' && !state.input.includes('alpha'),
      },
      {
        id: 'm10-s2',
        instruction: 'Yank the deleted word back with Ctrl + Y',
        hint: 'Press Ctrl + Y',
        expectedShortcutIds: ['ctrl-y'],
        validate: (state, lastId) =>
          lastId === 'ctrl-y' && state.input.includes('alpha'),
      },
      {
        id: 'm10-s3',
        instruction: 'Set mark (Ctrl + Space) and select previous word (Option + B)',
        hint: 'Press Ctrl + Space, then Option + B',
        expectedShortcutIds: ['ctrl-space', 'opt-b', 'select-word-back'],
        validate: (state) => {
          if (state.mark === null) return false
          return Math.abs(state.mark - state.cursor) >= 4
        },
      },
      {
        id: 'm10-s4',
        instruction: 'Jump to the start of the line with Ctrl + A',
        hint: 'Press Ctrl + A',
        expectedShortcutIds: ['ctrl-a'],
        validate: (state, lastId) => lastId === 'ctrl-a' && state.cursor === 0,
      },
      {
        id: 'm10-s5',
        instruction: 'Clear the screen with Ctrl + L to finish cleanly',
        hint: 'Press Ctrl + L',
        expectedShortcutIds: ['ctrl-l'],
        validate: (state, lastId) =>
          lastId === 'ctrl-l' && state.screenClearedCount > 0,
      },
    ],
  },
]
