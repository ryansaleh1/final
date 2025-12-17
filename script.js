const EVENTS = [
  {
    id: "ct-001",
    type: "swap",
    when: "Sat, Jan 18 • 12:00–3:00 PM",
    where: "Near GMU • Student Union Patio",
    title: "Winter Warmth Swap",
    blurb: "Coats, sweaters, scarves — bring what you can and take what you’ll wear.",
    bring: ["0–10 clean items", "Reusables bag", "Warm layers welcome"],
    rules: ["Be kind & share the space", "No stained/dirty items", "Swap limit at check-in"],
    access: ["Seating available", "Fragrance-light zone", "Clear signage"],
    status: "upcoming"
  },
  {
    id: "ct-002",
    type: "repair",
    when: "Wed, Jan 29 • 4:00–6:00 PM",
    where: "Near GMU • Library Meeting Room",
    title: "Mend & Chill",
    blurb: "Buttons, tiny tears, hemming advice — quick repairs with community help.",
    bring: ["Item to mend", "Any spare thread/buttons (optional)"],
    rules: ["Quick mends only", "Ask before using tools", "Be patient & supportive"],
    access: ["Quiet corner available", "Large-print instructions"],
    status: "upcoming"
  },
  {
    id: "ct-003",
    type: "swap",
    when: "Sat, Dec 7 • 11:00–2:00 PM",
    where: "Near GMU • Community Center",
    title: "End-of-Semester Swap",
    blurb: "Closet reset for finals season — keep it simple and friendly.",
    bring: ["Clean items", "Bag"],
    rules: ["Swap limit at check-in", "No damaged items"],
    access: ["Accessible entrance", "Seating available"],
    status: "past"
  }
];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function setYear() {
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
}

/* -------------------------
   Theme toggle (required)
-------------------------- */
function initTheme() {
  const btn = $("#themeToggle");
  if (!btn) return;

  const saved = localStorage.getItem("ct-theme");
  if (saved === "light" || saved === "dark") {
    document.body.setAttribute("data-theme", saved);
  }

  const applyBtn = () => {
    const theme = document.body.getAttribute("data-theme") || "light";
    btn.setAttribute("aria-pressed", String(theme === "dark"));
    btn.querySelector(".icon").textContent = theme === "dark" ? "☀️" : "🌙";
  };

  applyBtn();

  btn.addEventListener("click", () => {
    const current = document.body.getAttribute("data-theme") || "light";
    const next = current === "light" ? "dark" : "light";
    document.body.setAttribute("data-theme", next);
    localStorage.setItem("ct-theme", next);
    applyBtn();
  });
}

/* -------------------------
   Events tabs + filter
-------------------------- */
let activeTab = "upcoming"; // upcoming | past
let activeFilter = "all";   // all | swap | repair

function renderEvents() {
  const list = $("#eventsList");
  const count = $("#resultsCount");
  if (!list) return;

  const filtered = EVENTS
    .filter(e => e.status === activeTab)
    .filter(e => activeFilter === "all" ? true : e.type === activeFilter);

  list.innerHTML = "";

  filtered.forEach((e) => {
    const card = document.createElement("article");
    card.className = "card event-card";
    card.setAttribute("data-id", e.id);

    const typeChip = e.type === "swap" ? "Swap" : "Repair";

    card.innerHTML = `
      <div class="event-top">
        <div>
          <p class="event-title">${e.title}</p>
          <div class="meta">
            <span class="chip ${e.type}">${typeChip}</span>
            <span class="chip">${e.when}</span>
            <span class="chip">${e.where}</span>
          </div>
        </div>
      </div>

      <p>${e.blurb}</p>

      <div class="card-actions">
        <button class="btn primary" type="button" data-action="open">View details</button>
        <a class="btn" href="#event-detail" data-action="jump">Go to details</a>
      </div>
    `;

    list.appendChild(card);
  });

  if (count) {
    count.textContent = `${filtered.length} event${filtered.length === 1 ? "" : "s"} shown`;
  }

  // Bind buttons
  list.querySelectorAll("[data-action='open']").forEach(btn => {
    btn.addEventListener("click", (ev) => {
      const id = ev.target.closest(".event-card")?.getAttribute("data-id");
      if (id) showEventDetail(id);
    });
  });

  // If empty
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "card pad";
    empty.innerHTML = `
      <p class="event-title">No events match your filter.</p>
      <p class="muted">Try switching tabs or choosing “All events”.</p>
    `;
    list.appendChild(empty);
  }
}

function initTabs() {
  const tabs = $$(".tab");
  if (!tabs.length) return;

  tabs.forEach(t => {
    t.addEventListener("click", () => {
      activeTab = t.dataset.tab;
      tabs.forEach(x => x.setAttribute("aria-selected", String(x === t)));
      renderEvents();
    });
  });
}

function initFilter() {
  const sel = $("#typeFilter");
  if (!sel) return;
  sel.addEventListener("change", () => {
    activeFilter = sel.value;
    renderEvents();
  });
}

/* -------------------------
   Event detail view
-------------------------- */
function showEventDetail(id) {
  const e = EVENTS.find(x => x.id === id);
  const card = $("#eventDetailCard");
  if (!e || !card) return;

  card.innerHTML = `
    <div class="detail-kv">
      <div>
        <h3 class="detail-title">${e.title}</h3>
        <p class="detail-sub">${e.when} • ${e.where}</p>
      </div>

      <div class="meta">
        <span class="chip ${e.type}">${e.type === "swap" ? "Swap" : "Repair"}</span>
        <span class="chip">${e.status === "upcoming" ? "Upcoming" : "Past"}</span>
      </div>
    </div>

    <p>${e.blurb}</p>

    <div class="detail-grid">
      <div class="card pad">
        <h4 class="subhead">What to bring</h4>
        <ul class="bullets">
          ${e.bring.map(item => `<li>${item}</li>`).join("")}
        </ul>
      </div>

      <div class="card pad">
        <h4 class="subhead">Swap rules / Notes</h4>
        <ul class="bullets">
          ${e.rules.map(item => `<li>${item}</li>`).join("")}
        </ul>
      </div>
    </div>

    <div class="card pad">
      <h4 class="subhead">Accessibility & care</h4>
      <ul class="bullets">
        ${e.access.map(item => `<li>${item}</li>`).join("")}
      </ul>
      <div class="card-actions">
        <button class="btn" type="button" id="interestBtn" aria-pressed="false">I’m interested</button>
        <a class="btn primary" href="#events">Back to events</a>
      </div>
    </div>
  `;

  // Required interactive element option: "I'm interested" toggle
  const interestBtn = $("#interestBtn");
  if (interestBtn) {
    interestBtn.addEventListener("click", () => {
      const pressed = interestBtn.getAttribute("aria-pressed") === "true";
      interestBtn.setAttribute("aria-pressed", String(!pressed));
      interestBtn.textContent = !pressed ? "Interested ✓" : "I’m interested";
    });
  }

  // Jump user to the detail section
  location.hash = "#event-detail";
}

/* -------------------------
   Init
-------------------------- */
function init() {
  setYear();
  initTheme();
  initTabs();
  initFilter();
  renderEvents();

  // Default: show first upcoming event in detail (nice UX)
  const firstUpcoming = EVENTS.find(e => e.status === "upcoming");
  if (firstUpcoming) showEventDetail(firstUpcoming.id);
}

document.addEventListener("DOMContentLoaded", init);
