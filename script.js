/****************************
 * Job Database
 ****************************/
const jobDatabase = [
    { id: 1, title: 'Agricultural Technician', location: 'Rural', requiredSkills: ['Farming', 'Soil Analysis'] },
    { id: 2, title: 'IT Support Technician', location: 'Urban', requiredSkills: ['Computer Basics', 'Troubleshooting'] },
    { id: 3, title: 'Equipment Operator', location: 'Rural', requiredSkills: ['Machine Operation', 'Equipment Maintenance'] },
    { id: 4, title: 'Rural Healthcare Assistant', location: 'Rural', requiredSkills: ['First Aid', 'Patient Care'] },
    { id: 5, title: 'Digital Marketing Assistant', location: 'Urban', requiredSkills: ['Social Media', 'Content Creation'] },
    { id: 6, title: 'Solar Technician', location: 'Rural', requiredSkills: ['Electrical Basics', 'Panel Maintenance'] }
];

/****************************
 * Storage Keys
 ****************************/
const STORAGE_KEYS = {
    USERS: 'jrs_users_v1',
    THEME: 'jrs_theme_v1'
};

/****************************
 * Load/Save Users
 ****************************/
function loadUsers() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

/****************************
 * Theme handling
 ****************************/
function saveTheme(t) {
    localStorage.setItem(STORAGE_KEYS.THEME, t);
}

function loadTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "light";
}

/****************************
 * DOM Elements
 ****************************/
const skillsListEl = document.getElementById("skillsList");
const addSkillBtn = document.getElementById("addSkillBtn");
const saveProfileBtn = document.getElementById("saveProfileBtn");
const profilesList = document.getElementById("profilesList");
const clearAllBtn = document.getElementById("clearAllBtn");
const jobSearch = document.getElementById("jobSearch");
const filterLocation = document.getElementById("filterLocation");
const resetFilters = document.getElementById("resetFilters");
const jobsListEl = document.getElementById("jobsList");
const recommendBtn = document.getElementById("recommendBtn");
const recommendationsList = document.getElementById("recommendationsList");
const recInfo = document.getElementById("recInfo");
const exportBtn = document.getElementById("exportBtn"); // removed from UI
const themeToggle = document.getElementById("themeToggle");

/****************************
 * State
 ****************************/
let users = loadUsers();
let currentUser = null;

/****************************
 * Toast Notification
 ****************************/
function showToast(message, type = "info", ms = 2500) {
    const wrap = document.getElementById("toastWrap");
    const t = document.createElement("div");
    t.className = `toast px-4 py-2 rounded-lg glass shadow-lg text-sm flex items-center gap-3`;

    t.innerHTML = `
    <div class="w-2 h-2 rounded-full ${type === 'success'
      ? 'bg-green-500'
      : type === 'error'
      ? 'bg-red-500'
      : 'bg-indigo-500'}"></div>
    <div>${message}</div>
  `;

    wrap.appendChild(t);

    requestAnimationFrame(() => {
        t.style.opacity = "1";
        t.style.transform = "translateY(0)";
    });

    setTimeout(() => {
        t.style.opacity = "0";
        t.style.transform = "translateY(12px)";
        setTimeout(() => wrap.removeChild(t), 350);
    }, ms);
}

/****************************
 * Skill Input
 ****************************/
const SUGGESTIONS = [
    'Farming', 'Soil Analysis', 'Machine Operation', 'Equipment Maintenance',
    'First Aid', 'Patient Care', 'Computer Basics', 'Troubleshooting',
    'Social Media', 'Content Creation', 'Electrical Basics', 'Panel Maintenance',
    'Communication', 'Leadership', 'Problem Solving'
];

function createSkillField(name = "", prof = 5) {
    const container = document.createElement("div");
    container.className = "relative flex gap-2 items-center";

    const input = document.createElement("input");
    input.type = "text";
    input.value = name;
    input.placeholder = "Skill name";
    input.className = "input";

    const select = document.createElement("select");
    select.className = "input w-24";
    for (let i = 1; i <= 10; i++) {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = i;
        select.appendChild(opt);
    }
    select.value = prof;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "✕";
    removeBtn.className = "text-red-500 text-sm px-2 py-1";

    // AI-like suggestions
    const sugBox = document.createElement("div");
    sugBox.className =
        "absolute left-0 top-full mt-1 w-full bg-white border rounded-md shadow-md z-20 hidden max-h-40 overflow-auto";

    input.addEventListener("input", () => {
        const q = input.value.toLowerCase();
        if (!q) {
            sugBox.classList.add("hidden");
            return;
        }
        const matches = SUGGESTIONS.filter((s) =>
            s.toLowerCase().includes(q)
        ).slice(0, 8);

        sugBox.innerHTML = matches
            .map((m) => `<div class="px-3 py-2 text-sm cursor-pointer hover:bg-gray-100">${m}</div>`)
            .join("");

        sugBox.classList.toggle("hidden", matches.length === 0);

        Array.from(sugBox.children).forEach((item) =>
            item.addEventListener("click", () => {
                input.value = item.textContent;
                sugBox.classList.add("hidden");
            })
        );
    });

    removeBtn.addEventListener("click", () => container.remove());

    container.appendChild(input);
    container.appendChild(select);
    container.appendChild(removeBtn);
    container.appendChild(sugBox);

    skillsListEl.appendChild(container);
}

/****************************
 * Profile Management
 ****************************/
function renderProfilesList() {
    profilesList.innerHTML = "";

    if (users.length === 0) {
        profilesList.innerHTML = `<div class="text-sm text-gray-400">No profiles</div>`;
        return;
    }

    users.forEach((u) => {
        const row = document.createElement("div");
        row.className =
            "flex items-center justify-between p-2 rounded-md hover:bg-gray-100";

        row.innerHTML = `
      <div>
        <div class="text-sm font-medium">${u.name} (#${u.id})</div>
        <div class="text-xs text-gray-500">${u.location} • ${u.skills.length} skills</div>
      </div>
      <div class="flex gap-2">
        <button class="px-2 py-1 text-xs bg-indigo-600 text-white rounded" data-load="${u.id}">Load</button>
        <button class="px-2 py-1 text-xs bg-red-100 text-red-700 rounded" data-del="${u.id}">Del</button>
      </div>
    `;

        profilesList.appendChild(row);

        row.querySelector(`[data-load]`).onclick = () => {
            loadUserToForm(u.id);
            showToast("Profile Loaded", "success");
        };

        row.querySelector(`[data-del]`).onclick = () => {
            users = users.filter((x) => x.id !== u.id);
            saveUsers(users);
            renderProfilesList();
            showToast("Profile Deleted", "info");
        };
    });
}

function loadUserToForm(id) {
    const u = users.find((x) => x.id === id);
    if (!u) return;

    document.getElementById("userId").value = u.id;
    document.getElementById("userName").value = u.name;
    document.getElementById("userLocation").value = u.location;

    skillsListEl.innerHTML = "";
    u.skills.forEach((s) => createSkillField(s.name, s.proficiency));

    currentUser = u;
}

// Save user profile
saveProfileBtn.addEventListener("click", () => {
    const id = parseInt(document.getElementById("userId").value);
    const name = document.getElementById("userName").value.trim();
    const location = document.getElementById("userLocation").value;

    if (!id || !name) {
        showToast("User ID & Name required", "error");
        return;
    }

    const skills = Array.from(skillsListEl.children).map((div) => ({
        name: div.querySelector("input").value,
        proficiency: parseInt(div.querySelector("select").value)
    }));

    const user = { id, name, location, skills };
    const existing = users.findIndex((u) => u.id === id);

    if (existing >= 0) users[existing] = user;
    else users.push(user);

    saveUsers(users);
    renderProfilesList();

    currentUser = user;

    showToast("Profile Saved", "success");
});

clearAllBtn.addEventListener("click", () => {
    if (confirm("Clear all profiles?")) {
        users = [];
        saveUsers(users);
        renderProfilesList();
    }
});

/****************************
 * Job Listing + Search
 ****************************/
function jobMatchesFilter(job, q, loc) {
    if (loc !== "All" && job.location !== loc) return false;
    if (!q) return true;
    q = q.toLowerCase();

    return (
        job.title.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.toLowerCase().includes(q))
    );
}

function renderJobs() {
    const q = jobSearch.value.trim();
    const loc = filterLocation.value;

    jobsListEl.innerHTML = "";

    const filtered = jobDatabase.filter((j) =>
        jobMatchesFilter(j, q, loc)
    );

    if (!filtered.length) {
        jobsListEl.innerHTML =
            '<div class="text-sm text-gray-400">No jobs found</div>';
        return;
    }

    filtered.forEach((job) => {
                const card = document.createElement("div");
                card.className = "p-4 rounded-lg border bg-white card-hover";

                card.innerHTML = `
      <h4 class="font-semibold">${job.title}</h4>
      <p class="text-xs text-gray-500">${job.location}</p>
      <div class="mt-2 flex flex-wrap gap-2">
        ${job.requiredSkills
          .map(
            (s) =>
              `<span class="px-2 py-1 text-xs bg-gray-100 rounded">${s}</span>`
          )
          .join("")}
      </div>
    `;

    jobsListEl.appendChild(card);
  });
}

jobSearch.addEventListener("input", renderJobs);
filterLocation.addEventListener("change", renderJobs);
resetFilters.addEventListener("click", () => {
  jobSearch.value = "";
  filterLocation.value = "All";
  renderJobs();
});

/****************************
 * Recommendations Logic
 ****************************/
function calculateRecommendations(user) {
  const recs = [];

  jobDatabase.forEach((job) => {
    if (job.location !== user.location) return;

    let score = 0;
    let matched = [];

    job.requiredSkills.forEach((req) => {
      const found = user.skills.find(
        (s) => s.name.toLowerCase() === req.toLowerCase()
      );
      if (found) {
        score += found.proficiency * 10;
        matched.push(req);
      }
    });

    if (score > 0) {
      const maxPossible = 100 * job.requiredSkills.length;
      const percent = Math.round((score / maxPossible) * 100);

      recs.push({ job, score, matched, percent });
    }
  });

  recs.sort((a, b) => b.percent - a.percent);

  return recs;
}

recommendBtn.addEventListener("click", () => {
  if (!currentUser) {
    showToast("Load or Save a Profile First", "error");
    return;
  }

  const recs = calculateRecommendations(currentUser);

  recommendationsList.innerHTML = "";

  if (!recs.length) {
    recInfo.innerText = "No matching jobs.";
    return;
  }

  recInfo.innerText = `Found ${recs.length} job(s)`;

  recs.forEach((r) => {
    const card = document.createElement("div");
    card.className =
      "p-4 rounded-lg bg-white border fade-in";

    card.innerHTML = `
      <div class="flex justify-between">
        <h4 class="font-semibold">${r.job.title}</h4>
        <span class="text-sm font-medium">${r.percent}% match</span>
      </div>

      <p class="text-xs text-gray-500">${r.job.location} • Score: ${r.score}</p>

      <div class="mt-2 text-xs">
        <strong>Matching:</strong> ${r.matched.join(", ") || "None"}
      </div>
      
      <div class="mt-2">
        <button class="apply-btn mt-2 px-3 py-1 rounded bg-indigo-600 text-white text-xs">Apply</button>
      </div>
    `;

    card.querySelector(".apply-btn").onclick = () =>
      showToast(`Applied to ${r.job.title}`, "success");

    recommendationsList.appendChild(card);
  });
});

/****************************
 * Theme Switching
 ****************************/
themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("dark");
  saveTheme(isDark ? "dark" : "light");
  showToast(isDark ? "Dark Mode On" : "Light Mode On", "info");
});

// Load theme
if (loadTheme() === "dark") {
  document.documentElement.classList.add("dark");
}

/****************************
 * Initialize App
 ****************************/
function init() {
  createSkillField();
  createSkillField();
  renderProfilesList();
  renderJobs();

  if (users.length > 0) {
    currentUser = users[users.length - 1];
    loadUserToForm(currentUser.id);
  }
}
init();