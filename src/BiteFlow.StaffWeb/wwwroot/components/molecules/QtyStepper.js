export function QtyStepper({ id, qty, max }) {
  const canDec = qty > 0;
  const canInc = max > 0 && qty < max;
  return `
    <div class="flex items-center gap-1.5 shrink-0">
      <button data-action="dec" data-id="${id}" ${!canDec ? "disabled" : ""}
              class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200/80 disabled:opacity-35 text-slate-700 font-medium text-base leading-none transition">-</button>
      <span class="w-6 text-center font-semibold text-sm text-slate-800 tabular-nums">${qty}</span>
      <button data-action="inc" data-id="${id}" ${!canInc ? "disabled" : ""}
              class="w-8 h-8 rounded-lg bg-sky-500 hover:bg-sky-600 disabled:opacity-35 text-white font-medium text-base leading-none transition">+</button>
    </div>
  `;
}
