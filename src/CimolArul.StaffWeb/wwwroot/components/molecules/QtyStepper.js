export function QtyStepper({ id, qty, max }) {
  const canDec = qty > 0;
  const canInc = max > 0 && qty < max;
  return `
    <div class="flex items-center gap-2 shrink-0">
      <button data-action="dec" data-id="${id}" ${!canDec ? "disabled" : ""}
              class="w-9 h-9 rounded-xl bg-slate-100 active:bg-slate-200 disabled:opacity-35 font-bold text-base">-</button>
      <span class="w-6 text-center font-bold text-sm text-slate-800">${qty}</span>
      <button data-action="inc" data-id="${id}" ${!canInc ? "disabled" : ""}
              class="w-9 h-9 rounded-xl bg-sky-500 active:bg-sky-600 disabled:opacity-35 text-white font-bold text-base">+</button>
    </div>
  `;
}
