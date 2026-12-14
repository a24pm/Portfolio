/* ==========================================================================
   CYBER//OPS — 3D Interactive Skill Globe & Unified Skills Renderer
   - Fibonacci 3D spherical layout with wireframe meridian/latitude rings
   - Hover-to-select (mouseenter) + focus/click support
   - Pauses rotation when hovering a skill node so targeting is effortless
   - Uses identical skill data for Globe and Recruiter Mode matrix
   ========================================================================== */

(function () {
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  class SkillTreeController {
    constructor() {
      this.tabsEl = document.getElementById("skill-category-tabs");
      this.stageEl = document.getElementById("skill-tree-stage");
      this.canvasEl = document.getElementById("skill-globe-canvas");
      this.ctx = this.canvasEl ? this.canvasEl.getContext("2d") : null;
      this.nodesEl = document.getElementById("skill-tree-nodes");
      this.recruiterGridEl = document.getElementById("recruiter-skills-grid");

      this.inspectorTitle = document.getElementById("inspector-title");
      this.inspectorGroup = document.getElementById("inspector-group");
      this.inspectorDesc = document.getElementById("inspector-desc");
      this.inspectorRelated = document.getElementById("inspector-related-list");

      this.skills = window.CYBEROPS_DATA.skills;
      this.categories = window.CYBEROPS_DATA.skillCategories;
      this.activeCategory = "all";
      this.selectedId = "ad-enum";

      this.nodeItems = [];
      this.rotY = 0.35;
      this.rotX = 0.22;
      this.velY = 0.0032;
      this.velX = 0;
      this.isHoveringNode = false;
      this.isDragging = false;
      this.pulsePhase = 0;
      this.rafId = null;
      this.width = 640;
      this.height = 520;
    }

    init() {
      this.renderTabs();
      this.renderNodes();
      this.renderRecruiterMatrix();
      this.selectNode(this.selectedId, false);
      this.setupCanvas();
      this.bindStageEvents();
      this.startLoop();

      window.addEventListener(
        "resize",
        () => {
          this.setupCanvas();
          this.updateFrame(0);
        },
        { passive: true }
      );

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.stopLoop();
        else this.startLoop();
      });
    }

    setupCanvas() {
      if (!this.stageEl || !this.canvasEl || !this.ctx) return;
      const rect = this.stageEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      this.width = rect.width;
      this.height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvasEl.width = Math.floor(this.width * dpr);
      this.canvasEl.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    bindStageEvents() {
      if (!this.stageEl) return;

      this.stageEl.addEventListener(
        "mousemove",
        (e) => {
          if (this.isHoveringNode || prefersReducedMotion()) return;
          const rect = this.stageEl.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          this.velY = nx * 0.014;
          this.velX = -ny * 0.009;
        },
        { passive: true }
      );

      this.stageEl.addEventListener("mouseleave", () => {
        this.isHoveringNode = false;
        this.velY = 0.0032;
        this.velX = 0;
      });
    }

    renderTabs() {
      if (!this.tabsEl) return;
      this.tabsEl.innerHTML = this.categories
        .map(
          (cat) => `
          <button
            type="button"
            role="tab"
            class="skill-tab-btn ${cat.id === this.activeCategory ? "is-active" : ""}"
            data-skill-cat="${cat.id}"
            aria-selected="${cat.id === this.activeCategory}"
          >
            ${cat.label}
          </button>`
        )
        .join("");

      this.tabsEl.querySelectorAll("[data-skill-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeCategory = btn.dataset.skillCat;
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.renderTabs();
          this.renderNodes();
          const firstInCat = this.getVisibleSkills()[0];
          if (firstInCat) {
            this.selectNode(firstInCat.id, false);
          }
          this.updateFrame(0);
        });
      });
    }

    getVisibleSkills() {
      if (this.activeCategory === "all") return this.skills;
      return this.skills.filter((s) => s.category === this.activeCategory);
    }

    renderNodes() {
      if (!this.nodesEl) return;
      const visible = this.getVisibleSkills();
      const count = visible.length;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      this.nodesEl.innerHTML = "";
      this.nodeItems = visible.map((skill, i) => {
        // Fibonacci lattice point on unit sphere
        const y = count === 1 ? 0 : 1 - ((i + 0.5) / count) * 2;
        const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        const x = Math.cos(theta) * radiusAtY;
        const z = Math.sin(theta) * radiusAtY;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "skill-node";
        btn.dataset.skillId = skill.id;
        btn.innerHTML = `
          <span class="skill-node__cat">${skill.groupLabel}</span>
          <span class="skill-node__name">${skill.name}</span>
        `;

        // Hover-to-select immediately selects the node under the cursor
        btn.addEventListener("mouseenter", () => {
          this.isHoveringNode = true;
          if (this.selectedId !== skill.id) {
            if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
            this.selectNode(skill.id, true);
          }
        });

        btn.addEventListener("mouseleave", () => {
          this.isHoveringNode = false;
        });

        btn.addEventListener("focus", () => {
          this.selectNode(skill.id, true);
        });

        btn.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.selectNode(skill.id, true);
        });

        this.nodesEl.appendChild(btn);
        return { skill, el: btn, x0: x, y0: y, z0: z, sx: 0, sy: 0, sz: 0 };
      });

      this.applyNodeStates();
    }

    selectNode(skillId, recordProgress = true) {
      const skill = this.skills.find((s) => s.id === skillId);
      if (!skill) return;
      this.selectedId = skill.id;

      if (this.activeCategory !== "all" && skill.category !== this.activeCategory) {
        this.activeCategory = "all";
        this.renderTabs();
        this.renderNodes();
      }

      if (recordProgress && window.CYBEROPS_PROGRESSION) {
        window.CYBEROPS_PROGRESSION.inspectSkill(skill);
      }

      this.updateInspector(skill);
      this.applyNodeStates();
      this.updateFrame(0);
    }

    updateInspector(skill) {
      if (!this.inspectorTitle) return;
      this.inspectorTitle.textContent = skill.name;
      this.inspectorGroup.textContent = skill.groupLabel.toUpperCase();
      this.inspectorDesc.textContent = skill.description;

      this.inspectorRelated.innerHTML = "";
      skill.related.forEach((relId) => {
        const rel = this.skills.find((s) => s.id === relId);
        if (!rel) return;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "related-chip-btn";
        chip.textContent = rel.name;
        chip.addEventListener("mouseenter", () => {
          this.selectNode(rel.id, true);
        });
        chip.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.selectNode(rel.id, true);
        });
        this.inspectorRelated.appendChild(chip);
      });
    }

    applyNodeStates() {
      const selected = this.skills.find((s) => s.id === this.selectedId);
      const connectedSet = new Set(selected ? selected.related : []);

      this.nodeItems.forEach(({ skill, el }) => {
        el.classList.remove("is-selected", "is-connected", "is-dimmed");
        if (!selected) return;
        if (skill.id === selected.id) {
          el.classList.add("is-selected");
        } else if (connectedSet.has(skill.id)) {
          el.classList.add("is-connected");
        } else {
          el.classList.add("is-dimmed");
        }
      });
    }

    startLoop() {
      if (this.rafId) return;
      if (prefersReducedMotion()) {
        this.updateFrame(0);
        return;
      }
      const tick = () => {
        if (document.documentElement.dataset.mode === "recruiter") {
          this.rafId = null;
          return;
        }
        if (!this.isHoveringNode) {
          this.rotY += this.velY;
          this.rotX = Math.max(-0.55, Math.min(0.55, this.rotX + this.velX));
        }
        this.pulsePhase = (this.pulsePhase + 0.04) % (Math.PI * 2);
        this.updateFrame(this.pulsePhase);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    /* Called on resize / mode restore from app.js */
    drawEdges() {
      this.setupCanvas();
      this.updateFrame(this.pulsePhase);
      if (!this.rafId && document.documentElement.dataset.mode !== "recruiter") {
        this.startLoop();
      }
    }

    _projectPoint(x0, y0, z0, cx, cy, radius) {
      const cosY = Math.cos(this.rotY);
      const sinY = Math.sin(this.rotY);
      const x1 = x0 * cosY - z0 * sinY;
      const z1 = z0 * cosY + x0 * sinY;

      const cosX = Math.cos(this.rotX);
      const sinX = Math.sin(this.rotX);
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = z1 * cosX + y0 * sinX;

      const perspective = 2.6 / (2.6 - z2 * 0.65);
      return {
        sx: cx + x1 * radius * perspective,
        sy: cy + y2 * radius * perspective,
        sz: z2,
        scale: 0.72 + ((z2 + 1) / 2) * 0.36
      };
    }

    updateFrame(pulse) {
      if (!this.stageEl || this.width <= 0 || this.height <= 0) return;
      const cx = this.width / 2;
      const cy = this.height / 2 - 8;
      const radius = Math.min(this.width, this.height) * 0.36;

      // Project all nodes
      const selected = this.skills.find((s) => s.id === this.selectedId);
      const connectedSet = new Set(selected ? selected.related : []);
      const posById = new Map();

      this.nodeItems.forEach((item) => {
        const p = this._projectPoint(item.x0, item.y0, item.z0, cx, cy, radius);
        item.sx = p.sx;
        item.sy = p.sy;
        item.sz = p.sz;
        posById.set(item.skill.id, p);

        const isFocus = item.skill.id === this.selectedId || connectedSet.has(item.skill.id);
        const depthAlpha = 0.42 + ((p.sz + 1) / 2) * 0.58;
        const finalAlpha = item.skill.id === this.selectedId ? 1 : isFocus ? Math.max(0.88, depthAlpha) : depthAlpha * 0.72;
        const scale = item.skill.id === this.selectedId ? Math.max(1.06, p.scale * 1.08) : p.scale;
        const zOrder = item.skill.id === this.selectedId ? 120 : Math.round((p.sz + 1) * 40);

        item.el.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        item.el.style.opacity = finalAlpha.toFixed(2);
        item.el.style.zIndex = String(zOrder);
      });

      this._drawGlobeCanvas(cx, cy, radius, posById, selected, pulse);
    }

    _drawGlobeCanvas(cx, cy, radius, posById, selected, pulse) {
      const ctx = this.ctx;
      if (!ctx) return;

      ctx.clearRect(0, 0, this.width, this.height);

      // Ambient purple sphere core
      const coreGrad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.15);
      coreGrad.addColorStop(0, "rgba(192, 72, 255, 0.16)");
      coreGrad.addColorStop(0.65, "rgba(88, 28, 135, 0.08)");
      coreGrad.addColorStop(1, "rgba(4, 1, 8, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Outer sphere boundary & subtle orbital ring
      ctx.strokeStyle = "rgba(217, 107, 255, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(168, 85, 247, 0.14)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wireframe latitude & longitude arcs
      ctx.strokeStyle = "rgba(192, 132, 252, 0.11)";
      ctx.lineWidth = 1;
      [-0.55, 0, 0.55].forEach((lat) => {
        const ringR = Math.sqrt(1 - lat * lat) * radius;
        const pCenter = this._projectPoint(0, lat, 0, cx, cy, radius);
        ctx.beginPath();
        ctx.ellipse(pCenter.sx, pCenter.sy, ringR, Math.max(6, ringR * Math.abs(Math.sin(this.rotX)) + 8), 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      for (let m = 0; m < 4; m++) {
        const angle = (m * Math.PI) / 4 + this.rotY;
        const rx = Math.abs(Math.cos(angle)) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(4, rx), radius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Passive constellation edges
      const drawn = new Set();
      this.nodeItems.forEach(({ skill }) => {
        const from = posById.get(skill.id);
        if (!from) return;
        skill.related.forEach((relId) => {
          const to = posById.get(relId);
          if (!to) return;
          const key = [skill.id, relId].sort().join("--");
          if (drawn.has(key)) return;
          drawn.add(key);

          const isActiveEdge = selected && (skill.id === selected.id || relId === selected.id);
          if (isActiveEdge) return;

          ctx.strokeStyle = "rgba(168, 85, 247, 0.15)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(from.sx, from.sy);
          ctx.lineTo(to.sx, to.sy);
          ctx.stroke();
        });
      });

      // Highlighted glowing edges for hovered/selected node
      if (selected) {
        const from = posById.get(selected.id);
        if (from) {
          selected.related.forEach((relId) => {
            const to = posById.get(relId);
            if (!to) return;

            ctx.save();
            ctx.strokeStyle = "rgba(240, 171, 252, 0.85)";
            ctx.lineWidth = 2.1;
            ctx.shadowColor = "rgba(217, 107, 255, 0.8)";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(from.sx, from.sy);
            ctx.lineTo(to.sx, to.sy);
            ctx.stroke();

            // Traveling energy pulse along connection
            const t = (Math.sin(pulse) + 1) / 2;
            const px = from.sx + (to.sx - from.sx) * t;
            const py = from.sy + (to.sy - from.sy) * t;
            ctx.fillStyle = "#f5d0fe";
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
        }
      }
    }

    renderRecruiterMatrix() {
      if (!this.recruiterGridEl) return;
      const groups = [
        {
          title: "Security Tools",
          items: this.skills.filter((s) => s.groupLabel === "Security Tools")
        },
        {
          title: "Security Concepts",
          items: this.skills.filter((s) => s.groupLabel === "Security Concepts" || s.category === "ad")
        },
        {
          title: "Networking",
          items: this.skills.filter((s) => s.groupLabel === "Networking")
        },
        {
          title: "Operating Systems",
          items: this.skills.filter((s) => s.groupLabel === "Operating Systems")
        }
      ];

      this.recruiterGridEl.innerHTML = groups
        .map(
          (g) => `
          <div class="skill-group-card">
            <h3>${g.title}</h3>
            <div class="skill-tags">
              ${g.items.map((item) => `<span class="skill-tag">${item.name}</span>`).join("")}
            </div>
          </div>`
        )
        .join("");
    }
  }

  window.CYBEROPS_SKILL_TREE = new SkillTreeController();
})();
