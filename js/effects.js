/* ==========================================================================
   CYBER//OPS — Visual & Interactive Effects Engine
   - BootSequence (with Skip option)
   - ParticleSystem (rAF neon-green/cyan cursor trail + mobile touch ripples)
   - CyberRadar (interactive circular canvas + polar blips + mouse tracking)
   - GlitchController (selective section transitions)
   ========================================================================== */

(function () {
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isTouchDevice = () =>
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    "ontouchstart" in window;

  /* ------------------------------------------------------------------------
     1. Boot Sequence
     ------------------------------------------------------------------------ */
  class BootSequence {
    constructor() {
      this.el = document.getElementById("boot-screen");
      this.logEl = document.getElementById("boot-log");
      this.barEl = document.getElementById("boot-progress-bar");
      this.skipBtn = document.getElementById("boot-skip-btn");
      this.timers = [];
      this.active = false;
    }

    start(force = false) {
      if (!this.el || !this.logEl || !this.barEl) return;
      if (!force && (prefersReducedMotion() || document.documentElement.dataset.mode === "recruiter")) {
        this.finish();
        return;
      }

      this.clearTimers();
      this.active = true;
      this.el.classList.remove("is-hidden");
      this.logEl.textContent = "";
      this.barEl.style.width = "0%";

      if (window.CYBEROPS_SOUND) {
        window.CYBEROPS_SOUND.play("init");
      }

      const lines = [
        "[BOOT] Initializing CYBER//OPS Tactical Portfolio Kernel...",
        "[NET ] Loading protocol profiles: TCP/IP, DNS, SMB, LDAP, RPC",
        "[LAB ] Mounting Mission Archive: AD_ENUM_001 | NMAP_RECON_002 | THM_003",
        "[SYS ] Calibrating Cyber Radar & Interactive Skill Tree...",
        "[AUTH] Operator Verified: AMAL P M // Cybersecurity Analyst",
        "[OK  ] Environment Ready. Entering Explorer Mode."
      ];

      lines.forEach((line, idx) => {
        const t = setTimeout(() => {
          if (!this.active) return;
          this.logEl.textContent += (idx === 0 ? "" : "\n") + line;
          const pct = Math.round(((idx + 1) / lines.length) * 100);
          this.barEl.style.width = `${pct}%`;
          if (idx === lines.length - 1) {
            const doneTimer = setTimeout(() => this.finish(), 460);
            this.timers.push(doneTimer);
          }
        }, idx * 250);
        this.timers.push(t);
      });
    }

    finish() {
      this.clearTimers();
      this.active = false;
      if (this.el) {
        this.el.classList.add("is-hidden");
      }
    }

    clearTimers() {
      this.timers.forEach((t) => clearTimeout(t));
      this.timers = [];
    }

    bindEvents() {
      if (this.skipBtn) {
        this.skipBtn.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.finish();
        });
      }
      document.addEventListener("keydown", (e) => {
        if (!this.active) return;
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.finish();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Digital Particle Trail (Feature 02)
     ------------------------------------------------------------------------ */
  class ParticleSystem {
    constructor() {
      this.canvas = document.getElementById("particle-canvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.particles = [];
      this.ripples = [];
      this.maxParticles = 42;
      this.rafId = null;
      this.paused = false;
      this.lastSpawn = 0;
      this.isInteractiveHover = false;
      this.touchOnly = isTouchDevice();
    }

    init() {
      if (!this.canvas || !this.ctx) return;
      this.resize();

      window.addEventListener("resize", () => this.resize(), { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this.stop();
        } else if (!this.paused) {
          this.start();
        }
      });

      if (!this.touchOnly) {
        window.addEventListener(
          "mousemove",
          (e) => {
            if (this.paused || prefersReducedMotion()) return;
            const now = performance.now();
            if (now - this.lastSpawn < 24) return; // Throttled spawn
            this.lastSpawn = now;

            const target = e.target;
            const interactive =
              target &&
              target.closest &&
              Boolean(target.closest("a, button, .radar-blip, .skill-node, .mission-card__header, input, textarea"));
            this.isInteractiveHover = interactive;

            this.spawnParticle(e.clientX, e.clientY, interactive);
          },
          { passive: true }
        );
      } else {
        window.addEventListener(
          "touchstart",
          (e) => {
            if (this.paused || prefersReducedMotion()) return;
            const touch = e.touches && e.touches[0];
            if (!touch) return;
            this.spawnTouchRipple(touch.clientX, touch.clientY);
          },
          { passive: true }
        );
      }

      this.start();
    }

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setPaused(flag) {
      this.paused = Boolean(flag);
      if (this.paused) {
        this.particles = [];
        this.ripples = [];
        this.clearCanvas();
        this.stop();
      } else {
        this.start();
      }
    }

    spawnParticle(x, y, isInteractive) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7 - 0.25,
        size: isInteractive ? 2.4 + Math.random() * 2.4 : 1.6 + Math.random() * 2.2,
        alpha: 0.75 + Math.random() * 0.25,
        decay: 0.025 + Math.random() * 0.02,
        color: isInteractive ? "240, 171, 252" : "192, 132, 252"
      });
    }

    spawnTouchRipple(x, y) {
      if (this.ripples.length >= 6) this.ripples.shift();
      this.ripples.push({
        x,
        y,
        radius: 4,
        maxRadius: 34,
        alpha: 0.65,
        color: "217, 107, 255"
      });
    }

    clearCanvas() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width || 0, this.height || 0);
    }

    start() {
      if (this.rafId || this.paused || prefersReducedMotion()) return;
      const tick = () => {
        if (this.paused) {
          this.rafId = null;
          return;
        }
        this.updateAndDraw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    updateAndDraw() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha.toFixed(3)})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += 1.8;
        r.alpha -= 0.032;
        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${r.color}, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. Cyber Radar (Feature 01)
     ------------------------------------------------------------------------ */
  class CyberRadar {
    constructor(onNavigate) {
      this.canvas = document.getElementById("radar-canvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.stage = document.getElementById("radar-stage");
      this.markersEl = document.getElementById("radar-markers");
      this.tooltipEl = document.getElementById("radar-tooltip");
      this.coordsEl = document.getElementById("radar-coords");
      this.onNavigate = onNavigate;

      this.sweepAngle = 0;
      this.mouseAngle = null;
      this.mouseRange = 0;
      this.rafId = null;
      this.paused = false;
      this.size = 360;
    }

    init() {
      if (!this.canvas || !this.ctx || !this.stage || !this.markersEl) return;
      this.setupCanvas();
      this.renderMarkers();
      this.bindMouse();
      window.addEventListener("resize", () => this.setupCanvas(), { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.stop();
        else if (!this.paused) this.start();
      });
      this.start();
    }

    setupCanvas() {
      const rect = this.stage.getBoundingClientRect();
      this.size = Math.max(240, Math.round(rect.width || 360));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.size * dpr);
      this.canvas.height = Math.floor(this.size * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    renderMarkers() {
      const targets = window.CYBEROPS_DATA.radarTargets;
      this.markersEl.innerHTML = "";

      targets.forEach((t) => {
        const rad = ((t.angleDeg - 90) * Math.PI) / 180;
        const xPct = 50 + Math.cos(rad) * (t.radiusRatio * 44);
        const yPct = 50 + Math.sin(rad) * (t.radiusRatio * 44);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "radar-blip";
        btn.style.left = `${xPct}%`;
        btn.style.top = `${yPct}%`;
        btn.dataset.short = t.shortLabel;
        btn.setAttribute("aria-label", `Navigate to ${t.label}`);

        btn.addEventListener("mouseenter", () => this.showTooltip(t));
        btn.addEventListener("focus", () => this.showTooltip(t));
        btn.addEventListener("mouseleave", () => this.hideTooltip());
        btn.addEventListener("blur", () => this.hideTooltip());
        btn.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("mission");
          if (this.onNavigate) this.onNavigate(t.sectionId);
        });

        this.markersEl.appendChild(btn);
      });
    }

    showTooltip(target) {
      if (!this.tooltipEl) return;
      document.getElementById("radar-tip-sector").textContent = `${target.sector} // READY`;
      document.getElementById("radar-tip-title").textContent = target.label;
      document.getElementById("radar-tip-desc").textContent = target.summary;
      this.tooltipEl.hidden = false;
    }

    hideTooltip() {
      if (this.tooltipEl) this.tooltipEl.hidden = true;
    }

    bindMouse() {
      this.stage.addEventListener(
        "mousemove",
        (e) => {
          const rect = this.stage.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const dist = Math.hypot(dx, dy);
          const maxR = rect.width / 2;
          this.mouseRange = Math.min(1, dist / maxR);
          this.mouseAngle = Math.atan2(dy, dx);

          const deg = ((this.mouseAngle * 180) / Math.PI + 450) % 360;
          if (this.coordsEl) {
            this.coordsEl.textContent = `AZM ${String(Math.round(deg)).padStart(3, "0")}° // RNG ${this.mouseRange.toFixed(2)}`;
          }
        },
        { passive: true }
      );

      this.stage.addEventListener("mouseleave", () => {
        this.mouseAngle = null;
      });
    }

    setPaused(flag) {
      this.paused = Boolean(flag);
      if (this.paused) this.stop();
      else this.start();
    }

    start() {
      if (this.rafId || this.paused) return;
      if (prefersReducedMotion()) {
        this.drawFrame();
        return;
      }
      const tick = () => {
        if (this.paused) {
          this.rafId = null;
          return;
        }
        this.sweepAngle = (this.sweepAngle + 0.022) % (Math.PI * 2);
        this.drawFrame();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    drawFrame() {
      const ctx = this.ctx;
      const s = this.size;
      const cx = s / 2;
      const cy = s / 2;
      const r = s * 0.46;

      ctx.clearRect(0, 0, s, s);

      // Background circle
      const bgGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      bgGrad.addColorStop(0, "rgba(168, 85, 247, 0.16)");
      bgGrad.addColorStop(1, "rgba(7, 2, 14, 0.96)");
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = bgGrad;
      ctx.fill();

      // Subtle concentric rings
      ctx.strokeStyle = "rgba(192, 132, 252, 0.2)";
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75, 1].forEach((ratio) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r * ratio, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Polar crosshairs
      ctx.strokeStyle = "rgba(192, 132, 252, 0.14)";
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.lineTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
        ctx.stroke();
      }

      // Sweep wedge
      if (!prefersReducedMotion()) {
        const span = 0.58;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, this.sweepAngle - span, this.sweepAngle);
        ctx.closePath();
        const sweepGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        sweepGrad.addColorStop(0, "rgba(217, 107, 255, 0.34)");
        sweepGrad.addColorStop(1, "rgba(147, 51, 234, 0.08)");
        ctx.fillStyle = sweepGrad;
        ctx.fill();

        // Leading edge beam
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(this.sweepAngle) * r, cy + Math.sin(this.sweepAngle) * r);
        ctx.strokeStyle = "rgba(232, 140, 255, 0.92)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Mouse-responsive targeting vector
      if (this.mouseAngle !== null) {
        const mr = Math.max(12, this.mouseRange * r);
        const mx = cx + Math.cos(this.mouseAngle) * mr;
        const my = cy + Math.sin(this.mouseAngle) * mr;

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(this.mouseAngle) * r, cy + Math.sin(this.mouseAngle) * r);
        ctx.strokeStyle = "rgba(240, 171, 252, 0.72)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(mx, my, 6, 0, Math.PI * 2);
        ctx.strokeStyle = "#f0abfc";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // Outer rim
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(217, 107, 255, 0.52)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  /* ------------------------------------------------------------------------
     4. Selective Glitch Transitions (Feature 03)
     ------------------------------------------------------------------------ */
  class GlitchController {
    constructor() {
      this.overlay = document.getElementById("glitch-overlay");
      this.enabled = true;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
    }

    trigger(sectionEl) {
      if (!this.enabled || prefersReducedMotion()) return;
      if (this.overlay) {
        this.overlay.classList.remove("is-active");
        void this.overlay.offsetWidth;
        this.overlay.classList.add("is-active");
      }

      if (sectionEl) {
        const heading = sectionEl.querySelector("[data-glitch-text]");
        if (heading) {
          heading.classList.remove("is-glitching-text");
          void heading.offsetWidth;
          heading.classList.add("is-glitching-text");
          this.decodeReveal(heading);
        }
      }
    }

    decodeReveal(el) {
      const targetText = el.dataset.glitchText || el.textContent;
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_";
      let frame = 0;
      const totalFrames = 8;

      const step = () => {
        frame += 1;
        if (frame >= totalFrames) {
          el.textContent = targetText;
          return;
        }
        const revealCount = Math.floor((frame / totalFrames) * targetText.length);
        let out = "";
        for (let i = 0; i < targetText.length; i++) {
          if (targetText[i] === " " || i < revealCount) {
            out += targetText[i];
          } else {
            out += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        el.textContent = out;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  window.CYBEROPS_EFFECTS = {
    BootSequence,
    ParticleSystem,
    CyberRadar,
    GlitchController
  };
})();
