/* ==========================================================================
   CYBER//OPS — Interactive RPG Skill Tree & Unified Skills Renderer
   - Uses identical skill data for Skill Tree and Recruiter Mode matrix
   - SVG dynamic edge highlighting & animated flow
   - Category filtering, node inspector, related tool navigation
   - Zero fabricated proficiency levels
   ========================================================================== */

(function () {
  class SkillTreeController {
    constructor() {
      this.tabsEl = document.getElementById("skill-category-tabs");
      this.stageEl = document.getElementById("skill-tree-stage");
      this.svgEl = document.getElementById("skill-tree-svg");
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
    }

    init() {
      this.renderTabs();
      this.renderNodes();
      this.renderRecruiterMatrix();
      this.selectNode(this.selectedId, false);

      window.addEventListener("resize", () => {
        requestAnimationFrame(() => this.drawEdges());
      }, { passive: true });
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
      this.nodesEl.innerHTML = visible
        .map(
          (skill) => `
          <button
            type="button"
            class="skill-node"
            data-skill-id="${skill.id}"
          >
            <span class="skill-node__cat">${skill.groupLabel}</span>
            <span class="skill-node__name">${skill.name}</span>
          </button>`
        )
        .join("");

      this.nodesEl.querySelectorAll(".skill-node").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.selectNode(btn.dataset.skillId, true);
        });
      });

      this.applyNodeStates();
      requestAnimationFrame(() => this.drawEdges());
    }

    selectNode(skillId, recordProgress = true) {
      const skill = this.skills.find((s) => s.id === skillId);
      if (!skill) return;
      this.selectedId = skill.id;

      // If current filter hides the node, reset to 'all' so user can see it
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
      requestAnimationFrame(() => this.drawEdges());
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
        chip.addEventListener("click", () => {
          if (window.CYBEROPS_SOUND) window.CYBEROPS_SOUND.play("click");
          this.selectNode(rel.id, true);
        });
        this.inspectorRelated.appendChild(chip);
      });
    }

    applyNodeStates() {
      if (!this.nodesEl) return;
      const selected = this.skills.find((s) => s.id === this.selectedId);
      const connectedSet = new Set(selected ? selected.related : []);

      this.nodesEl.querySelectorAll(".skill-node").forEach((el) => {
        const id = el.dataset.skillId;
        el.classList.remove("is-selected", "is-connected", "is-dimmed");
        if (!selected) return;
        if (id === selected.id) {
          el.classList.add("is-selected");
        } else if (connectedSet.has(id)) {
          el.classList.add("is-connected");
        } else {
          el.classList.add("is-dimmed");
        }
      });
    }

    drawEdges() {
      if (!this.svgEl || !this.stageEl || !this.nodesEl) return;
      const stageRect = this.stageEl.getBoundingClientRect();
      if (stageRect.width === 0 || stageRect.height === 0) return;

      this.svgEl.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
      this.svgEl.innerHTML = "";

      const posMap = new Map();
      this.nodesEl.querySelectorAll(".skill-node").forEach((el) => {
        const r = el.getBoundingClientRect();
        posMap.set(el.dataset.skillId, {
          x: r.left - stageRect.left + r.width / 2,
          y: r.top - stageRect.top + r.height / 2
        });
      });

      const drawnPairs = new Set();
      this.getVisibleSkills().forEach((skill) => {
        const from = posMap.get(skill.id);
        if (!from) return;

        skill.related.forEach((relId) => {
          const to = posMap.get(relId);
          if (!to) return;
          const pairKey = [skill.id, relId].sort().join("--");
          if (drawnPairs.has(pairKey)) return;
          drawnPairs.add(pairKey);

          const isHighlighted = skill.id === this.selectedId || relId === this.selectedId;
          const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", from.x.toFixed(1));
          line.setAttribute("y1", from.y.toFixed(1));
          line.setAttribute("x2", to.x.toFixed(1));
          line.setAttribute("y2", to.y.toFixed(1));
          line.setAttribute("class", `skill-edge ${isHighlighted ? "is-connected" : ""}`);
          this.svgEl.appendChild(line);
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
