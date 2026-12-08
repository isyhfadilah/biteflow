import { apiFetch, CURRENT_STAFF, formatTime } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { StockCard } from "/components/molecules/StockCard.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { createStockModal } from "/components/organisms/StockModal.js";

let variants = [];

const listEl = document.getElementById("inventory-list");
const movementsEl = document.getElementById("movements-list");

const modal = createStockModal(document.getElementById("modal-root"), {
  onSave: async ({ id, mode, qty, note, close }) => {
    try {
      if (mode === "initial") {
        await apiFetch(`/api/inventory/${id}/initial-stock`, {
          method: "POST",
          body: JSON.stringify({ quantity: qty, recordedBy: CURRENT_STAFF.username, note })
        });
      } else {
        await apiFetch(`/api/inventory/${id}/correct-stock`, {
          method: "POST",
          body: JSON.stringify({ physicalQuantity: qty, recordedBy: CURRENT_STAFF.username, reason: note })
        });
      }
      close();
      showToast("Stok berhasil diperbarui!");
      await loadInventory();
    } catch (err) {
      showToast(err.message, "error");
    }
  }
});

async function loadInventory() {
  try {
    const [variantData, movementData] = await Promise.all([
      apiFetch("/api/inventory"),
      apiFetch("/api/inventory/movements?limit=15")
    ]);
    variants = variantData;

    listEl.innerHTML = variants.map((variant) => StockCard({ variant })).join("");
    movementsEl.innerHTML =
      movementData.length === 0
        ? `<p class="text-slate-400 text-center py-3">Belum ada riwayat stok.</p>`
        : movementData
            .map(
              (m) => `
                <div class="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <div>
                    <div class="font-semibold text-slate-700">${m.type} (Varian #${m.menuVariantId})</div>
                    <div class="text-[11px] text-slate-400">${formatTime(m.occurredAtUtc)} • ${m.note || "-"}</div>
                  </div>
                  <div class="text-right">
                    <div class="font-bold ${m.quantityDelta >= 0 ? "text-emerald-700" : "text-rose-600"}">
                      ${m.quantityDelta >= 0 ? "+" : ""}${m.quantityDelta}
                    </div>
                    <div class="text-[11px] text-slate-500">Akhir: ${m.stockAfter}</div>
                  </div>
                </div>
              `
            )
            .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

listEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const variant = variants.find((v) => v.id === Number(btn.dataset.id));
  if (variant) modal.open(variant, btn.dataset.action);
});

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Persediaan Varian", onRefresh: loadInventory });
mountBottomNav(document.getElementById("bottomnav-root"), "stok");
loadInventory();
