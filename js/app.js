/* ==========================================================================
   CYBER//OPS — Main Application Orchestrator
   Coordinates 4 modes, content rendering, IntersectionObserver,
   Easter eggs, sound controls, resume verification, and mobile menu.
   ========================================================================== */

(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const data = window.CYBEROPS_DATA;
    const sound = window.CYBEROPS_SOUND;
    const progression = window.CYBEROPS_PROGRESSION;
    const effects = window.CYBEROPS_EFFECTS;

    // 1. Render Resume-Backed Content Sections
    renderProfile();
    renderExperience();
    renderMissions();
    renderEducationAndCerts();

    // 2. Initialize Subsystems
    progression.init(document.getElementById("toast-container"));
    window.CYBEROPS_SKILL_TREE.init();

    const glitch = new effects.GlitchController();
    const particles = new effects.ParticleSystem();
    particles.init();

    const navigateToSection = (sectionId) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      glitch.trigger(target);
      if (sound) sound.play("transition");
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      progression.visitSection(sectionId);
    };

    const radar = new effects.CyberRadar(navigateToSection);
    radar.init();

    const boot = new effects.BootSequence();
    boot.bindEvents();
    boot.start(false);

    let currentMode = "explorer";
    const setMode = (mode) => {
      if (mode === "terminal") {
        terminal.open();
        updateModeButtons("terminal");
        return;
      }

      currentMode = mode;
      document.documentElement.dataset.mode = mode;

      const isRecruiter = mode === "recruiter";
      progression.setRecruiterMode(isRecruiter);
      particles.setPaused(isRecruiter);
      radar.setPaused(isRecruiter);
      glitch.setEnabled(!isRecruiter);

      const banner = document.getElementById("recruiter-banner");
      if (banner) banner.hidden = !isRecruiter;

      if (isRecruiter) {
        boot.finish();
        if (sound && sound.enabled) sound.stopAll();
      } else {
        requestAnimationFrame(() => window.CYBEROPS_SKILL_TREE.drawEdges());
      }

      if (mode === "mission") {
        const missionsEl = document.getElementById("missions");
        if (missionsEl) {
          missionsEl.scrollIntoView({ behavior: "smooth", block: "start" });
          progression.visitSection("missions");
        }
      }

      updateModeButtons(mode);
    };

    const terminal = new window.CYBEROPS_TERMINAL({
      onNavigate: navigateToSection,
      onModeChange: setMode,
      onClose: () => updateModeButtons(currentMode)
    });
    terminal.init();

    function updateModeButtons(activeMode) {
      document.querySelectorAll("[data-mode-btn]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.modeBtn === activeMode);
      });
    }

    // 3. Bind Mode Switchers & Navigation Links
    document.querySelectorAll("[data-mode-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (sound) sound.play("click");
        setMode(btn.dataset.modeBtn);
        closeMobileDrawer();
      });
    });

    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.addEventListener("click", (e) => {
        const sectionId = link.dataset.nav;
        if (!sectionId) return;
        e.preventDefault();
        closeMobileDrawer();
        navigateToSection(sectionId);
      });
    });

    // Terminal open triggers
    ["terminal-open-btn", "hero-terminal-btn", "footer-terminal-btn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", () => {
          if (sound) sound.play("click");
          setMode("terminal");
        });
      }
    });

    // Replay boot button
    const replayBootBtn = document.getElementById("footer-replay-boot");
    if (replayBootBtn) {
      replayBootBtn.addEventListener("click", () => {
        if (currentMode === "recruiter") setMode("explorer");
        boot.start(true);
      });
    }

    // 4. Sound Controls (OFF by default)
    const soundToggleBtn = document.getElementById("sound-toggle-btn");
    const soundStateLabel = document.getElementById("sound-state-label");
    const soundVolumeSlider = document.getElementById("sound-volume-slider");

    if (soundToggleBtn && soundStateLabel) {
      soundToggleBtn.addEventListener("click", () => {
        const enabled = sound.toggle();
        soundToggleBtn.setAttribute("aria-pressed", String(enabled));
        soundStateLabel.textContent = enabled ? "SFX: ON" : "SFX: OFF";
        const icon = soundToggleBtn.querySelector(".sound-icon");
        if (icon) icon.textContent = enabled ? "🔊" : "🔇";
      });
    }

    if (soundVolumeSlider) {
      soundVolumeSlider.addEventListener("input", (e) => {
        sound.setVolume(e.target.value);
      });
    }

    // 5. Progression Drawer
    const progModal = document.getElementById("progression-modal");
    const progOpenBtn = document.getElementById("progression-open-btn");
    const progCloseBtn = document.getElementById("progression-close-btn");
    const resetProgBtn = document.getElementById("reset-progress-btn");

    if (progOpenBtn && progModal) {
      progOpenBtn.addEventListener("click", () => {
        if (sound) sound.play("click");
        progression.render();
        progModal.hidden = false;
      });
    }
    if (progCloseBtn && progModal) {
      progCloseBtn.addEventListener("click", () => {
        progModal.hidden = true;
      });
    }
    if (progModal) {
      progModal.addEventListener("click", (e) => {
        if (e.target === progModal) progModal.hidden = true;
      });
    }
    if (resetProgBtn) {
      resetProgBtn.addEventListener("click", () => {
        if (sound) sound.play("click");
        progression.reset();
      });
    }

    // 6. Easter Eggs (Feature 07)
    // Egg #1: Clicking CYBER//OPS logo 5 times triggers overdrive & achievement
    const brandBtn = document.getElementById("brand-logo-btn");
    let logoClicks = 0;
    let logoTimer = null;
    if (brandBtn) {
      brandBtn.addEventListener("click", () => {
        logoClicks += 1;
        clearTimeout(logoTimer);
        logoTimer = setTimeout(() => {
          logoClicks = 0;
        }, 1600);

        if (logoClicks >= 5) {
          logoClicks = 0;
          brandBtn.classList.remove("is-overdrive");
          void brandBtn.offsetWidth;
          brandBtn.classList.add("is-overdrive");
          glitch.trigger(document.getElementById("profile"));
          progression.unlockEasterEgg(
            "logo_overdrive",
            "CYBER//OPS Overdrive Activated (5x Logo Click)!"
          );
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }

    // Egg #2: Hovering or tapping & holding Clearance Badge triggers scan animation
    const clearanceBadge = document.getElementById("clearance-badge");
    const clearanceText = document.getElementById("clearance-badge-text");
    let scanTimer = null;
    if (clearanceBadge && clearanceText) {
      const startScan = () => {
        clearanceBadge.classList.add("is-scanning");
        clearanceText.textContent = "SCANNING PACKETS // VERIFYING...";
        scanTimer = setTimeout(() => {
          clearanceText.textContent = "VERIFIED // AUTHORIZED LAB PRACTITIONER";
          progression.unlockEasterEgg(
            "badge_scan",
            "Completed hidden clearance badge packet scan!"
          );
        }, 1100);
      };
      const stopScan = () => {
        clearTimeout(scanTimer);
        clearanceBadge.classList.remove("is-scanning");
        if (!progression.state.easterEggs.includes("badge_scan")) {
          clearanceText.textContent = "STATUS: ENTRY-LEVEL ANALYST CANDIDATE";
        }
      };

      clearanceBadge.addEventListener("mouseenter", startScan);
      clearanceBadge.addEventListener("mouseleave", stopScan);
      clearanceBadge.addEventListener("click", startScan);
    }

    // 7. IntersectionObserver for Scroll Reveal & Sector Exploration Tracking
    const sections = document.querySelectorAll("section[data-section]");
    sections.forEach((s) => s.classList.add("reveal-section"));

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              const secId = entry.target.dataset.section;
              if (secId) {
                progression.visitSection(secId);
                updateActiveNav(secId);
              }
            }
          });
        },
        { threshold: 0.22 }
      );
      sections.forEach((sec) => observer.observe(sec));
    } else {
      sections.forEach((sec) => sec.classList.add("is-revealed"));
    }

    function updateActiveNav(activeId) {
      document.querySelectorAll(".hud-nav__link").forEach((a) => {
        a.classList.toggle("is-active", a.dataset.nav === activeId);
      });
    }

    // 8. Resume PDF Availability Verification & Download Handling
    document.querySelectorAll(".js-resume-download").forEach((link) => {
      link.addEventListener("click", async (e) => {
        if (sound) sound.play("click");
        if (window.location.protocol.startsWith("http")) {
          e.preventDefault();
          try {
            const res = await fetch(data.profile.resumePath, { method: "HEAD" });
            if (res.ok) {
              const a = document.createElement("a");
              a.href = data.profile.resumePath;
              a.download = data.profile.resumeFilename;
              document.body.appendChild(a);
              a.click();
              a.remove();
            } else {
              showResumeNotice();
            }
          } catch (_) {
            showResumeNotice();
          }
        }
      });
    });

    function showResumeNotice() {
      const notice = document.getElementById("resume-status-notice");
      if (notice) {
        notice.hidden = false;
        notice.innerHTML =
          `Resume PDF not found at <code>${data.profile.resumePath}</code>. Place your uploaded resume PDF at <code>public/AMAL_PM_Resume.pdf</code> to enable direct download.`;
        notice.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    // 9. Copy Buttons & Direct Email Client Form
    document.querySelectorAll(".js-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy;
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = "Copied!";
          setTimeout(() => (btn.textContent = orig), 1400);
        } catch (_) {
          // Clipboard unavailable fallback
        }
      });
    });

    const mailtoForm = document.getElementById("mailto-composer-form");
    if (mailtoForm) {
      mailtoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("msg-name").value.trim();
        const subject = document.getElementById("msg-subject").value.trim();
        const body = document.getElementById("msg-body").value.trim();
        const mailtoUrl =
          `mailto:${data.profile.email}?subject=${encodeURIComponent(subject)}` +
          `&body=${encodeURIComponent(`From: ${name}\n\n${body}`)}`;
        window.location.href = mailtoUrl;
      });
    }

    // 10. Mobile Drawer Controls
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileDrawer = document.getElementById("mobile-drawer");

    function closeMobileDrawer() {
      if (!mobileDrawer || !mobileMenuBtn) return;
      mobileDrawer.hidden = true;
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    }

    if (mobileMenuBtn && mobileDrawer) {
      mobileMenuBtn.addEventListener("click", () => {
        const nextOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !nextOpen;
        mobileMenuBtn.setAttribute("aria-expanded", String(nextOpen));
      });
    }

    /* ----------------------------------------------------------------------
       Content Renderers
       ---------------------------------------------------------------------- */
    function renderProfile() {
      const summaryEl = document.getElementById("profile-summary");
      if (summaryEl) summaryEl.textContent = data.profile.summary;
    }

    function renderExperience() {
      const trainingList = document.getElementById("training-list");
      if (trainingList) {
        trainingList.innerHTML = data.training
          .map(
            (t) => `
            <article class="exp-card">
              <div class="exp-card__meta">
                <span>${t.period}</span>
                <span>${t.duration}</span>
              </div>
              <h4 class="exp-card__role">${t.role}</h4>
              <p class="exp-card__org">${t.organization} · ${t.mode}</p>
              <ul class="exp-card__list">
                ${t.highlights.map((h) => `<li>${h}</li>`).join("")}
              </ul>
            </article>`
          )
          .join("");
      }

      const internshipsList = document.getElementById("internships-list");
      if (internshipsList) {
        internshipsList.innerHTML = data.internships
          .map(
            (i) => `
            <article class="exp-card">
              <div class="exp-card__meta">
                <span>${i.period}</span>
                <span>${i.mode}</span>
              </div>
              <h4 class="exp-card__role">${i.role}</h4>
              <p class="exp-card__org">${i.organization}</p>
              <ul class="exp-card__list">
                ${i.highlights.map((h) => `<li>${h}</li>`).join("")}
              </ul>
            </article>`
          )
          .join("");
      }
    }

    function renderMissions() {
      const grid = document.getElementById("missions-grid");
      if (!grid) return;

      grid.innerHTML = data.missions
        .map(
          (m) => `
          <article class="mission-card" data-mission-id="${m.id}">
            <button
              type="button"
              class="mission-card__header"
              aria-expanded="false"
              aria-controls="mission-body-${m.id}"
            >
              <div>
                <div class="mission-card__top-tags">
                  <span class="mission-code">${m.code}</span>
                  <span class="mission-class">${m.classification}</span>
                  <span class="mission-status-pill" data-mission-status="${m.id}">UNEXPLORED</span>
                </div>
                <h3 class="mission-card__title">${m.title}</h3>
                <p class="mission-card__summary">${m.summary}</p>
                <div class="mission-card__meta-row">
                  <span>ENVIRONMENT: ${m.environment}</span>
                  <span>TOOLS: ${m.tools.join(", ")}</span>
                </div>
              </div>
              <span class="mission-toggle-indicator">OPEN BRIEFING ▼</span>
            </button>

            <div id="mission-body-${m.id}" class="mission-card__body" hidden>
              <div class="mission-details-grid">
                <div class="mission-detail-block">
                  <h4>OBJECTIVES</h4>
                  <ul>${m.objectives.map((o) => `<li>${o}</li>`).join("")}</ul>
                </div>
                <div class="mission-detail-block">
                  <h4>METHODOLOGY</h4>
                  <ul>${m.methodology.map((step) => `<li>${step}</li>`).join("")}</ul>
                </div>
                <div class="mission-detail-block">
                  <h4>LEARNING OUTCOMES</h4>
                  <ul>${m.outcomes.map((out) => `<li>${out}</li>`).join("")}</ul>
                </div>
              </div>

              <div class="mission-tools-row">
                <div class="skill-tags">
                  ${m.tools.map((tool) => `<span class="skill-tag">${tool}</span>`).join("")}
                </div>
                <button type="button" class="btn btn--secondary btn--sm js-inspect-mission-skill" data-skill-target="${m.relatedSkills[0]}">
                  Trace in Skill Tree →
                </button>
              </div>
              ${m.note ? `<p class="mission-note">${m.note}</p>` : ""}
            </div>
          </article>`
        )
        .join("");

      // Mark first expanded mission only when user interacts or keep all initially unexplored until clicked
      grid.querySelectorAll(".mission-card__header").forEach((btn) => {
        btn.addEventListener("click", () => {
          const card = btn.closest(".mission-card");
          const missionId = card.dataset.missionId;
          const body = document.getElementById(`mission-body-${missionId}`);
          const indicator = btn.querySelector(".mission-toggle-indicator");
          const nextExpanded = body.hidden;

          body.hidden = !nextExpanded;
          card.classList.toggle("is-expanded", nextExpanded);
          btn.setAttribute("aria-expanded", String(nextExpanded));
          if (indicator) {
            indicator.textContent = nextExpanded ? "HIDE BRIEFING ▲" : "OPEN BRIEFING ▼";
          }

          if (sound) sound.play("mission");
          if (nextExpanded) {
            progression.exploreMission(missionId);
          }
        });
      });

      grid.querySelectorAll(".js-inspect-mission-skill").forEach((btn) => {
        btn.addEventListener("click", () => {
          const skillId = btn.dataset.skillTarget;
          if (sound) sound.play("click");
          navigateToSection("skills");
          setTimeout(() => window.CYBEROPS_SKILL_TREE.selectNode(skillId, true), 260);
        });
      });

      progression.render();
    }

    function renderEducationAndCerts() {
      const eduCard = document.getElementById("education-card");
      if (eduCard) {
        const e = data.education;
        eduCard.innerHTML = `
          <h3 class="panel-card__heading">Academic Education</h3>
          <h4 class="edu-degree">${e.degree}</h4>
          <p class="edu-inst">${e.institution}</p>
          <p class="edu-uni">${e.university}</p>
          <div class="edu-stats">
            <span class="edu-stat-pill">Duration: ${e.duration}</span>
            <span class="edu-stat-pill">CGPA: ${e.cgpa}</span>
          </div>
        `;
      }

      const certList = document.getElementById("certifications-list");
      if (certList) {
        certList.innerHTML = data.certifications
          .map(
            (c) => `
            <div class="cert-item">
              <div class="cert-item__head">
                <span class="cert-item__title">${c.title}</span>
                <span class="cert-status cert-status--${c.statusTone}">${c.status}</span>
              </div>
              <div class="cert-item__issuer">${c.issuer} — ${c.details}</div>
            </div>`
          )
          .join("");
      }
    }
  });
})();
