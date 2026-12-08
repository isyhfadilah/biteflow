const NAV_ITEMS = [
  { id: "pesanan", href: "/", icon: "+", label: "Pesanan" },
  { id: "antrean", href: "/Antrean", icon: "#", label: "Antrean" },
  { id: "stok", href: "/Stok", icon: "&#9776;", label: "Stok" }
];

export function mountBottomNav(targetEl, activeId) {
  targetEl.innerHTML = `
    <nav class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white/95 backdrop-blur border-t border-sky-100 grid grid-cols-3 z-30 shadow-lg shadow-sky-900/5">
      ${NAV_ITEMS.map(
        (item) => `
          <a href="${item.href}" class="bottom-nav-btn ${item.id === activeId ? "active" : ""}">
            <span class="text-lg leading-none">${item.icon}</span>
            <span>${item.label}</span>
          </a>
        `
      ).join("")}
    </nav>
  `;
}
