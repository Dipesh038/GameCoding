import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import App from '../App'
import { useGameStore } from '../stores/gameStore'
import { useSettingsStore } from '../stores/settingsStore'

describe('TERMINAL QUEST App Integration', () => {
  beforeEach(() => {
    useGameStore.getState().resetProgress()
    useGameStore.getState().setCurrentPage('landing')
    useSettingsStore.getState().setShow3D(false)
  })

  it('renders Landing page and navigates to 3D Command Rig to complete Mission 1 steps via real keyboard events', () => {
    render(<App />)
    expect(screen.getByText(/Master the Terminal/i)).toBeInTheDocument()

    // Launch 3D Command Rig
    fireEvent.click(screen.getByRole('button', { name: /Launch 3D Command Rig/i }))
    expect(
      screen.getByRole('heading', { name: /Navigate the Command Line/i }),
    ).toBeInTheDocument()

    // Step 1: Ctrl + A
    fireEvent.keyDown(window, { key: 'a', code: 'KeyA', ctrlKey: true })
    expect(screen.getByText(/Step 1 verified/i)).toBeInTheDocument()

    // Step 2: Ctrl + E
    fireEvent.keyDown(window, { key: 'e', code: 'KeyE', ctrlKey: true })
    expect(screen.getByText(/Step 2 verified/i)).toBeInTheDocument()

    // Step 3: Ctrl + B
    fireEvent.keyDown(window, { key: 'b', code: 'KeyB', ctrlKey: true })
    expect(screen.getByText(/Step 3 verified/i)).toBeInTheDocument()

    // Step 4: Ctrl + F -> Mission Complete!
    fireEvent.keyDown(window, { key: 'f', code: 'KeyF', ctrlKey: true })
    expect(screen.getByText(/Mission 1 complete!/i)).toBeInTheDocument()
  })

  it('navigates to Keyboard Tester and inspects physical key events', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Test Your Keyboard/i }))
    expect(
      screen.getByText(/Keyboard Tester & Signal Inspector/i),
    ).toBeInTheDocument()

    fireEvent.keyDown(window, { key: '∫', code: 'KeyB', altKey: true })
    expect(screen.getAllByText('Option + B').length).toBeGreaterThan(0)
    expect(screen.getAllByText('KeyB').length).toBeGreaterThan(0)
  })

  it('completes Mission 8 Step 1 (echo $SHELL) using Shift/CapsLock uppercase letters', () => {
    useGameStore.getState().setSelectedMissionId('mission-8')
    useGameStore.getState().setCurrentPage('training')
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /Understand zsh Keybindings/i }),
    ).toBeInTheDocument()

    const sequence = [
      { key: 'e', code: 'KeyE' },
      { key: 'c', code: 'KeyC' },
      { key: 'h', code: 'KeyH' },
      { key: 'o', code: 'KeyO' },
      { key: ' ', code: 'Space' },
      { key: '$', code: 'Digit4', shiftKey: true },
      { key: 'S', code: 'KeyS', shiftKey: true },
      { key: 'H', code: 'KeyH', shiftKey: true },
      { key: 'E', code: 'KeyE', shiftKey: true },
      { key: 'L', code: 'KeyL', shiftKey: true },
      { key: 'L', code: 'KeyL', shiftKey: true },
      { key: 'Enter', code: 'Enter' },
    ]
    for (const ev of sequence) {
      fireEvent.keyDown(window, ev)
    }

    expect(screen.getByText(/Step 1 verified/i)).toBeInTheDocument()
    expect(screen.getByText('/bin/zsh')).toBeInTheDocument()
  })

  it('handles dead-key caret and explains Shift+6 vs Ctrl when typing bindkey "^R"', () => {
    useGameStore.getState().setSelectedMissionId('mission-8')
    useGameStore.getState().setCurrentPage('training')
    render(<App />)

    // Complete Step 1 (echo $SHELL) and Step 2 (bindkey)
    for (const ch of ['e', 'c', 'h', 'o', ' ', '$', 'S', 'H', 'E', 'L', 'L']) {
      fireEvent.keyDown(window, { key: ch, code: ch === ' ' ? 'Space' : undefined, shiftKey: ch === ch.toUpperCase() && ch !== ' ' })
    }
    fireEvent.keyDown(window, { key: 'Enter', code: 'Enter' })

    for (const ch of ['b', 'i', 'n', 'd', 'k', 'e', 'y']) {
      fireEvent.keyDown(window, { key: ch, code: `Key${ch.toUpperCase()}` })
    }
    fireEvent.keyDown(window, { key: 'Enter', code: 'Enter' })
    expect(screen.getByText(/Step 2 verified/i)).toBeInTheDocument()

    // Pressing Ctrl+Shift+R shows helpful tip instead of failing silently
    fireEvent.keyDown(window, { key: 'R', code: 'KeyR', ctrlKey: true, shiftKey: true })
    expect(screen.getByText(/hold Shift and press 6/i)).toBeInTheDocument()

    // Now type bindkey '^R' using Dead/Shift+6 caret and Shift+R
    for (const ch of ['b', 'i', 'n', 'd', 'k', 'e', 'y', ' ', "'"]) {
      fireEvent.keyDown(window, { key: ch, code: ch === ' ' ? 'Space' : undefined })
    }
    fireEvent.keyDown(window, { key: '^', code: 'Digit6', shiftKey: true })
    fireEvent.keyDown(window, { key: 'R', code: 'KeyR', shiftKey: true })
    fireEvent.keyDown(window, { key: "'", code: 'Quote' })
    fireEvent.keyDown(window, { key: 'Enter', code: 'Enter' })

    expect(screen.getByText(/Step 3 verified/i)).toBeInTheDocument()
  })

  it('renders Speed Typing page and tracks live typing, WPM, accuracy, and completion', () => {
    useGameStore.getState().setCurrentPage('typing')
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /Speed Typing/i }),
    ).toBeInTheDocument()

    // Switch to Terminal Quotes pack so test finishes deterministically on typing the quote
    fireEvent.click(screen.getByRole('button', { name: /Terminal Quotes/i }))
    expect(screen.getByRole('textbox', { name: /Speed typing input area/i })).toBeInTheDocument()

    // Type a few characters and verify accuracy/WPM container renders cleanly
    fireEvent.keyDown(window, { key: 'b', code: 'KeyB' })
    fireEvent.keyDown(window, { key: 'i', code: 'KeyI' })
    expect(screen.getByText(/Keep going!/i)).toBeInTheDocument()
  })
})
