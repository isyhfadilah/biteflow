const NAV_ITEMS = [
  {
    id: "dashboard",
    href: "/Dashboard",
    label: "Dashboard",
    icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`
  },
  {
    id: "stok",
    href: "/Stok",
    label: "Stok",
    icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`
  },
  {
    id: "laporan",
    href: "/Laporan",
    label: "Laporan",
    icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 16 4-5 3 3 5-7"/></svg>`
  }
];

export function mountBottomNav(targetEl, activeId) {
  targetEl.innerHTML = `
    <div class="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[488px] z-30">
      <nav class="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-1 grid grid-cols-3 gap-1 shadow-md shadow-slate-900/5">
        ${NAV_ITEMS.map(
          (item) => `
            <a href="${item.href}" class="bottom-nav-btn ${item.id === activeId ? "active" : ""}">
              ${item.icon}
              <span>${item.label}</span>
            </a>
          `
        ).join("")}
      </nav>
    </div>
  `;
}
