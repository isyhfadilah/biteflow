import { apiFetch, CURRENT_STAFF, formatTime } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { Button } from "/components/atoms/Button.js";
import { Mascot } from "/components/atoms/Mascot.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { createStockModal } from "/components/organisms/StockModal.js";

let currentStock = null;

const stockCardEl = document.getElementById("main-stock-card");
const estimatesEl = document.getElementById("portion-estimates");
const movementsEl = document.getElementById("movements-list");

const modal = createStockModal(document.getElementById("modal-root"), {
  onSave: async ({ mode, grams, note, close }) => {
    try {
      if (mode === "initial") {
        await apiFetch("/api/inventory/initial-stock", {
          method: "POST",
          body: JSON.stringify({ grams, recordedBy: CURRENT_STAFF.username, note })
        });
      } else {
        await apiFetch("/api/inventory/correct-stock", {
          method: "POST",
          body: JSON.stringify({ physicalGrams: grams, recordedBy: CURRENT_STAFF.username, reason: note })
        });
      }
      close();
      showToast("Stok adonan berhasil diperbarui!");
      await loadInventory();
    } catch (err) {
      showToast(err.message, "error");
    }
  }
});

async function loadInventory() {
  try {
    const [overview, movementData] = await Promise.all([
      apiFetch("/api/inventory"),
      apiFetch("/api/inventory/movements?limit=15")
    ]);

    currentStock = overview.stock;
    const lowStock = currentStock.availableGrams <= 2000;
    const initialOrHighestStock = movementData.reduce(
      (highest, movement) => Math.max(highest, movement.gramsAfter - movement.gramsDelta),
      currentStock.availableGrams
    );
    const usedGrams = Math.max(0, initialOrHighestStock - currentStock.availableGrams);
    const usedPercent = initialOrHighestStock > 0
      ? Math.min(100, Math.round((usedGrams / initialOrHighestStock) * 100))
      : 0;

    document.getElementById("stock-used-value").textContent =
      `${usedGrams.toLocaleString("id-ID")} g`;
    document.getElementById("stock-used-percent").textContent = `${usedPercent}%`;

    stockCardEl.innerHTML = `
      <div class="space-y-2.5">
        <div class="hero-cup-card bg-gradient-to-r from-sky-500 to-sky-400 rounded-2xl p-4 text-white flex items-center justify-between gap-3">
          <div class="relative z-10">
            <div class="flex items-center gap-2">
              <span class="text-[11px] text-sky-100 font-medium">${currentStock.materialName}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${lowStock ? "bg-rose-500 text-white" : "bg-amber-400 text-slate-900"}">
                ${lowStock ? "Menipis" : "Aman"}
              </span>
            </div>
            <div class="font-display text-2xl font-semibold leading-tight mt-1 tabular-nums">
              ${currentStock.availableKilograms} kg
            </div>
            <div class="text-xs text-sky-50/90 tabular-nums">${currentStock.availableGrams.toLocaleString("id-ID")} gram tersisa</div>
          </div>
          <div class="relative z-10 mascot-sticker p-1.5 shrink-0">
            ${Mascot({ type: "cup", sizeClass: "w-12 h-12" })}
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          ${Button({ label: "Catat Stok Awal", variant: "soft", className: "py-2.5 text-xs", attrs: 'data-action="initial"' })}
          ${Button({ label: "Koreksi Fisik", variant: "neutral", className: "py-2.5 text-xs", attrs: 'data-action="correct"' })}
        </div>
      </div>
    `;

    estimatesEl.innerHTML = overview.portions
      .map(
        (p) => `
          <div class="surface-card rounded-xl p-3 text-center">
            <div class="text-[11px] font-medium text-slate-500">${p.name.replace("Cimol ", "")}</div>
            <div class="font-display text-lg font-semibold text-amber-600 tabular-nums mt-0.5">${p.estimatedMaxPortions}</div>
            <div class="text-[10px] text-slate-400">porsi · ${p.doughGramsPerPortion}g</div>
          </div>
        `
      )
      .join("");

    movementsEl.innerHTML =
      movementData.length === 0
        ? `<p class="text-slate-400 text-center py-3">Belum ada riwayat pergerakan stok.</p>`
        : movementData
            .map(
              (m) => `
                <div class="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <div>
                    <div class="font-medium text-slate-700">${m.type}</div>
                    <div class="text-[11px] text-slate-400">${formatTime(m.occurredAtUtc)} • ${m.note || "-"}</div>
                  </div>
                  <div class="text-right tabular-nums">
                    <div class="font-semibold ${m.gramsDelta >= 0 ? "text-emerald-600" : "text-rose-500"}">
                      ${m.gramsDelta >= 0 ? "+" : ""}${m.gramsDelta.toLocaleString("id-ID")} g
                    </div>
                    <div class="text-[11px] text-slate-400">Sisa: ${m.gramsAfter.toLocaleString("id-ID")} g</div>
                  </div>
                </div>
              `
            )
            .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

stockCardEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn || !currentStock) return;
  modal.open(currentStock, btn.dataset.action);
});

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Persediaan Adonan" });
mountBottomNav(document.getElementById("bottomnav-root"), "stok");
loadInventory();
