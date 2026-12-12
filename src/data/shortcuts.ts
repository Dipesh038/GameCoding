import {
  KeyMappingProfile,
  KeyMappingProfileId,
  ShortcutDefinition,
} from '../types'

export const SHORTCUTS: ShortcutDefinition[] = [
  // ================= LEVEL 1: BASIC NAVIGATION =================
  {
    id: 'ctrl-a',
    level: 1,
    category: 'navigation',
    name: 'Beginning of Line',
    action: 'Move to beginning of line',
    description:
      'Jumps the ZLE cursor directly to index 0 (the start of the current command line) without altering any text.',
    example: 'You typed a long git command and forgot `sudo` at the front — press Ctrl + A to jump straight to the start.',
    caveat:
      'Active by default in zsh Emacs keymap (`beginning-of-line`) and macOS system-wide text fields.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'a', code: 'KeyA', ctrl: true }],
      display: 'Ctrl + A',
    },
    viEquivalent: '0 or ^ (in Vi command mode)',
    terminalOp: 'move-start',
    xpReward: 25,
  },
  {
    id: 'ctrl-e',
    level: 1,
    category: 'navigation',
    name: 'End of Line',
    action: 'Move to end of line',
    description:
      'Jumps the cursor to the very end of the command line buffer so you can immediately append flags or pipes.',
    example: 'After prepending `sudo` at the beginning, press Ctrl + E to jump back to the end and hit Enter.',
    caveat:
      'Active by default in zsh Emacs keymap (`end-of-line`) and standard macOS Cocoa text views.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'e', code: 'KeyE', ctrl: true }],
      display: 'Ctrl + E',
    },
    viEquivalent: '$ (in Vi command mode)',
    terminalOp: 'move-end',
    xpReward: 25,
  },
  {
    id: 'ctrl-b',
    level: 1,
    category: 'navigation',
    name: 'Backward Character',
    action: 'Move one character backward',
    description:
      'Moves the cursor left by exactly one character (`backward-char`) without leaving home row.',
    example: 'Fix a single-letter typo right behind your cursor without reaching for the Left Arrow key.',
    caveat:
      'Emacs-style ZLE binding. In Vi command mode, `h` performs the equivalent motion.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'b', code: 'KeyB', ctrl: true }],
      display: 'Ctrl + B',
    },
    viEquivalent: 'h (in Vi command mode)',
    terminalOp: 'move-char-back',
    xpReward: 20,
  },
  {
    id: 'ctrl-f',
    level: 1,
    category: 'navigation',
    name: 'Forward Character',
    action: 'Move one character forward',
    description:
      'Moves the cursor right by one character (`forward-char`) inside the current command line.',
    example: 'Step past a closing quote or flag character while keeping hands centered on the keyboard.',
    caveat:
      'Emacs-style ZLE binding. In Vi command mode, `l` moves right by one character.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'f', code: 'KeyF', ctrl: true }],
      display: 'Ctrl + F',
    },
    viEquivalent: 'l (in Vi command mode)',
    terminalOp: 'move-char-forward',
    xpReward: 20,
  },
  {
    id: 'opt-b',
    level: 1,
    category: 'navigation',
    name: 'Backward Word',
    action: 'Move one word backward',
    description:
      'Jumps backward across one word boundary (`backward-word`) using Meta/Escape semantics.',
    example: 'Quickly hop over several arguments in `docker run --rm -it node` to edit `--rm`.',
    caveat:
      'Requires macOS Terminal → Settings → Profiles → Keyboard → "Use Option as Meta key" (or Esc then B). Otherwise macOS types `∫`.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'b', code: 'KeyB', alt: true }],
      display: 'Option + B',
    },
    viEquivalent: 'b (in Vi command mode)',
    terminalOp: 'move-word-back',
    xpReward: 30,
  },
  {
    id: 'opt-f',
    level: 1,
    category: 'navigation',
    name: 'Forward Word',
    action: 'Move one word forward',
    description:
      'Jumps forward to the end/next word boundary (`forward-word`) in the command line.',
    example: 'Skip rapidly across flags and file paths without holding down arrow keys.',
    caveat:
      'Requires "Use Option as Meta key" enabled in macOS Terminal (or press Esc followed by F).',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'f', code: 'KeyF', alt: true }],
      display: 'Option + F',
    },
    viEquivalent: 'w or e (in Vi command mode)',
    terminalOp: 'move-word-forward',
    xpReward: 30,
  },

  // ================= LEVEL 2: TEXT SELECTION =================
  {
    id: 'ctrl-space',
    level: 2,
    category: 'selection',
    name: 'Set Selection Mark',
    action: 'Set selection mark',
    description:
      'Sets the ZLE selection mark (`set-mark-command`) at the current cursor position. Subsequent cursor movement defines the active region.',
    example: 'Press Ctrl + Space at the end of a word, then move backward to highlight the region for copying or killing.',
    caveat:
      'IMPORTANT: On macOS, Ctrl + Space may be bound to Input Source switching in System Settings → Keyboard Shortcuts. Disable or remap Spotlight/Input Source if macOS intercepts it. Also note: ZLE mark selection applies to the current editable command line, not scrollback history.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'Space', code: 'Space', ctrl: true }],
      display: 'Ctrl + Space',
    },
    viEquivalent: 'v (Visual mode in zsh Vi keymap)',
    terminalOp: 'set-mark',
    xpReward: 35,
  },
  {
    id: 'select-word-back',
    level: 2,
    category: 'selection',
    name: 'Select Previous Word',
    action: 'Extend selection backward by a word',
    description:
      'Two-step ZLE sequence: set the mark with Ctrl + Space, then jump one word backward with Option + B to select the word.',
    example: 'Cursor is at the end of `testing terminal` — Ctrl + Space then Option + B selects `terminal`.',
    caveat:
      'This is a stateful mark+motion sequence in zsh Emacs mode, unlike GUI Shift+Option+Left which depends on Terminal profile mappings.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [
        { key: 'Space', code: 'Space', ctrl: true },
        { key: 'b', code: 'KeyB', alt: true },
      ],
      display: 'Ctrl + Space → Option + B',
    },
    terminalOp: 'select-word-back',
    xpReward: 45,
  },
  {
    id: 'select-word-forward',
    level: 2,
    category: 'selection',
    name: 'Select Next Word',
    action: 'Extend selection forward by a word',
    description:
      'Sets the mark with Ctrl + Space, then moves one word forward with Option + F to highlight the word ahead of the cursor.',
    example: 'Position cursor before `hello world`, press Ctrl + Space, then Option + F to select `hello`.',
    caveat:
      'Uses zsh ZLE `set-mark-command` followed by `forward-word` (with Option as Meta).',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [
        { key: 'Space', code: 'Space', ctrl: true },
        { key: 'f', code: 'KeyF', alt: true },
      ],
      display: 'Ctrl + Space → Option + F',
    },
    terminalOp: 'select-word-forward',
    xpReward: 45,
  },
  {
    id: 'select-to-start',
    level: 2,
    category: 'selection',
    name: 'Select to Beginning',
    action: 'Extend selection to beginning of line',
    description:
      'Sets the mark at the current cursor position with Ctrl + Space and jumps to index 0 with Ctrl + A, selecting everything to the left.',
    example: 'Select the entire prefix of a pipeline before killing or replacing it.',
    caveat:
      'ZLE region extends between the saved mark and the current cursor position.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [
        { key: 'Space', code: 'Space', ctrl: true },
        { key: 'a', code: 'KeyA', ctrl: true },
      ],
      display: 'Ctrl + Space → Ctrl + A',
    },
    terminalOp: 'select-to-start',
    xpReward: 45,
  },
  {
    id: 'select-to-end',
    level: 2,
    category: 'selection',
    name: 'Select to End',
    action: 'Extend selection to end of line',
    description:
      'Sets the mark with Ctrl + Space and jumps to the end of the line with Ctrl + E, selecting the remainder of the command.',
    example: 'Highlight all trailing arguments from the cursor to the end of the prompt.',
    caveat:
      'Pressing Ctrl + W or Ctrl + K afterward acts on the region or line according to your zsh widget.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [
        { key: 'Space', code: 'Space', ctrl: true },
        { key: 'e', code: 'KeyE', ctrl: true },
      ],
      display: 'Ctrl + Space → Ctrl + E',
    },
    terminalOp: 'select-to-end',
    xpReward: 45,
  },

  // ================= LEVEL 3: TEXT DELETION =================
  {
    id: 'ctrl-h',
    level: 3,
    category: 'deletion',
    name: 'Backspace Character',
    action: 'Delete character before cursor',
    description:
      'Deletes one character immediately to the left of the cursor (`backward-delete-char`), identical to Backspace.',
    example: 'Remove a typo without lifting your pinky off the home area.',
    caveat:
      'ASCII control code 0x08 (BS). Works in both Emacs and Vi insert modes.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'h', code: 'KeyH', ctrl: true }],
      display: 'Ctrl + H',
    },
    terminalOp: 'delete-char-back',
    xpReward: 25,
  },
  {
    id: 'ctrl-w',
    level: 3,
    category: 'deletion',
    name: 'Kill Previous Word',
    action: 'Delete previous word',
    description:
      'Deletes the word immediately before the cursor (`backward-kill-word`) and stores it in the ZLE kill ring so Ctrl + Y can restore it.',
    example: 'You typed `git checkout feature-old` and want `feature-old` gone immediately.',
    caveat:
      'Default tty `werase` stops at whitespace; zsh Emacs mode stops at word punctuation too depending on `$WORDCHARS`.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'w', code: 'KeyW', ctrl: true }],
      display: 'Ctrl + W',
    },
    terminalOp: 'kill-word-back',
    xpReward: 30,
  },
  {
    id: 'opt-d',
    level: 3,
    category: 'deletion',
    name: 'Kill Next Word',
    action: 'Delete next word',
    description:
      'Deletes from the cursor forward to the end of the next word (`kill-word`) and saves the deleted text to the kill ring.',
    example: 'Position cursor before an unwanted flag `--dry-run` and press Option + D.',
    caveat:
      'Requires "Use Option as Meta key" in macOS Terminal (or press Esc then D).',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'd', code: 'KeyD', alt: true }],
      display: 'Option + D',
    },
    viEquivalent: 'dw (in Vi command mode)',
    terminalOp: 'kill-word-forward',
    xpReward: 35,
  },
  {
    id: 'ctrl-u',
    level: 3,
    category: 'deletion',
    name: 'Kill to Beginning',
    action: 'Delete everything before cursor',
    description:
      'In bash/readline it kills backward to the start of the line (`backward-kill-line`). Note: in default zsh Emacs mode, Ctrl + U runs `kill-whole-line` unless rebound.',
    example: 'Clear out the prefix before your cursor (or reset the current line) and yank later with Ctrl + Y.',
    caveat:
      'Important zsh quirk: out-of-the-box zsh binds `^U` to `kill-whole-line`, whereas bash/macOS readline binds `^U` to `backward-kill-line`. You can customize `bindkey "^U" backward-kill-line` in `~/.zshrc`.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'u', code: 'KeyU', ctrl: true }],
      display: 'Ctrl + U',
    },
    terminalOp: 'kill-to-start',
    xpReward: 35,
  },
  {
    id: 'ctrl-k',
    level: 3,
    category: 'deletion',
    name: 'Kill to End',
    action: 'Delete everything after cursor',
    description:
      'Deletes everything from the cursor to the end of the line (`kill-line`) and places it in the kill ring.',
    example: 'Keep the command name at the start and wipe all trailing arguments cleanly.',
    caveat:
      'Consistent across zsh Emacs mode, bash, and macOS Cocoa text fields.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'k', code: 'KeyK', ctrl: true }],
      display: 'Ctrl + K',
    },
    viEquivalent: 'D or C (in Vi command mode)',
    terminalOp: 'kill-to-end',
    xpReward: 30,
  },
  {
    id: 'ctrl-d-delete',
    level: 3,
    category: 'deletion',
    name: 'Delete Under Cursor',
    action: 'Delete character under cursor',
    description:
      'Deletes the single character directly under the cursor (`delete-char`) when the command line is non-empty.',
    example: 'Remove an extra character directly at the cursor position (like forward Delete).',
    caveat:
      'Context-dependent: if the command line is completely empty, Ctrl + D sends EOF to exit the shell instead!',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'd', code: 'KeyD', ctrl: true }],
      display: 'Ctrl + D',
    },
    viEquivalent: 'x (in Vi command mode)',
    terminalOp: 'delete-char-under',
    xpReward: 35,
  },

  // ================= LEVEL 4: COMMAND EDITING =================
  {
    id: 'ctrl-t',
    level: 4,
    category: 'editing',
    name: 'Transpose Characters',
    action: 'Swap the last two characters',
    description:
      'Swaps the character before the cursor with the character under the cursor (or the last two characters at end of line) via `transpose-chars`.',
    example: 'Accidentally typed `gti` instead of `git`? With cursor after `ti`, press Ctrl + T to turn `gti` into `git`.',
    caveat:
      'Also works in native macOS text inputs!',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 't', code: 'KeyT', ctrl: true }],
      display: 'Ctrl + T',
    },
    viEquivalent: 'xp (in Vi command mode)',
    terminalOp: 'transpose-chars',
    xpReward: 40,
  },
  {
    id: 'ctrl-y',
    level: 4,
    category: 'editing',
    name: 'Yank Killed Text',
    action: 'Restore previously deleted text (yank)',
    description:
      'Pastes (yanks) the most recently killed text from the ZLE kill ring (`yank`) back at the cursor position.',
    example: 'Cut a command fragment with Ctrl + W or Ctrl + K, move to a new position, and press Ctrl + Y to paste it.',
    caveat:
      'Only restores text deleted by ZLE kill commands (`Ctrl+W`, `Ctrl+K`, `Ctrl+U`, `Option+D`), not macOS Command+C clipboard.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'y', code: 'KeyY', ctrl: true }],
      display: 'Ctrl + Y',
    },
    viEquivalent: 'p or P (in Vi command mode)',
    terminalOp: 'yank',
    xpReward: 40,
  },
  {
    id: 'ctrl-l',
    level: 4,
    category: 'editing',
    name: 'Clear Screen',
    action: 'Clear terminal screen',
    description:
      'Clears the visible terminal viewport (`clear-screen`) while preserving your current unsent command line.',
    example: 'Tidy up a cluttered terminal without losing the command you are halfway through typing.',
    caveat:
      'Unlike typing `clear`, Ctrl + L works mid-command without executing anything. Note: in macOS Terminal, `Cmd + K` clears scrollback completely.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'l', code: 'KeyL', ctrl: true }],
      display: 'Ctrl + L',
    },
    terminalOp: 'clear-screen',
    xpReward: 25,
  },
  {
    id: 'ctrl-r',
    level: 4,
    category: 'editing',
    name: 'Reverse History Search',
    action: 'Search command history',
    description:
      'Activates incremental reverse search (`history-incremental-search-backward`). Type a substring to find matching past commands.',
    example: 'Press Ctrl + R and type `docker` to instantly recall your last long `docker compose` invocation.',
    caveat:
      'Press Ctrl + R repeatedly to cycle older matches; press Enter to run or Ctrl + G / Esc to cancel.',
    kind: 'zle-shortcut',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'r', code: 'KeyR', ctrl: true }],
      display: 'Ctrl + R',
    },
    viEquivalent: '/ (in Vi command mode)',
    terminalOp: 'history-search',
    xpReward: 45,
  },
  {
    id: 'ctrl-p',
    level: 4,
    category: 'editing',
    name: 'Previous Command',
    action: 'Previous command in history',
    description:
      'Navigates backward to the previous entry in your shell history (`up-line-or-history`), same as Up Arrow without leaving home row.',
    example: 'Recall the command you just ran without moving your hand to the arrow cluster.',
    caveat:
      'In Vi command mode, `k` moves to the previous history entry.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'p', code: 'KeyP', ctrl: true }],
      display: 'Ctrl + P',
    },
    viEquivalent: 'k (in Vi command mode)',
    terminalOp: 'history-prev',
    xpReward: 25,
  },
  {
    id: 'ctrl-n',
    level: 4,
    category: 'editing',
    name: 'Next Command',
    action: 'Next command in history',
    description:
      'Navigates forward toward more recent commands in history (`down-line-or-history`), same as Down Arrow.',
    example: 'Went one command too far back with Ctrl + P? Press Ctrl + N to step forward.',
    caveat:
      'In Vi command mode, `j` steps forward in history.',
    kind: 'zle-shortcut',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'n', code: 'KeyN', ctrl: true }],
      display: 'Ctrl + N',
    },
    viEquivalent: 'j (in Vi command mode)',
    terminalOp: 'history-next',
    xpReward: 25,
  },

  // ================= LEVEL 5: PROCESS CONTROL =================
  {
    id: 'ctrl-c',
    level: 5,
    category: 'process',
    name: 'Interrupt Process (SIGINT)',
    action: 'Interrupt current process',
    description:
      'Instructs the terminal driver (`tty`) to send `SIGINT` to the foreground process group, cancelling a running command or clearing an unsubmitted prompt.',
    example: 'Stop a runaway `ping` or `npm run dev` server immediately.',
    caveat:
      'Handled by the kernel tty line discipline (`stty intr ^C`), not zsh itself. Note that some full-screen TUI apps (like `vim`) trap SIGINT.',
    kind: 'terminal-control',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'c', code: 'KeyC', ctrl: true }],
      display: 'Ctrl + C',
    },
    terminalOp: 'sigint',
    xpReward: 30,
  },
  {
    id: 'ctrl-z',
    level: 5,
    category: 'process',
    name: 'Suspend Process (SIGTSTP)',
    action: 'Suspend current process',
    description:
      'Sends `SIGTSTP` via the tty driver to pause the foreground job and return to the shell prompt. Resume later with `fg` or `bg`.',
    example: 'Suspend `nano` or a build script to run a quick `git status`, then type `fg` to jump right back.',
    caveat:
      'Controlled by tty `susp` (`^Z`). A suspended job remains in memory until resumed (`fg`/`bg`) or terminated.',
    kind: 'terminal-control',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'z', code: 'KeyZ', ctrl: true }],
      display: 'Ctrl + Z',
    },
    terminalOp: 'sigtstp',
    xpReward: 35,
  },
  {
    id: 'ctrl-d-eof',
    level: 5,
    category: 'process',
    name: 'Send EOF / Exit Shell',
    action: 'Send EOF or exit an interactive shell',
    description:
      'On an empty prompt line, sends End-Of-File (`EOF`) to standard input, cleanly closing an interactive shell, `python3` REPL, or `cat` input stream.',
    example: 'Exit an SSH session, Python REPL, or terminal tab faster than typing `exit`.',
    caveat:
      'Context-dependent! On a non-empty line, Ctrl + D deletes the character under the cursor instead. If `setopt IGNORE_EOF` is set in zsh, Ctrl + D warns instead of exiting.',
    kind: 'terminal-control',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'd', code: 'KeyD', ctrl: true }],
      display: 'Ctrl + D',
    },
    terminalOp: 'send-eof',
    xpReward: 35,
  },
  {
    id: 'ctrl-s',
    level: 5,
    category: 'process',
    name: 'Pause Output (XOFF)',
    action: 'Pause terminal output',
    description:
      'Sends software flow control `XOFF` (`DC3`) to freeze scrolling terminal output while the underlying process keeps running or waits.',
    example: 'Freeze rapid log output in a serial console or legacy tty session so you can read a stack trace.',
    caveat:
      'By default `setopt FLOW_CONTROL` is enabled in zsh/tty (`stty ixon`). Pressing Ctrl + S can make your terminal appear "frozen" until you press Ctrl + Q!',
    kind: 'terminal-control',
    difficulty: 'advanced',
    defaultCombo: {
      steps: [{ key: 's', code: 'KeyS', ctrl: true }],
      display: 'Ctrl + S',
    },
    terminalOp: 'flow-pause',
    xpReward: 40,
  },
  {
    id: 'ctrl-q',
    level: 5,
    category: 'process',
    name: 'Resume Output (XON)',
    action: 'Resume output paused by Ctrl + S',
    description:
      'Sends software flow control `XON` (`DC1`) to unfreeze terminal output that was paused by Ctrl + S.',
    example: 'Accidentally hit Ctrl + S and your terminal stopped responding? Press Ctrl + Q to unfreeze it!',
    caveat:
      'Pairs with Ctrl + S (`stty start ^Q stop ^S`). Many users disable flow control (`unsetopt flowcontrol`) so Ctrl + S can be bound to forward history search.',
    kind: 'terminal-control',
    difficulty: 'advanced',
    defaultCombo: {
      steps: [{ key: 'q', code: 'KeyQ', ctrl: true }],
      display: 'Ctrl + Q',
    },
    terminalOp: 'flow-resume',
    xpReward: 40,
  },

  // ================= LEVEL 6: ZSH AND BINDKEY =================
  {
    id: 'cmd-bindkey',
    level: 6,
    category: 'zsh',
    name: 'Inspect All Keybindings',
    action: 'Display keyboard bindings (bindkey)',
    description:
      'Lists every active key sequence and its bound ZLE widget in the current zsh keymap.',
    example: 'Type `bindkey` and press Enter to see how keys like `^A`, `^E`, and `^R` are mapped in ZLE.',
    caveat:
      'Remember: `bindkey` configures ZLE (Zsh Line Editor) on the active prompt, NOT macOS Terminal scrollback mouse/text selection.',
    kind: 'shell-command',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'bindkey + Enter',
    },
    zshCommandText: 'bindkey',
    terminalOp: 'run-command',
    xpReward: 40,
  },
  {
    id: 'cmd-bindkey-e',
    level: 6,
    category: 'zsh',
    name: 'Enable Emacs Keymap',
    action: 'Enable Emacs-style keybindings (bindkey -e)',
    description:
      'Switches ZLE to the `emacs` main keymap (`Ctrl+A`, `Ctrl+E`, `Option+B`, `Option+F`, `Ctrl+R`, etc.).',
    example: 'Run `bindkey -e` to ensure standard terminal navigation shortcuts work even if `$EDITOR` is set to `vi`.',
    caveat:
      'zsh automatically selects Vi mode if `$VISUAL` or `$EDITOR` contains `vi` unless `bindkey -e` is explicitly set in `~/.zshrc`.',
    kind: 'shell-command',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'bindkey -e + Enter',
    },
    zshCommandText: 'bindkey -e',
    terminalOp: 'run-command',
    xpReward: 45,
  },
  {
    id: 'cmd-bindkey-v',
    level: 6,
    category: 'zsh',
    name: 'Enable Vi Keymap',
    action: 'Enable Vi-style keybindings (bindkey -v)',
    description:
      'Switches ZLE to Vi modal editing (`viins` insert mode + `vicmd` normal mode accessed via Escape).',
    example: 'Run `bindkey -v` to navigate your command line with `Esc`, `h`, `j`, `k`, `l`, `w`, `b`, `dw`.',
    caveat:
      'In Vi mode, Emacs bindings like `Ctrl+A` or `Ctrl+R` are disabled by default unless you rebind them manually.',
    kind: 'shell-command',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'bindkey -v + Enter',
    },
    zshCommandText: 'bindkey -v',
    terminalOp: 'run-command',
    xpReward: 45,
  },
  {
    id: 'cmd-bindkey-L',
    level: 6,
    category: 'zsh',
    name: 'Export Bindings Format',
    action: 'Display bindings in reusable format (bindkey -L)',
    description:
      'Prints current keybindings as valid `bindkey` commands that you can copy directly into your `~/.zshrc` file.',
    example: 'Run `bindkey -L` to inspect exact escaped syntax like `bindkey "^R" history-incremental-search-backward`.',
    caveat:
      'Ideal for debugging keymap differences across machines.',
    kind: 'shell-command',
    difficulty: 'advanced',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'bindkey -L + Enter',
    },
    zshCommandText: 'bindkey -L',
    terminalOp: 'run-command',
    xpReward: 45,
  },
  {
    id: 'cmd-bindkey-ctrl-r',
    level: 6,
    category: 'zsh',
    name: 'Inspect Ctrl+R Binding',
    action: "Inspect the Ctrl + R binding (bindkey '^R')",
    description:
      'Queries ZLE for the exact widget currently bound to `Ctrl + R`.',
    example: "Run `bindkey '^R'` to verify whether `^R` maps to `history-incremental-search-backward` or a custom fuzzy finder like fzf.",
    caveat:
      'Caret notation `^R` represents Ctrl+R in zsh bindkey commands.',
    kind: 'shell-command',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: "bindkey '^R' + Enter",
    },
    zshCommandText: "bindkey '^R'",
    terminalOp: 'run-command',
    xpReward: 45,
  },
  {
    id: 'cmd-echo-shell',
    level: 6,
    category: 'zsh',
    name: 'Check Current Shell',
    action: 'Display the current shell (echo $SHELL)',
    description:
      'Prints your login shell path (on modern macOS, `/bin/zsh`).',
    example: 'Confirm you are running zsh before editing `~/.zshrc` or debugging ZLE bindings.',
    caveat:
      'Note: `$SHELL` reflects your default login shell; `echo $0` or `ps -p $$` shows the active shell process if you launched another shell.',
    kind: 'shell-command',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'echo $SHELL + Enter',
    },
    zshCommandText: 'echo $SHELL',
    terminalOp: 'run-command',
    xpReward: 30,
  },
  {
    id: 'cmd-history',
    level: 6,
    category: 'zsh',
    name: 'Show Command History',
    action: 'Display command history (history)',
    description:
      'Lists previously executed commands stored in zsh history (`fc -l`).',
    example: 'Run `history` to review recent commands or pipe to `grep`.',
    caveat:
      'In zsh, `history` defaults to the last 16 entries unless given a starting index like `history 1`.',
    kind: 'shell-command',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'history + Enter',
    },
    zshCommandText: 'history',
    terminalOp: 'run-command',
    xpReward: 30,
  },
  {
    id: 'cmd-fc-l',
    level: 6,
    category: 'zsh',
    name: 'List Recent Commands',
    action: 'List recent commands (fc -l)',
    description:
      'Built-in `fc -l` (fix command list) outputs numbered recent commands from the history list.',
    example: 'Use `fc -l` to see numbered history entries before re-running or editing one.',
    caveat:
      'In zsh, `history` is actually an alias/equivalent to `fc -l`.',
    kind: 'shell-command',
    difficulty: 'intermediate',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'fc -l + Enter',
    },
    zshCommandText: 'fc -l',
    terminalOp: 'run-command',
    xpReward: 35,
  },
  {
    id: 'cmd-source-zshrc',
    level: 6,
    category: 'zsh',
    name: 'Reload Zsh Config',
    action: 'Reload zsh configuration (source ~/.zshrc)',
    description:
      'Re-reads and executes `~/.zshrc` in the current shell session so new aliases, prompt settings, and `bindkey` rules take effect immediately.',
    example: 'After adding `bindkey -e` to `~/.zshrc`, run `source ~/.zshrc` without restarting Terminal.',
    caveat:
      'Applies changes to the current shell only; other open tabs need to source it too.',
    kind: 'shell-command',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'source ~/.zshrc + Enter',
    },
    zshCommandText: 'source ~/.zshrc',
    terminalOp: 'run-command',
    xpReward: 35,
  },
  {
    id: 'cmd-nano-zshrc',
    level: 6,
    category: 'zsh',
    name: 'Edit Zsh Config',
    action: 'Open the zsh configuration file (nano ~/.zshrc)',
    description:
      'Opens `~/.zshrc` inside the beginner-friendly `nano` terminal editor so you can persist custom `bindkey` shortcuts.',
    example: 'Run `nano ~/.zshrc` to add custom keybindings, aliases, or `$PATH` exports.',
    caveat:
      'In `nano`, press `Ctrl + O` then Enter to save and `Ctrl + X` to exit.',
    kind: 'shell-command',
    difficulty: 'beginner',
    defaultCombo: {
      steps: [{ key: 'Enter', code: 'Enter' }],
      display: 'nano ~/.zshrc + Enter',
    },
    zshCommandText: 'nano ~/.zshrc',
    terminalOp: 'run-command',
    xpReward: 35,
  },
]

export const SHORTCUT_MAP: Record<string, ShortcutDefinition> = Object.fromEntries(
  SHORTCUTS.map((s) => [s.id, s]),
)

export const CATEGORY_META: Record<
  ShortcutDefinition['category'],
  { label: string; level: number; color: string; description: string }
> = {
  navigation: {
    label: 'Level 1 · Basic Navigation',
    level: 1,
    color: 'cyan',
    description: 'Move by character, word, or line boundary without touching the mouse.',
  },
  selection: {
    label: 'Level 2 · Text Selection',
    level: 2,
    color: 'purple',
    description: 'Set a ZLE selection mark with Ctrl + Space and extend regions via motion.',
  },
  deletion: {
    label: 'Level 3 · Text Deletion',
    level: 3,
    color: 'rose',
    description: 'Surgically kill characters, words, and line segments into the kill ring.',
  },
  editing: {
    label: 'Level 4 · Command Editing',
    level: 4,
    color: 'emerald',
    description: 'Transpose typos, yank killed text, clear screen, and search history.',
  },
  process: {
    label: 'Level 5 · Process Control',
    level: 5,
    color: 'amber',
    description: 'Master tty signals (SIGINT, SIGTSTP, EOF) and XON/XOFF flow control.',
  },
  zsh: {
    label: 'Level 6 · Zsh & Bindkey',
    level: 6,
    color: 'sky',
    description: 'Configure ZLE keymaps, Emacs vs Vi modes, history, and ~/.zshrc.',
  },
}

const buildDefaultMappings = () =>
  Object.fromEntries(SHORTCUTS.map((s) => [s.id, s.defaultCombo]))

export const DEFAULT_PROFILES: Record<KeyMappingProfileId, KeyMappingProfile> = {
  'macos-zsh': {
    id: 'macos-zsh',
    name: 'macOS Terminal + zsh',
    description:
      'Apple Terminal configured with "Use Option as Meta key" running zsh Emacs keymap.',
    mappings: buildDefaultMappings(),
  },
  'zsh-emacs': {
    id: 'zsh-emacs',
    name: 'zsh Emacs Keymap (bindkey -e)',
    description:
      'Pure ZLE Emacs bindings; identical to standard readline/Emacs defaults across terminals.',
    mappings: buildDefaultMappings(),
  },
  'zsh-vi': {
    id: 'zsh-vi',
    name: 'zsh Vi Keymap (bindkey -v)',
    description:
      'Vi-inspired alternatives for core navigation/editing while preserving tty process signals.',
    mappings: {
      ...buildDefaultMappings(),
      'ctrl-a': { steps: [{ key: '0', code: 'Digit0' }], display: '0 (Vi Cmd)' },
      'ctrl-e': { steps: [{ key: '$', code: 'Digit4', shift: true }], display: '$ (Vi Cmd)' },
      'ctrl-b': { steps: [{ key: 'h', code: 'KeyH' }], display: 'h (Vi Cmd)' },
      'ctrl-f': { steps: [{ key: 'l', code: 'KeyL' }], display: 'l (Vi Cmd)' },
      'opt-b': { steps: [{ key: 'b', code: 'KeyB' }], display: 'b (Vi Cmd)' },
      'opt-f': { steps: [{ key: 'w', code: 'KeyW' }], display: 'w (Vi Cmd)' },
      'ctrl-y': { steps: [{ key: 'p', code: 'KeyP' }], display: 'p (Vi Cmd)' },
    },
  },
  custom: {
    id: 'custom',
    name: 'Custom Profile',
    description: 'Your personalized shortcut mappings saved locally.',
    mappings: buildDefaultMappings(),
  },
}

export const ZSH_CONCEPTS = [
  {
    title: 'Keyboard Shortcuts vs Shell Commands',
    summary:
      'Shortcuts like Ctrl + A or Option + B are key chords interpreted immediately while editing a prompt; shell commands like `bindkey -e` or `history` are typed text executed when you press Enter.',
  },
  {
    title: 'ZLE (Zsh Line Editor)',
    summary:
      'ZLE is zsh’s built-in interactive line editor (zsh’s equivalent of bash’s Readline). Every editing shortcut invokes a named ZLE widget such as `beginning-of-line` or `backward-kill-word`.',
  },
  {
    title: 'Keymaps & bindkey',
    summary:
      'A keymap maps key sequences to ZLE widgets. `bindkey` inspects or modifies those mappings for zsh’s active prompt. It does NOT change macOS Terminal’s mouse/text selection of previously printed output.',
  },
  {
    title: 'Emacs Mode vs Vi Mode',
    summary:
      'Emacs mode (`bindkey -e`) is modeless and uses Ctrl/Option chords (`Ctrl+A`, `Option+B`). Vi mode (`bindkey -v`) is modal: Insert mode for typing, Command mode (`Esc`) for motions (`h`, `l`, `b`, `w`, `0`, `$`).',
  },
  {
    title: 'macOS Option as Meta Key',
    summary:
      'In macOS Terminal → Settings → Profiles → Keyboard, enable "Use Option as Meta key" so Option + B / F / D send `ESC+b`, `ESC+f`, `ESC+d` to zsh instead of macOS special characters (`∫`, `ƒ`, `∂`).',
  },
]
