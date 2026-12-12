class WebAudioEngine {
  private ctx: AudioContext | null = null
  private musicOsc: OscillatorNode | null = null
  private musicGain: GainNode | null = null

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number,
  ) {
    if (volume <= 0.001) return
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration)
    }

    gain.gain.setValueAtTime(Math.min(0.4, volume), now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.01)
  }

  playKeyClick(volume: number) {
    // Tactile mechanical switch thock + subtle high click
    this.playTone(210 + Math.random() * 30, 0.045, 'triangle', volume * 0.45, 95)
    this.playTone(1350 + Math.random() * 180, 0.02, 'sine', volume * 0.14, 600)
  }

  playSuccess(volume: number) {
    this.playTone(523.25, 0.09, 'sine', volume * 0.35)
    setTimeout(() => this.playTone(659.25, 0.14, 'sine', volume * 0.35), 65)
  }

  playError(volume: number) {
    this.playTone(190, 0.14, 'sawtooth', volume * 0.25, 115)
  }

  playMissionComplete(volume: number) {
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.18, 'triangle', volume * 0.35), idx * 90)
    })
  }

  playLevelUp(volume: number) {
    const notes = [440, 554.37, 659.25, 880, 1108.73]
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.24, 'sine', volume * 0.4), idx * 80)
    })
  }

  updateAmbientMusic(enabled: boolean, volume: number) {
    if (!enabled || volume <= 0.01) {
      if (this.musicOsc) {
        try {
          this.musicOsc.stop()
        } catch {
          // ignore
        }
        this.musicOsc = null
        this.musicGain = null
      }
      return
    }
    const ctx = this.ensureContext()
    if (!ctx) return

    if (!this.musicOsc) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(65.41, ctx.currentTime) // Deep C2 cyber drone
      gain.gain.setValueAtTime(volume * 0.07, ctx.currentTime)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      this.musicOsc = osc
      this.musicGain = gain
    } else if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(volume * 0.07, ctx.currentTime)
    }
  }
}

export const audioEngine = new WebAudioEngine()
