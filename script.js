const EVENTS = [
  {
    id: "ct-001",
    status: "upcoming",
    type: "swap",
    title: "Winter Warmth Swap",
    when: "Sat, Jan 18 • 12:00–3:00 PM",
    where: "Near GMU • Student Union Patio",
    blurb: "Coats, sweaters, scarves — bring what you can and take what you’ll wear.",
    bring: ["0–10 clean items", "Reusable bag (recommended)", "Warm layers welcome"],
    rules: ["Be kind and share the space", "No stained/dirty items", "Swap limit set at check-in"],
    access: ["Seating available", "Fragrance-light zone", "Clear signage"]
  },
  {
    id: "ct-002",
    status: "upcoming",
    type: "repair",
    title: "Mend & Chill",
    when: "Wed, Jan 29 • 4:00–6:00 PM",
    where: "Near GMU • Library Meeting Room",
    blurb: "Buttons, tiny tears, hemming advice — quick repairs with community help.",
    bring: ["Item to mend", "Any spare buttons/thread (optional)"],
    rules: ["Quick mends only", "Ask before using tools", "Be patient + supportive"],
    access: ["Quiet corner available", "Large-print instructions"]
  },
  {
    id: "ct-003",
    status: "past",
    type: "swap",
    title: "End-of-Semester Swap",
    when: "Sat, Dec 7 • 11:00–2:00 PM",
    where: "Near GMU • Community Center",
    blurb: "Closet reset for finals season — keep it simple and friendly.",
    bring: ["Clean items", "Bag"],
    rules: ["Swap limit set at check-in", "No damaged items"],
    access: ["Accessible entrance", "Seating available"]
  }
];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

let activeTab = "upcoming"; // upcoming | past
let activeFilter = "all";   // all | swap | repair

function setYear() {
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
}

/* Theme toggle (required) */
function initTheme() {
  const btn = $("#themeToggle");
  if (!btn) return;

  const saved = localStorage.getItem("ct-theme");
  if (saved === "light" || saved === "dark") {
    document.body.setAttribute("data-theme", saved);
  }

  function syncBtn() {
    const theme = document.body.getAttribute("data-theme") || "light";
    btn.setAttribute("aria-pressed", String(theme === "dark"));
    btn.querySelector(".btn__icon").textContent = theme === "dark" ? "☀️" : "🌙";
  }

  syncBtn();

  btn.addEventListener("click", () => {
    const current = document.body.getAttribute("data-theme") || "light";
    const next = current === "light" ? "dark" : "light";
    document.body.setAttribute("data-theme", next);
    localStorage.setItem("ct-theme", next);
    syncBtn();
  });
}

/* Tabs + filter + render */
function initTabs() {
  const tabs = $$(".tab");
  if (!tabs.length) return;

  tabs.forEach((t) => {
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
    card.className = "card event";
    card.setAttribute("data-id", e.id);

    card.innerHTML = `
      <p class="event__title">${e.title}</p>
      <div class="meta">
        <span class="chip chip--${e.type}">${e.type === "swap" ? "Swap" : "Repair"}</span>
        <span class="chip">${e.when}</span>
        <span class="chip">${e.where}</span>
      </div>
      <p>${e.blurb}</p>
      <div class="actions">
        <button class="btn btn--primary" type="button" data-open>View details</button>
        <a class="btn" href="#detail">Go to detail</a>
      </div>
    `;

    card.querySelector("[data-open]").addEventListener("click", () => {
      showDetail(e.id);
    });

    list.appendChild(card);
  });

  if (count) {
    count.textContent = `${filtered.length} event${filtered.length === 1 ? "" : "s"} shown`;
  }

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "card pad";
    empty.innerHTML = `<p class="muted">No events match your filter. Try “All events” or switch tabs.</p>`;
    list.appendChild(empty);
  }
}

/* Event detail */
function showDetail(id) {
  const e = EVENTS.find(x => x.id === id);
  const detail = $("#detailCard");
  if (!e || !detail) return;

  detail.innerHTML = `
    <div class="stack-sm">
      <p class="event__title">${e.title}</p>
      <p class="muted">${e.when} • ${e.where}</p>
      <div class="meta">
        <span class="chip chip--${e.type}">${e.type === "swap" ? "Swap" : "Repair"}</span>
        <span class="chip">${e.status === "upcoming" ? "Upcoming" : "Past"}</span>
      </div>
    </div>

    <p>${e.blurb}</p>

    <div class="card pad">
      <h3 class="h3">What to bring</h3>
      <ul class="list">${e.bring.map(i => `<li>${i}</li>`).join("")}</ul>
    </div>

    <div class="card pad">
      <h3 class="h3">Rules / notes</h3>
      <ul class="list">${e.rules.map(i => `<li>${i}</li>`).join("")}</ul>
    </div>

    <div class="card pad">
      <h3 class="h3">Accessibility & care</h3>
      <ul class="list">${e.access.map(i => `<li>${i}</li>`).join("")}</ul>
      <div class="actions" style="margin-top:16px;">
        <button id="interestBtn" class="btn" type="button" aria-pressed="false">I’m interested</button>
        <a class="btn btn--primary" href="#events">Back to events</a>
      </div>
    </div>
  `;

  const interest = $("#interestBtn");
  if (interest) {
    interest.addEventListener("click", () => {
      const pressed = interest.getAttribute("aria-pressed") === "true";
      interest.setAttribute("aria-pressed", String(!pressed));
      interest.textContent = !pressed ? "Interested ✓" : "I’m interested";
    });
  }

  location.hash = "#detail";
}

/* Init */
document.addEventListener("DOMContentLoaded", () => {
  setYear();
  initTheme();
  initTabs();
  initFilter();
  renderEvents();

  const first = EVENTS.find(e => e.status === "upcoming");
  if (first) showDetail(first.id);
});
