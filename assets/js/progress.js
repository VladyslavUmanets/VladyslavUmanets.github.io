(function () {
  "use strict";

  const STORAGE_KEY = "hellspace_lw12_skills_v1";

  // Initial array of skills (6 skills, 20-80 XP each, total = 330 XP)
  const INITIAL_SKILLS = [
    { id: 1, name: "Python & AI Workflows", status: "Planned", xp: 55 },
    { id: 2, name: "TypeScript Basics", status: "Planned", xp: 50 },
    { id: 3, name: "JavaScript DOM & Scripts", status: "In Progress", xp: 60 },
    { id: 4, name: "CSS Grid & Animations", status: "In Progress", xp: 45 },
    { id: 5, name: "HTML5 & Bootstrap", status: "Completed", xp: 60 },
    { id: 6, name: "Git & GitHub Pages", status: "Completed", xp: 60 }
  ];

  const STATUSES = ["Planned", "In Progress", "Completed"];

  let skills = [];

  // 1. Load skill states from Local Storage or fall back to initial array
  function loadSkills() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return INITIAL_SKILLS.map((item) => ({ ...item }));
      }
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return INITIAL_SKILLS.map((item) => ({ ...item }));
      }
      return parsed;
    } catch (e) {
      return INITIAL_SKILLS.map((item) => ({ ...item }));
    }
  }

  // 2. Save current skill states to Local Storage
  function saveSkills() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
    } catch (e) {
      // Ignore storage quota or private-mode errors
    }
  }

  // 3. Determine level, rank, and progress thresholds from total XP
  function getLevelInfo(totalXp) {
    if (totalXp >= 300) {
      return {
        level: 4,
        rank: "Professional",
        minXp: 300,
        nextXp: 500,
        isMaxLevel: true
      };
    }
    if (totalXp >= 150) {
      return {
        level: 3,
        rank: "Specialist",
        minXp: 150,
        nextXp: 300,
        isMaxLevel: false
      };
    }
    if (totalXp >= 50) {
      return {
        level: 2,
        rank: "Trainee",
        minXp: 50,
        nextXp: 150,
        isMaxLevel: false
      };
    }
    return {
      level: 1,
      rank: "Beginner",
      minXp: 0,
      nextXp: 50,
      isMaxLevel: false
    };
  }

  // 4. Recalculate total XP, level, rank, progress bar, and statistics
  function recalculateModule() {
    const completedSkills = skills.filter((s) => s.status === "Completed");
    const totalXp = completedSkills.reduce((sum, s) => sum + Number(s.xp || 0), 0);
    const levelInfo = getLevelInfo(totalXp);

    // Update Total XP, Current Level, and Rank cards
    const topValues = document.querySelectorAll(".competency-top-grid .comp-value");
    if (topValues.length >= 3) {
      topValues[0].textContent = `${totalXp} XP`;
      topValues[1].textContent = `Level ${levelInfo.level}`;
      topValues[2].textContent = levelInfo.rank;
    }

    // Update progress bar toward the next level
    const progressHeaderSpans = document.querySelectorAll(".comp-progress-header span");
    const progressBar = document.querySelector(".comp-progress-bar");

    let percentToNext = 0;
    if (levelInfo.isMaxLevel) {
      percentToNext = 100;
      if (progressHeaderSpans.length >= 2) {
        progressHeaderSpans[1].textContent = `100% (Max Level — ${totalXp} XP)`;
      }
    } else {
      const spanRange = levelInfo.nextXp - levelInfo.minXp;
      const currentInLevel = Math.max(0, totalXp - levelInfo.minXp);
      percentToNext = Math.min(100, Math.round((currentInLevel / spanRange) * 100));
      if (progressHeaderSpans.length >= 2) {
        progressHeaderSpans[1].textContent = `${percentToNext}% (${totalXp} / ${levelInfo.nextXp} XP)`;
      }
    }

    if (progressBar) {
      progressBar.style.width = `${percentToNext}%`;
    }

    // Update skill progress statistics
    const totalCount = skills.length;
    const completedCount = completedSkills.length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const statValues = document.querySelectorAll(".comp-stats-row .comp-stat-item strong");
    if (statValues.length >= 3) {
      statValues[0].textContent = String(totalCount);
      statValues[1].textContent = String(completedCount);
      statValues[2].textContent = `${completionRate}%`;
    }
  }

  // 5. Update a single skill's status, persist to Local Storage, and refresh UI
  function updateSkillStatus(skillId, newStatus) {
    const target = skills.find((s) => s.id === skillId);
    if (!target || !STATUSES.includes(newStatus)) return;

    target.status = newStatus;
    saveSkills();
    renderKanbanBoard();
    recalculateModule();
  }

  // Helper CSS class for status badge styling
  function getStatusBadgeClass(status) {
    if (status === "Completed") return "status-completed";
    if (status === "In Progress") return "status-in-progress";
    return "status-planned";
  }

  // 6. Dynamically render skill cards into Kanban columns
  function renderKanbanBoard() {
    const containers = {
      "Planned": document.getElementById("kanban-planned"),
      "In Progress": document.getElementById("kanban-in-progress"),
      "Completed": document.getElementById("kanban-completed")
    };

    const counts = {
      "Planned": document.getElementById("count-planned"),
      "In Progress": document.getElementById("count-in-progress"),
      "Completed": document.getElementById("count-completed")
    };

    STATUSES.forEach((st) => {
      if (containers[st]) containers[st].innerHTML = "";
      const listForStatus = skills.filter((s) => s.status === st);
      if (counts[st]) counts[st].textContent = String(listForStatus.length);
    });

    skills.forEach((skill) => {
      const colContainer = containers[skill.status];
      if (!colContainer) return;

      const card = document.createElement("div");
      card.className = "skill-item-card";

      const topRow = document.createElement("div");
      topRow.className = "skill-item-top";

      const title = document.createElement("h4");
      title.textContent = skill.name;

      const xpBadge = document.createElement("span");
      xpBadge.className = "skill-xp";
      xpBadge.textContent = `${skill.xp} XP`;

      topRow.appendChild(title);
      topRow.appendChild(xpBadge);

      const controlsRow = document.createElement("div");
      controlsRow.className = "skill-item-controls";

      const statusBadge = document.createElement("span");
      statusBadge.className = `skill-status ${getStatusBadgeClass(skill.status)}`;
      statusBadge.textContent = skill.status;

      const select = document.createElement("select");
      select.className = "skill-status-select";
      select.setAttribute("aria-label", `Change status for ${skill.name}`);

      STATUSES.forEach((st) => {
        const option = document.createElement("option");
        option.value = st;
        option.textContent = st;
        if (st === skill.status) {
          option.selected = true;
        }
        select.appendChild(option);
      });

      select.addEventListener("change", (e) => {
        updateSkillStatus(skill.id, e.target.value);
      });

      controlsRow.appendChild(statusBadge);
      controlsRow.appendChild(select);

      card.appendChild(topRow);
      card.appendChild(controlsRow);

      colContainer.appendChild(card);
    });
  }

  // Initialize module once the DOM is ready
  document.addEventListener("DOMContentLoaded", () => {
    skills = loadSkills();
    renderKanbanBoard();
    recalculateModule();
  });
})();