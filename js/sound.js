/* ==========================================================================
   CYBER//OPS — Optional Synthesized Web Audio Sound System
   - OFF by default
   - Respects browser autoplay restrictions (AudioContext created on gesture)
   - Separate volume control
   - Stops all active audio immediately when disabled
   ========================================================================== */

(function () {
  class SoundEngine {
    constructor() {
      this.enabled = false;
      this.volume = 0.35;
      this.ctx = null;
      this.masterGain = null;
      this.activeNodes = new Set();
    }

    _ensureContext() {
      if (!this.enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled) {
        this.stopAll();
      } else {
        this._ensureContext();
        this.play("click");
      }
      this._emitChange();
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    setVolume(val) {
      const clamped = Math.max(0, Math.min(1, Number(val)));
      this.volume = Number.isNaN(clamped) ? 0.35 : clamped;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }
      this._emitChange();
    }

    stopAll() {
      this.activeNodes.forEach((node) => {
        try {
          node.stop();
          node.disconnect();
        } catch (_) {
          // ignore already stopped
        }
      });
      this.activeNodes.clear();

      if (this.masterGain && this.ctx) {
        try {
          this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } catch (_) {}
      }
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    }

    _tone(freq, duration, type = "sine", gainVal = 0.16, delay = 0, slideTo = null) {
      if (!this.enabled || this.volume <= 0) return;
      const ctx = this._ensureContext();
      if (!ctx || !this.masterGain) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainVal, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      this.activeNodes.add(osc);
      osc.onended = () => {
        this.activeNodes.delete(osc);
        try {
          osc.disconnect();
          gain.disconnect();
        } catch (_) {}
      };

      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    play(effect) {
      if (!this.enabled || this.volume <= 0) return;

      switch (effect) {
        case "init":
          this._tone(240, 0.12, "triangle", 0.14, 0, 480);
          this._tone(480, 0.14, "sine", 0.12, 0.09, 720);
          this._tone(880, 0.18, "sine", 0.1, 0.18);
          break;
        case "click":
          this._tone(740, 0.045, "sine", 0.1, 0, 540);
          break;
        case "mission":
          this._tone(330, 0.08, "triangle", 0.13, 0);
          this._tone(523.25, 0.12, "sine", 0.12, 0.06);
          break;
        case "type":
          this._tone(620 + Math.random() * 140, 0.024, "square", 0.045, 0);
          break;
        case "achievement":
          this._tone(523.25, 0.11, "triangle", 0.14, 0);
          this._tone(659.25, 0.11, "triangle", 0.14, 0.08);
          this._tone(783.99, 0.15, "sine", 0.14, 0.16);
          this._tone(1046.5, 0.24, "sine", 0.12, 0.24);
          break;
        case "transition":
          this._tone(420, 0.09, "sawtooth", 0.06, 0, 190);
          this._tone(660, 0.08, "sine", 0.08, 0.04, 880);
          break;
        default:
          this._tone(580, 0.05, "sine", 0.08, 0);
      }
    }

    _emitChange() {
      window.dispatchEvent(
        new CustomEvent("cyberops:soundchange", {
          detail: { enabled: this.enabled, volume: this.volume }
        })
      );
    }
  }

  window.CYBEROPS_SOUND = new SoundEngine();
})();
