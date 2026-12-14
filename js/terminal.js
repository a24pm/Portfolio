/* ==========================================================================
   CYBER//OPS — Simulated Interactive Portfolio Terminal (Feature 06)
   - Triggered via button, Terminal Mode, or Ctrl+K
   - Portfolio information & navigation only (never executes OS commands)
   - History (ArrowUp/ArrowDown), Tab autocomplete, and Easter egg commands
   ========================================================================== */

(function () {
  class TerminalController {
    constructor({ onNavigate, onModeChange, onClose }) {
      this.modal = document.getElementById("terminal-modal");
      this.output = document.getElementById("terminal-output");
      this.form = document.getElementById("terminal-form");
      this.input = document.getElementById("terminal-input");
      this.closeBtn = document.getElementById("terminal-close-btn");

      this.onNavigate = onNavigate;
      this.onModeChange = onModeChange;
      this.onClose = onClose;

      this.history = [];
      this.historyIndex = -1;
      this.commandsList = [
        "help",
        "whoami",
        "about",
        "skills",
        "experience",
        "missions",
        "education",
        "certifications",
        "contact",
        "github",
        "linkedin",
        "resume",
        "clear",
        "exit"
      ];
    }

    init() {
      if (!this.modal || !this.form || !this.input) return;

      this.printWelcome();

      this.form.addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = this.input.value.trim();
        this.input.value = "";
        if (!raw) return;
        this.history.unshift(raw);
        this.historyIndex = -1;
        this.execute(raw);
      });

      this.input.addEventListener("keydown", (e) => {
        if (window.CYBEROPS_SOUND && e.key.length === 1) {
          window.CYBEROPS_SOUND.play("type");
        }

        if (e.key === "ArrowUp") {
          e.preventDefault();
          if (this.historyIndex < this.history.length - 1) {
            this.historyIndex += 1;
            this.input.value = this.history[this.historyIndex];
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (this.historyIndex > 0) {
            this.historyIndex -= 1;
            this.input.value = this.history[this.historyIndex];
          } else {
            this.historyIndex = -1;
            this.input.value = "";
          }
        } else if (e.key === "Tab") {
          e.preventDefault();
          const val = this.input.value.trim().toLowerCase();
          if (!val) return;
          const match = this.commandsList.find((c) => c.startsWith(val));
          if (match) this.input.value = match;
        }
      });

      if (this.closeBtn) {
        this.closeBtn.addEventListener("click", () => this.close());
      }

      this.modal.addEventListener("click", (e) => {
        if (e.target === this.modal) this.close();
      });

      this.modal.querySelectorAll("[data-cmd]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cmd = btn.dataset.cmd;
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.execute(cmd);
          this.input.focus();
        });
      });

      document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (this.isOpen()) this.close();
          else this.open();
        } else if (e.key === "Escape" && this.isOpen()) {
          e.preventDefault();
          this.close();
        }
      });
    }

    isOpen() {
      return Boolean(this.modal && !this.modal.hidden);
    }

    open() {
      if (!this.modal) return;
      this.modal.hidden = false;
      setTimeout(() => this.input && this.input.focus(), 30);
    }

    close() {
      if (!this.modal) return;
      this.modal.hidden = true;
      if (this.onClose) this.onClose();
    }

    printWelcome() {
      this.appendLine("CYBER//OPS Portfolio Terminal [Simulated Read-Only Environment]");
      this.appendLine("Type 'help' to list available commands. Press TAB to autocomplete, ESC to exit.");
    }

    appendLine(text, className = "") {
      if (!this.output) return;
      const div = document.createElement("div");
      div.className = `term-line ${className}`.trim();
      div.textContent = text;
      this.output.appendChild(div);
      this.output.scrollTop = this.output.scrollHeight;
    }

    appendNavButton(label, sectionId) {
      if (!this.output) return;
      const wrap = document.createElement("div");
      wrap.className = "term-line";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "term-nav-link";
      btn.textContent = `→ Jump to ${label}`;
      btn.addEventListener("click", () => {
        this.close();
        if (this.onNavigate) this.onNavigate(sectionId);
      });
      wrap.appendChild(btn);
      this.output.appendChild(wrap);
      this.output.scrollTop = this.output.scrollHeight;
    }

    execute(rawInput) {
      const parts = rawInput.trim().split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const arg = parts.slice(1).join(" ").toLowerCase();

      this.appendLine(`guest@cyberops:~$ ${rawInput}`, "term-line--cmd");

      if (window.CYBEROPS_PROGRESSION) {
        window.CYBEROPS_PROGRESSION.recordTerminalCommand();
      }

      const data = window.CYBEROPS_DATA;

      switch (cmd) {
        case "help":
          this.appendLine(
            [
              "Available portfolio commands:",
              "  whoami         - Display operator identity & role",
              "  about          - Show professional summary & jump to Profile",
              "  skills         - List technical skills & jump to Skill Tree",
              "  experience     - Show OCSP training & internships",
              "  missions       - List Mission Archive labs & jump to Missions",
              "  education      - Show B.Tech CS & certifications",
              "  contact        - Display email, phone & social links",
              "  github         - Show & open GitHub profile (github.com/a24pm)",
              "  linkedin       - Show & open LinkedIn profile (linkedin.com/in/amalpm)",
              "  resume         - Trigger Resume PDF download",
              "  mode <name>    - Switch mode (explorer | mission | recruiter)",
              "  clear          - Clear terminal output",
              "  exit           - Close terminal"
            ].join("\n")
          );
          break;

        case "whoami":
          this.appendLine(`${data.profile.name} — ${data.profile.role} (${data.profile.location})`);
          this.appendLine(data.profile.availability);
          break;

        case "about":
          this.appendLine(data.profile.summary);
          this.appendNavButton("Player Profile", "profile");
          break;

        case "skills": {
          const grouped = {
            Networking: data.skills.filter((s) => s.groupLabel === "Networking").map((s) => s.name),
            "Security Tools": data.skills.filter((s) => s.groupLabel === "Security Tools").map((s) => s.name),
            "Active Directory & Concepts": data.skills
              .filter((s) => s.category === "ad" || s.groupLabel === "Security Concepts")
              .map((s) => s.name),
            "Operating Systems": data.skills.filter((s) => s.groupLabel === "Operating Systems").map((s) => s.name)
          };
          Object.entries(grouped).forEach(([k, vals]) => {
            this.appendLine(`[${k}] ${vals.join(", ")}`);
          });
          this.appendNavButton("Interactive Skill Tree", "skills");
          break;
        }

        case "experience":
          data.training.forEach((t) => {
            this.appendLine(`* ${t.role} — ${t.organization} (${t.period} | ${t.duration})`);
          });
          data.internships.forEach((i) => {
            this.appendLine(`* ${i.role} — ${i.organization} (${i.period} | ${i.mode})`);
          });
          this.appendNavButton("Training & Internships", "training");
          break;

        case "missions":
          data.missions.forEach((m) => {
            this.appendLine(`${m.code}: ${m.title} [${m.environment}]`);
          });
          this.appendNavButton("Mission Archive", "missions");
          break;

        case "education":
          this.appendLine(
            `${data.education.degree}\n${data.education.institution}\n${data.education.university}\n${data.education.duration} | CGPA: ${data.education.cgpa}`
          );
          this.appendLine("\nCertifications & Learning:");
          data.certifications.forEach((c) => {
            this.appendLine(`  - ${c.title} (${c.issuer}) — ${c.status}`);
          });
          this.appendNavButton("Education & Certifications", "education");
          break;

        case "certifications":
          data.certifications.forEach((c) => {
            this.appendLine(`- ${c.title} | ${c.issuer} | Status: ${c.status}`);
          });
          this.appendNavButton("Education & Certifications", "education");
          break;

        case "contact":
          this.appendLine(
            `Email:    ${data.profile.email}\nPhone:    ${data.profile.phone}\nLinkedIn: ${data.profile.linkedin}\nGitHub:   ${data.profile.github}`
          );
          this.appendNavButton("Contact & Resume", "contact");
          break;

        case "github":
          this.appendLine(`Opening GitHub: ${data.profile.github}`);
          window.open(data.profile.github, "_blank", "noopener,noreferrer");
          break;

        case "linkedin":
          this.appendLine(`Opening LinkedIn: ${data.profile.linkedin}`);
          window.open(data.profile.linkedin, "_blank", "noopener,noreferrer");
          break;

        case "resume": {
          const btn = document.querySelector(".js-resume-download");
          if (btn) btn.click();
          this.appendLine(`Attempting download: ${data.profile.resumePath}`);
          break;
        }

        case "mode":
          if (["explorer", "mission", "recruiter"].includes(arg)) {
            if (this.onModeChange) this.onModeChange(arg);
            this.appendLine(`Switched interface mode to: ${arg.toUpperCase()}`);
            if (arg === "recruiter") this.close();
          } else {
            this.appendLine("Usage: mode <explorer|mission|recruiter>", "term-line--err");
          }
          break;

        case "clear":
          this.output.innerHTML = "";
          break;

        case "exit":
        case "quit":
          this.close();
          break;

        // Hidden Easter Egg Commands
        case "sudo":
          this.appendLine(
            "[EASTER EGG] Nice try! In authorized labs, least privilege rules apply. Read-only portfolio session remains active.",
            "term-line--egg"
          );
          this._unlockEgg("term_sudo", "Executed 'sudo' inside the portfolio terminal.");
          break;

        case "nmap":
          this.appendLine(
            "[EASTER EGG] Starting simulated portfolio scan...\nPORT     STATE  SERVICE\n443/tcp  open   https (AMAL_PM_PORTFOLIO)\n389/tcp  lab    ldap-enumeration-notes\n445/tcp  lab    smb-share-practice",
            "term-line--egg"
          );
          this._unlockEgg("term_nmap", "Ran simulated 'nmap' Easter egg command.");
          break;

        case "asrep":
          this.appendLine(
            "[EASTER EGG] Kerberos note: AS-REP Roasting targets accounts without Kerberos pre-authentication — practiced strictly in controlled OCSP training labs.",
            "term-line--egg"
          );
          this._unlockEgg("term_asrep", "Discovered secret 'asrep' Kerberos note.");
          break;

        case "coffee":
        case "matrix":
        case "hack":
          this.appendLine(
            "[EASTER EGG] Packet stream stable. Remember: always test strictly within authorized scope!",
            "term-line--egg"
          );
          this._unlockEgg("term_secret", `Unlocked hidden '${cmd}' terminal Easter egg.`);
          break;

        default:
          this.appendLine(
            `Command not found: '${cmd}'. Only portfolio-related commands are supported. Type 'help' for the command list.`,
            "term-line--err"
          );
      }
    }

    _unlockEgg(id, msg) {
      if (window.CYBEROPS_PROGRESSION) {
        window.CYBEROPS_PROGRESSION.unlockEasterEgg(id, msg);
      }
    }
  }

  window.CYBEROPS_TERMINAL = TerminalController;
})();
