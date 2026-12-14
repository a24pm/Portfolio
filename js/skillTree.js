/* ==========================================================================
   CYBER//OPS — Solid 3D Interactive Skill Globe & Unified Skills Renderer
   - Solid opaque 3D shaded sphere (non-passthrough: back hemisphere occluded)
   - Drag-to-rotate (mouse & touch) with inertial coasting + gentle auto-spin
   - Hover-to-select (mouseenter) on any visible front-hemisphere skill node
   - Clicking/hovering Connected Technologies smoothly rotates node to front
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
      this.profGridEl = document.getElementById("skill-proficiency-grid");
      this.profFilterBtns = document.querySelectorAll("[data-prof-filter]");
      this.recruiterGridEl = document.getElementById("recruiter-skills-grid");

      this.inspectorTitle = document.getElementById("inspector-title");
      this.inspectorGroup = document.getElementById("inspector-group");
      this.inspectorDesc = document.getElementById("inspector-desc");
      this.inspectorRelated = document.getElementById("inspector-related-list");

      this.skills = window.CYBEROPS_DATA.skills;
      this.proficiencies = window.CYBEROPS_DATA.skillProficiencies || [];
      this.categories = window.CYBEROPS_DATA.skillCategories;
      this.activeCategory = "all";
      this.activeProfFilter = "all";
      this.selectedId = "ad-enum";

      this.nodeItems = [];
      this.rotY = 0.35;
      this.rotX = 0.18;
      this.autoSpinY = 0.0024;
      this.inertiaY = 0;
      this.inertiaX = 0;
      this.targetRotY = null;
      this.targetRotX = null;

      this.isHoveringNode = false;
      this.isDragging = false;
      this.dragMoved = false;
      this.lastPointerX = 0;
      this.lastPointerY = 0;
      this.pulsePhase = 0;
      this.rafId = null;
      this.width = 720;
      this.height = 640;
    }

    init() {
      this.renderTabs();
      this.renderNodes();
      this.renderProficiencies();
      this.bindProficiencyFilters();
      this.renderRecruiterMatrix();
      this.selectNode(this.selectedId, false);
      this.setupCanvas();
      this.bindStageEvents();
      this.focusNodeToFront(this.selectedId, true);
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

      this.stageEl.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        this.isDragging = true;
        this.dragMoved = false;
        this.targetRotY = null;
        this.targetRotX = null;
        this.inertiaY = 0;
        this.inertiaX = 0;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        this.stageEl.classList.add("is-dragging");
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        if (Math.hypot(dx, dy) > 2) this.dragMoved = true;

        this.rotY += dx * 0.0065;
        this.rotX = Math.max(-1.05, Math.min(1.05, this.rotX + dy * 0.0065));
        this.inertiaY = dx * 0.0032;
        this.inertiaX = dy * 0.0024;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      });

      const endDrag = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.stageEl.classList.remove("is-dragging");
      };

      window.addEventListener("pointerup", endDrag);
      window.addEventListener("pointercancel", endDrag);

      this.stageEl.addEventListener("mouseleave", () => {
        this.isHoveringNode = false;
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
            this.focusNodeToFront(firstInCat.id);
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

        // Hover-to-select immediately selects visible front-hemisphere nodes
        btn.addEventListener("mouseenter", () => {
          if (this.isDragging) return;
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

        btn.addEventListener("click", (e) => {
          if (this.dragMoved) {
            e.preventDefault();
            return;
          }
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
      this.updateFrame(this.pulsePhase);
    }

    /* Smoothly rotates the globe so the given skill moves onto the front face */
    focusNodeToFront(skillId, immediate = false) {
      const item = this.nodeItems.find((n) => n.skill.id === skillId);
      if (!item) return;

      // Desired rotY brings (x0, z0) to front (+Z) -> x1 = 0, z1 > 0
      const targetY = Math.atan2(item.x0, item.z0);
      const targetX = Math.max(-0.85, Math.min(0.85, Math.asin(Math.max(-1, Math.min(1, item.y0)))));

      if (immediate || prefersReducedMotion()) {
        this.rotY = targetY;
        this.rotX = targetX;
        this.updateFrame(0);
      } else {
        this.targetRotY = targetY;
        this.targetRotX = targetX;
      }
    }

    updateInspector(skill) {
      if (!this.inspectorTitle) return;
      this.inspectorTitle.textContent = skill.name;
      const prof = this.proficiencies.find((p) => p.id === skill.id);
      this.inspectorGroup.textContent = prof
        ? `${skill.groupLabel.toUpperCase()} · ${prof.level.toUpperCase()}`
        : skill.groupLabel.toUpperCase();
      this.inspectorDesc.textContent = skill.description;

      this.inspectorRelated.innerHTML = "";
      skill.related.forEach((relId) => {
        const rel = this.skills.find((s) => s.id === relId);
        if (!rel) return;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "related-chip-btn";
        chip.textContent = rel.name;
        chip.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.selectNode(rel.id, true);
          this.focusNodeToFront(rel.id);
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

        if (!this.isDragging) {
          if (this.targetRotY !== null && this.targetRotX !== null) {
            // Smooth shortest-angle ease toward target node
            const diffY = Math.atan2(Math.sin(this.targetRotY - this.rotY), Math.cos(this.targetRotY - this.rotY));
            const diffX = this.targetRotX - this.rotX;
            this.rotY += diffY * 0.12;
            this.rotX += diffX * 0.12;
            if (Math.abs(diffY) < 0.01 && Math.abs(diffX) < 0.01) {
              this.targetRotY = null;
              this.targetRotX = null;
            }
          } else if (!this.isHoveringNode) {
            // Apply drag inertia decay + gentle idle spin
            this.rotY += this.autoSpinY + this.inertiaY;
            this.rotX = Math.max(-1.05, Math.min(1.05, this.rotX + this.inertiaX));
            this.inertiaY *= 0.93;
            this.inertiaX *= 0.93;
          }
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

      // Orthographic-like mild perspective so pins sit cleanly on the solid sphere silhouette
      const perspective = 1 / (1 - z2 * 0.12);
      return {
        sx: cx + x1 * radius * perspective,
        sy: cy + y2 * radius * perspective,
        sz: z2,
        scale: 0.84 + Math.max(0, z2) * 0.24
      };
    }

    updateFrame(pulse) {
      if (!this.stageEl || this.width <= 0 || this.height <= 0) return;
      const cx = this.width / 2;
      const cy = this.height / 2 - 12;
      const radius = Math.min(this.width, this.height) * 0.42;

      const selected = this.skills.find((s) => s.id === this.selectedId);
      const connectedSet = new Set(selected ? selected.related : []);
      const posById = new Map();

      this.nodeItems.forEach((item) => {
        const p = this._projectPoint(item.x0, item.y0, item.z0, cx, cy, radius);
        item.sx = p.sx;
        item.sy = p.sy;
        item.sz = p.sz;
        posById.set(item.skill.id, p);

        // Solid globe occlusion: hide back-hemisphere nodes completely so there is NO passthrough
        if (p.sz < -0.05) {
          item.el.style.opacity = "0";
          item.el.style.pointerEvents = "none";
          item.el.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(0.72)`;
          item.el.style.zIndex = "0";
          return;
        }

        // Smooth fade near the horizon limb (-0.05 .. +0.18)
        const horizonFade = p.sz < 0.18 ? (p.sz + 0.05) / 0.23 : 1;
        const isFocus = item.skill.id === this.selectedId || connectedSet.has(item.skill.id);
        const finalAlpha = Math.max(0.15, horizonFade * (isFocus ? 1 : 0.94));
        const scale = item.skill.id === this.selectedId ? Math.max(1.06, p.scale * 1.06) : p.scale;
        const zOrder = item.skill.id === this.selectedId ? 140 : Math.round((p.sz + 1) * 50);

        item.el.style.pointerEvents = horizonFade > 0.25 ? "auto" : "none";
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

      // Outer atmospheric purple halo behind the solid globe
      const haloGrad = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.18);
      haloGrad.addColorStop(0, "rgba(217, 107, 255, 0.22)");
      haloGrad.addColorStop(1, "rgba(4, 1, 8, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // SOLID OPAQUE 3D SPHERE BODY (prevents passthrough)
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.34,
        cy - radius * 0.34,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, "#2f1155");
      sphereGrad.addColorStop(0.42, "#150629");
      sphereGrad.addColorStop(0.78, "#090213");
      sphereGrad.addColorStop(1, "#020005");

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Clip grid lines & surface arcs strictly inside the solid front hemisphere
      ctx.clip();

      // Draw ONLY front-hemisphere latitude & longitude lines (z >= 0)
      ctx.strokeStyle = "rgba(192, 132, 252, 0.17)";
      ctx.lineWidth = 1;

      const latSteps = [-0.6, -0.3, 0, 0.3, 0.6];
      latSteps.forEach((lat) => {
        const ringR = Math.sqrt(1 - lat * lat);
        this._strokeFrontCurve(ctx, 44, (t) => {
          const theta = t * Math.PI * 2;
          return this._projectPoint(Math.cos(theta) * ringR, lat, Math.sin(theta) * ringR, cx, cy, radius);
        });
      });

      for (let m = 0; m < 6; m++) {
        const lon = (m * Math.PI) / 6;
        this._strokeFrontCurve(ctx, 44, (t) => {
          const phi = t * Math.PI * 2;
          const x = Math.cos(phi) * Math.cos(lon);
          const y = Math.sin(phi);
          const z = Math.cos(phi) * Math.sin(lon);
          return this._projectPoint(x, y, z, cx, cy, radius);
        });
      }

      // Passive front-hemisphere constellation links
      const drawn = new Set();
      this.nodeItems.forEach(({ skill }) => {
        const from = posById.get(skill.id);
        if (!from || from.sz < 0) return;
        skill.related.forEach((relId) => {
          const to = posById.get(relId);
          if (!to || to.sz < 0) return;
          const key = [skill.id, relId].sort().join("--");
          if (drawn.has(key)) return;
          drawn.add(key);

          const isActiveEdge = selected && (skill.id === selected.id || relId === selected.id);
          if (isActiveEdge) return;

          ctx.strokeStyle = "rgba(192, 132, 252, 0.22)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(from.sx, from.sy);
          ctx.lineTo(to.sx, to.sy);
          ctx.stroke();
        });
      });

      // Highlighted glowing edges on the front hemisphere for hovered/selected node
      if (selected) {
        const from = posById.get(selected.id);
        if (from && from.sz >= -0.05) {
          selected.related.forEach((relId) => {
            const to = posById.get(relId);
            if (!to || to.sz < -0.05) return;

            ctx.save();
            ctx.strokeStyle = "rgba(240, 171, 252, 0.9)";
            ctx.lineWidth = 2.2;
            ctx.shadowColor = "rgba(217, 107, 255, 0.85)";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(from.sx, from.sy);
            ctx.lineTo(to.sx, to.sy);
            ctx.stroke();

            const t = (Math.sin(pulse) + 1) / 2;
            const px = from.sx + (to.sx - from.sx) * t;
            const py = from.sy + (to.sy - from.sy) * t;
            ctx.fillStyle = "#fae8ff";
            ctx.beginPath();
            ctx.arc(px, py, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
        }
      }

      ctx.restore();

      // Crisp specular rim on outer globe edge
      ctx.strokeStyle = "rgba(217, 107, 255, 0.48)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    _strokeFrontCurve(ctx, segments, pointAt) {
      let drawing = false;
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const p = pointAt(i / segments);
        if (p.sz >= 0) {
          if (!drawing) {
            ctx.moveTo(p.sx, p.sy);
            drawing = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }

    bindProficiencyFilters() {
      if (!this.profFilterBtns) return;
      this.profFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeProfFilter = btn.dataset.profFilter || "all";
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.profFilterBtns.forEach((b) =>
            b.classList.toggle("is-active", b.dataset.profFilter === this.activeProfFilter)
          );
          this.renderProficiencies();
        });
      });
    }

    renderProficiencies() {
      if (!this.profGridEl) return;
      const items =
        this.activeProfFilter === "all"
          ? this.proficiencies
          : this.proficiencies.filter((p) => p.level === this.activeProfFilter);

      this.profGridEl.innerHTML = items
        .map(
          (item) => `
          <div class="proficiency-item" data-prof-skill="${item.id}" role="button" tabindex="0" aria-label="${item.name}: ${item.level}">
            <div class="proficiency-item__top">
              <span class="proficiency-item__name">
                <span class="proficiency-dot" aria-hidden="true"></span>
                <span>${item.name}</span>
              </span>
              <span class="proficiency-level proficiency-level--${item.level.toLowerCase()}">
                ${item.level}
              </span>
            </div>
            <div class="proficiency-track" aria-hidden="true">
              <div class="proficiency-fill" style="width: ${item.fillPct}%">
                <span class="proficiency-thumb"></span>
              </div>
            </div>
          </div>`
        )
        .join("");

      this.profGridEl.querySelectorAll("[data-prof-skill]").forEach((row) => {
        const activate = () => {
          const id = row.dataset.profSkill;
          this.selectNode(id, true);
          this.focusNodeToFront(id);
        };
        row.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          activate();
        });
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        });
      });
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
