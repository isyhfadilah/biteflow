import { getOwnerSession } from "/js/api.js";

const NAV_ITEMS = [
  {
    id: "dashboard",
    href: "/Dashboard",
    label: "Dashboard",
    icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`
  },
  {
    id: "stok",
    href: "/Stok",
    label: "Stok & Kuota",
    icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`
  },
  {
    id: "laporan",
    href: "/Laporan",
    label: "Laporan",
    icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 16 4-5 3 3 5-7"/></svg>`
  }
];

export function mountOwnerPageLayout(activeId) {
  const sidebar = document.getElementById("owner-sidebar-root");
  const owner = getOwnerSession();
  const name = (owner?.fullName || owner?.username || "Owner").trim() || "Owner";

  sidebar.innerHTML = `
    <a class="owner-sidebar-brand" href="/Dashboard" aria-label="BiteFlow Dashboard">
      <img src="/images/brand/biteflow-horizontal.svg" alt="BiteFlow" />
    </a>
    <div class="owner-sidebar-caption">Menu utama</div>
    <nav class="owner-sidebar-nav" aria-label="Navigasi utama">
      ${NAV_ITEMS.map((item) => `
        <a class="owner-sidebar-link ${item.id === activeId ? "is-active" : ""}" href="${item.href}" ${item.id === activeId ? 'aria-current="page"' : ""}>
          ${item.icon}
          <span>${item.label}</span>
        </a>
      `).join("")}
    </nav>
    <div class="owner-sidebar-account">
      <div class="owner-avatar" aria-hidden="true"><img src="/images/mascot/cimol-arul-staff.svg" alt="" /></div>
      <div class="owner-sidebar-account-copy">
        <strong data-owner-name>Owner</strong>
        <span>Pemilik BiteFlow</span>
      </div>
      <button class="owner-account-button" type="button" aria-label="Buka menu akun">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
      </button>
    </div>
  `;

  document.querySelectorAll("[data-owner-name]").forEach((element) => {
    element.textContent = name;
  });
  document.querySelectorAll("[data-owner-initials]").forEach((element) => {
    element.innerHTML = '<img src="/images/mascot/cimol-arul-staff.svg" alt="" />';
    element.removeAttribute("data-owner-initials");
  });

  const openAccountButton = () => document.getElementById("topbar-owner-btn")?.click();
  sidebar.querySelector(".owner-account-button").addEventListener("click", openAccountButton);
  document.querySelectorAll("[data-owner-account-menu]").forEach((button) => {
    button.addEventListener("click", openAccountButton);
  });

  const greeting = document.getElementById("dashboard-greeting");
  if (greeting) {
    greeting.textContent = `Selamat datang, ${name.trim().split(/\s+/)[0]}`;
  }

  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  document.querySelectorAll("[data-owner-date]").forEach((element) => {
    element.textContent = today;
  });
}
