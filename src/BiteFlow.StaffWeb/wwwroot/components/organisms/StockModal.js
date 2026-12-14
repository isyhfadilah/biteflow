import { Button } from "/components/atoms/Button.js";

export function createStockModal(targetEl, { onSave }) {
  targetEl.innerHTML = `
    <div id="stock-modal-backdrop" class="hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div class="bg-white rounded-2xl shadow-lg w-full max-w-sm p-5 border border-slate-200">
        <h3 id="stock-modal-title" class="text-base font-semibold text-slate-800">Update Stok Adonan</h3>
        <p id="stock-modal-subtitle" class="text-xs text-slate-500 mb-4"></p>

        <form id="stock-modal-form" class="space-y-3">
          <input type="hidden" id="stock-modal-mode" />
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1" for="stock-modal-grams">Total Stok Adonan (gram)</label>
            <input id="stock-modal-grams" type="number" min="0" step="100" required
                   class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300" />
            <p class="text-[11px] text-slate-400 mt-1">Contoh: 15000 gram = 15 kg adonan</p>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1" for="stock-modal-note">Keterangan / Alasan</label>
            <input id="stock-modal-note" type="text" required
                   class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-300" />
          </div>
          <div class="flex gap-2 pt-2">
            ${Button({ id: "stock-modal-cancel", label: "Batal", variant: "neutral", className: "flex-1 py-2.5 text-xs" })}
            ${Button({ type: "submit", label: "Simpan", variant: "primary", className: "flex-1 py-2.5 text-xs" })}
          </div>
        </form>
      </div>
    </div>
  `;

  const backdrop = targetEl.querySelector("#stock-modal-backdrop");
  const form = targetEl.querySelector("#stock-modal-form");
  const close = () => backdrop.classList.add("hidden");

  targetEl.querySelector("#stock-modal-cancel").addEventListener("click", close);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const mode = targetEl.querySelector("#stock-modal-mode").value;
    const grams = Number(targetEl.querySelector("#stock-modal-grams").value);
    const note = targetEl.querySelector("#stock-modal-note").value.trim();
    await onSave({ mode, grams, note, close });
  });

  return {
    open(stock, mode) {
      targetEl.querySelector("#stock-modal-mode").value = mode;
      targetEl.querySelector("#stock-modal-title").textContent =
        mode === "initial" ? "Catat Stok Awal Adonan" : "Koreksi Stok Fisik Adonan";
      targetEl.querySelector("#stock-modal-subtitle").textContent =
        `${stock.materialName} (Saat ini: ${stock.availableKilograms} kg / ${stock.availableGrams.toLocaleString("id-ID")} g)`;
      targetEl.querySelector("#stock-modal-grams").value = stock.availableGrams;
      targetEl.querySelector("#stock-modal-note").value =
        mode === "initial" ? "Stok awal adonan hari ini" : "";
      backdrop.classList.remove("hidden");
    },
    close
  };
}
