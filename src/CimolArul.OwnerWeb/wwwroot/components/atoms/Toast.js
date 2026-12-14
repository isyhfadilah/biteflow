const ICONS = {
  success: `<span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
  </span>`,
  error: `<span class="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  </span>`,
  info: `<span class="w-5 h-5 rounded-full bg-sky-500/25 text-sky-300 flex items-center justify-center shrink-0">
    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
  </span>`
};

export function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className =
      "fixed bottom-[82px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[464px] flex flex-col gap-2 pointer-events-none";
    document.body.appendChild(container);
  }

  const surface =
    type === "error"
      ? "bg-rose-600 text-white shadow-lg shadow-rose-900/20"
      : "bg-slate-900/95 text-white shadow-lg shadow-slate-900/20";

  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.className = `${surface} pointer-events-auto px-3.5 py-2.5 rounded-2xl text-xs font-medium flex items-center gap-2.5 backdrop-blur-md transition-all duration-200`;
  el.style.animation = "fadeSlideUp 0.2s ease-out";
  el.innerHTML = `
    ${ICONS[type] || ICONS.success}
    <span class="flex-1 leading-snug">${message}</span>
  `;

  const dismiss = () => {
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    setTimeout(() => el.remove(), 180);
  };

  el.addEventListener("click", dismiss);
  container.appendChild(el);

  const duration = type === "error" ? 4200 : 2800;
  setTimeout(dismiss, duration);
}
