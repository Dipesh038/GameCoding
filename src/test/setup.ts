import '@testing-library/jest-dom/vitest'

// Provide a minimal AudioContext mock for jsdom tests
class MockAudioContext {
  state = 'running'
  currentTime = 0
  destination = {}
  createOscillator() {
    return {
      type: 'sine',
      frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
      connect: () => {},
      start: () => {},
      stop: () => {},
    }
  }
  createGain() {
    return {
      gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, linearRampToValueAtTime: () => {} },
      connect: () => {},
    }
  }
  resume() {
    return Promise.resolve()
  }
}

if (typeof window !== 'undefined' && !window.AudioContext) {
  ;(window as unknown as { AudioContext: typeof MockAudioContext }).AudioContext = MockAudioContext
}
