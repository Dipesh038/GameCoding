export type TypingPackId = 'words' | 'zsh' | 'quotes'
export type TypingModeType = 'time' | 'words'

export interface TypingMetrics {
  wpm: number
  rawWpm: number
  accuracy: number
  correctChars: number
  incorrectChars: number
  extraChars: number
  totalTypedChars: number
  elapsedSeconds: number
}

const COMMON_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'into',
  'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then',
  'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after',
  'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new',
  'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'code', 'fast',
  'type', 'open', 'line', 'word', 'move', 'jump', 'text', 'edit', 'play', 'focus',
  'build', 'clean', 'shell', 'write', 'learn', 'speed', 'track', 'clear', 'start', 'next',
]

const ZSH_WORDS = [
  'zsh', 'bindkey', 'echo', '$SHELL', 'history', 'source', '~/.zshrc', 'nano',
  'git', 'commit', 'status', 'checkout', 'branch', 'rebase', 'merge', 'push',
  'docker', 'compose', 'build', 'exec', 'kubectl', 'pods', 'grep', 'find',
  'chmod', 'chown', 'curl', 'ls', '-la', 'cd', 'pwd', 'cat', 'tail', '-f',
  'export', 'PATH', 'alias', 'which', 'whoami', 'tmux', 'nvim', 'emacs',
  'vim', 'kill', 'ps', 'aux', 'fg', 'bg', 'jobs', 'ctrl', 'option', 'meta',
  'space', 'return', 'npm', 'run', 'dev', 'test', 'vite', '--watch', '--rm',
]

const TERMINAL_QUOTES = [
  'bindkey -e enables emacs mode in zsh so ctrl+a jumps to start and ctrl+e jumps to end',
  'press ctrl+space to set a selection mark then press option+b to select the previous word',
  'use ctrl+w to kill the previous word and ctrl+y to yank it back at the cursor position',
  'ctrl+r starts reverse incremental history search so you never retype long commands',
  'run source ~/.zshrc after editing your zsh configuration to apply new keybindings right away',
  'enable use option as meta key in macos terminal profiles so option+b and option+f jump words',
]

export function generateTypingWords(
  pack: TypingPackId,
  count = 45,
): string[] {
  if (pack === 'quotes') {
    const quote =
      TERMINAL_QUOTES[Math.floor(Math.random() * TERMINAL_QUOTES.length)]
    return quote.split(' ')
  }
  const source = pack === 'zsh' ? ZSH_WORDS : COMMON_WORDS
  const result: string[] = []
  let prev = ''
  for (let i = 0; i < count; i++) {
    let pick = source[Math.floor(Math.random() * source.length)]
    if (pick === prev && source.length > 1) {
      pick = source[(source.indexOf(pick) + 1) % source.length]
    }
    result.push(pick)
    prev = pick
  }
  return result
}

export function calculateTypingMetrics(
  targetWords: string[],
  typedWords: string[],
  currentWordIdx: number,
  elapsedMs: number,
  totalKeystrokes: number,
  correctKeystrokes: number,
): TypingMetrics {
  let correctChars = 0
  let incorrectChars = 0
  let extraChars = 0

  const limit = Math.min(currentWordIdx + 1, targetWords.length)
  for (let w = 0; w < limit; w++) {
    const target = targetWords[w] ?? ''
    const typed = typedWords[w] ?? ''
    const isCompletedWord = w < currentWordIdx

    const minLen = Math.min(target.length, typed.length)
    for (let c = 0; c < minLen; c++) {
      if (typed[c] === target[c]) {
        correctChars++
      } else {
        incorrectChars++
      }
    }
    if (typed.length > target.length) {
      extraChars += typed.length - target.length
    }
    if (isCompletedWord && typed.length < target.length) {
      incorrectChars += target.length - typed.length
    }
    // Count space between completed words if the word was typed accurately
    if (isCompletedWord && typed === target) {
      correctChars++
    }
  }

  const elapsedMinutes = Math.max(elapsedMs, 500) / 60000
  const totalTypedChars = correctChars + incorrectChars + extraChars

  const wpm = Math.max(0, Math.round(correctChars / 5 / elapsedMinutes))
  const rawWpm = Math.max(0, Math.round(totalTypedChars / 5 / elapsedMinutes))
  const accuracy =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)))

  return {
    wpm,
    rawWpm,
    accuracy,
    correctChars,
    incorrectChars,
    extraChars,
    totalTypedChars,
    elapsedSeconds: Math.round(elapsedMs / 1000),
  }
}
