import { describe, it, expect } from 'vitest'
import {
  calculateTypingMetrics,
  generateTypingWords,
} from '../typingEngine'

describe('Speed Typing Engine', () => {
  it('generates non-empty word lists for words, zsh, and quotes packs', () => {
    expect(generateTypingWords('words', 25)).toHaveLength(25)
    expect(generateTypingWords('zsh', 25)).toHaveLength(25)
    expect(generateTypingWords('quotes').length).toBeGreaterThan(5)
  })

  it('computes net WPM, raw WPM, and accuracy accurately', () => {
    const target = ['hello', 'world', 'zsh']
    const typed = ['hello', 'worxd', 'zsh']
    // 10 correct chars + 2 spaces = 12 correct chars (plus 'w','o','r','d' = 4 -> 10+4+2=16 total? let's verify exact count:
    // word 0: 'hello' (5) + space (1) = 6
    // word 1: 'w','o','r','d' (4 correct, 1 incorrect 'x')
    // word 2: 'zsh' (3 correct)
    // total correct = 13 chars, elapsed = 30000ms (0.5 min) -> (13/5)/0.5 = 5.2 -> 5 WPM
    const metrics = calculateTypingMetrics(target, typed, 2, 30000, 15, 14)
    expect(metrics.correctChars).toBe(13)
    expect(metrics.incorrectChars).toBe(1)
    expect(metrics.wpm).toBe(5)
    expect(metrics.rawWpm).toBe(6)
    expect(metrics.accuracy).toBe(93)
  })
})
