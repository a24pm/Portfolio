/* ==========================================================================
   CYBER//OPS — XP & Exploration Progression System
   - Tracks website exploration only (not real cybersecurity qualifications)
   - Persisted in localStorage
   - Reset progress button supported
   ========================================================================== */

(function () {
  const STORAGE_KEY = "cyberops_amal_progress_v1";
  const CORE_SECTIONS = ["profile", "skills", "training", "missions", "education", "contact"];
  const MISSION_IDS = ["mission-001", "mission-002", "mission-003"];

  const defaultState = () => ({
    xp: 0,
    visitedSections: [],
    inspectedSkills: [],
    exploredMissions: [],
    terminalCommandsCount: 0,
    easterEggs: [],
    unlockedAchievements: [],
    achievementHistory: []
  });

  class ProgressionManager {
    constructor() {
      this.state = this._load();
      this.recruiterMode = false;
      this.toastContainer = null;
    }

    init(toastContainerEl) {
      this.toastContainer = toastContainerEl;
      this.render();
    }

    setRecruiterMode(isRecruiter) {
      this.recruiterMode = Boolean(isRecruiter);
    }

    _load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        const parsed = JSON.parse(raw);
        return { ...defaultState(), ...parsed };
      } catch (_) {
        return defaultState();
      }
    }

    _save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {
        // Ignore storage quota errors
      }
    }

    _addXP(amount) {
      if (amount > 0) {
        this.state.xp += amount;
      }
    }

    visitSection(sectionId) {
      if (!CORE_SECTIONS.includes(sectionId)) return;
      if (!this.state.visitedSections.includes(sectionId)) {
        this.state.visitedSections.push(sectionId);
        this._addXP(30);
        this._checkAchievements();
        this._save();
        this.render();
      }
    }

    inspectSkill(skill) {
      if (!skill || !skill.id) return;
      if (!this.state.inspectedSkills.includes(skill.id)) {
        this.state.inspectedSkills.push(skill.id);
        this._addXP(15);
      }

      if (skill.category === "network" || skill.id === "nmap") {
        this._unlockAchievement("network_scout");
      }
      if (skill.category === "ad" || ["ldap", "smb", "rpc", "impacket"].includes(skill.id)) {
        this._unlockAchievement("directory_investigator");
      }

      this._save();
      this.render();
    }

    exploreMission(missionId) {
      if (!MISSION_IDS.includes(missionId)) return;
      if (!this.state.exploredMissions.includes(missionId)) {
        this.state.exploredMissions.push(missionId);
        this._addXP(40);
      }
      if (MISSION_IDS.every((id) => this.state.exploredMissions.includes(id))) {
        this._unlockAchievement("mission_archivist");
      }
      this._save();
      this.render();
    }

    recordTerminalCommand() {
      this.state.terminalCommandsCount += 1;
      if (this.state.terminalCommandsCount === 1) {
        this._addXP(25);
      }
      this._unlockAchievement("terminal_operator");
      this._save();
      this.render();
    }

    unlockEasterEgg(eggId, label) {
      if (!this.state.easterEggs.includes(eggId)) {
        this.state.easterEggs.push(eggId);
        this._addXP(50);
        this._showToast("EASTER EGG UNCOVERED", label || eggId, "egg");
      }
      this._unlockAchievement("easter_egg_hunter");
      this._save();
      this.render();
    }

    _checkAchievements() {
      if (this.state.visitedSections.length >= 3) {
        this._unlockAchievement("digital_explorer");
      }
      if (CORE_SECTIONS.every((s) => this.state.visitedSections.includes(s))) {
        this._unlockAchievement("full_spectrum");
      }
    }

    _unlockAchievement(achievementId) {
      if (this.state.unlockedAchievements.includes(achievementId)) return;
      const meta = window.CYBEROPS_DATA.achievements.find((a) => a.id === achievementId);
      if (!meta) return;

      this.state.unlockedAchievements.push(achievementId);
      this._addXP(meta.xp);
      this.state.achievementHistory.unshift({
        id: meta.id,
        title: meta.title,
        xp: meta.xp,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });

      if (window.CYBEROPS_SOUND) {
        window.CYBEROPS_SOUND.play("achievement");
      }
      this._showToast(`ACHIEVEMENT // +${meta.xp} XP`, `${meta.title}: ${meta.description}`, "achievement");
    }

    _showToast(kicker, message, tone = "achievement") {
      if (this.recruiterMode || !this.toastContainer) return;

      const toast = document.createElement("div");
      toast.className = `cyber-toast cyber-toast--${tone}`;
      toast.setAttribute("role", "status");
      toast.innerHTML = `
        <div class="cyber-toast__kicker">${this._escape(kicker)}</div>
        <div class="cyber-toast__body">${this._escape(message)}</div>
      `;

      this.toastContainer.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add("is-visible"));

      setTimeout(() => {
        toast.classList.remove("is-visible");
        setTimeout(() => toast.remove(), 320);
      }, 4200);
    }

    getProgressPercent() {
      const totalItems = CORE_SECTIONS.length + MISSION_IDS.length + 3; // sections + missions + terminal + skill + egg
      let completed =
        this.state.visitedSections.length +
        this.state.exploredMissions.length +
        (this.state.terminalCommandsCount > 0 ? 1 : 0) +
        (this.state.inspectedSkills.length > 0 ? 1 : 0) +
        (this.state.easterEggs.length > 0 ? 1 : 0);
      return Math.min(100, Math.round((completed / totalItems) * 100));
    }

    reset() {
      this.state = defaultState();
      this._save();
      this.render();
      this._showToast("SYSTEM RESET", "Exploration XP and achievement log cleared.", "info");
    }

    render() {
      const pct = this.getProgressPercent();
      const xp = this.state.xp;

      // Update HUD counters
      document.querySelectorAll("[data-xp-value]").forEach((el) => {
        el.textContent = `${xp} XP`;
      });
      document.querySelectorAll("[data-progress-pct]").forEach((el) => {
        el.textContent = `${pct}%`;
      });
      document.querySelectorAll("[data-progress-bar]").forEach((el) => {
        el.style.width = `${pct}%`;
      });
      document.querySelectorAll("[data-achievement-count]").forEach((el) => {
        el.textContent = `${this.state.unlockedAchievements.length}/${window.CYBEROPS_DATA.achievements.length}`;
      });

      // Update section checklist in Progression Drawer
      const sectionList = document.getElementById("progression-sections-list");
      if (sectionList) {
        const labels = {
          profile: "Player Profile",
          skills: "Technical Skills Tree",
          training: "Training & Internships",
          missions: "Mission Archive / Labs",
          education: "Education & Certifications",
          contact: "Contact & Resume"
        };
        sectionList.innerHTML = CORE_SECTIONS.map((id) => {
          const done = this.state.visitedSections.includes(id);
          return `
            <li class="prog-check-item ${done ? "is-done" : ""}">
              <span class="prog-check-dot" aria-hidden="true">${done ? "✓" : "○"}</span>
              <span>${labels[id]}</span>
              <span class="prog-check-state">${done ? "EXPLORED" : "PENDING"}</span>
            </li>
          `;
        }).join("");
      }

      // Update mission exploration status
      const missionList = document.getElementById("progression-missions-list");
      if (missionList) {
        missionList.innerHTML = window.CYBEROPS_DATA.missions
          .map((m) => {
            const done = this.state.exploredMissions.includes(m.id);
            return `
              <li class="prog-check-item ${done ? "is-done" : ""}">
                <span class="prog-check-dot" aria-hidden="true">${done ? "✓" : "○"}</span>
                <span>${m.code}: ${this._escape(m.title)}</span>
                <span class="prog-check-state">${done ? "REVIEWED" : "UNREAD"}</span>
              </li>
            `;
          })
          .join("");
      }

      // Update mission card status badges
      window.CYBEROPS_DATA.missions.forEach((m) => {
        const badge = document.querySelector(`[data-mission-status="${m.id}"]`);
        if (badge) {
          const done = this.state.exploredMissions.includes(m.id);
          badge.textContent = done ? "BRIEFING REVIEWED" : "UNEXPLORED";
          badge.classList.toggle("is-explored", done);
        }
      });

      // Update achievements list
      const achList = document.getElementById("progression-achievements-list");
      if (achList) {
        achList.innerHTML = window.CYBEROPS_DATA.achievements
          .map((a) => {
            const unlocked = this.state.unlockedAchievements.includes(a.id);
            return `
              <div class="ach-card ${unlocked ? "is-unlocked" : "is-locked"}">
                <div class="ach-card__head">
                  <span class="ach-card__title">${this._escape(a.title)}</span>
                  <span class="ach-card__xp">${unlocked ? `+${a.xp} XP` : "LOCKED"}</span>
                </div>
                <p class="ach-card__desc">${this._escape(a.description)}</p>
              </div>
            `;
          })
          .join("");
      }

      // Update achievement history log
      const histList = document.getElementById("progression-history-list");
      if (histList) {
        if (!this.state.achievementHistory.length) {
          histList.innerHTML = `<li class="prog-history-empty">No achievements unlocked yet. Explore sections, inspect skill nodes, or open missions.</li>`;
        } else {
          histList.innerHTML = this.state.achievementHistory
            .map(
              (item) => `
              <li class="prog-history-item">
                <span class="prog-history-time">${this._escape(item.timestamp)}</span>
                <span class="prog-history-title">${this._escape(item.title)}</span>
                <span class="prog-history-xp">+${item.xp} XP</span>
              </li>`
            )
            .join("");
        }
      }
    }

    _escape(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }
  }

  window.CYBEROPS_PROGRESSION = new ProgressionManager();
})();
