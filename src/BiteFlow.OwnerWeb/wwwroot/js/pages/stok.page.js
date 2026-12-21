import { apiFetch, formatTime, getCachedJson, startLiveSync } from "/js/api.js?v=3";
import { showToast } from "/components/atoms/Toast.js";
import { Button } from "/components/atoms/Button.js";
import { mountTopBar } from "/components/organisms/TopBar.js?v=2";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { createStockModal } from "/components/organisms/StockModal.js";

const MOVEMENT_LABELS = {
  StokAwal: "Stok Awal",
  KoreksiFisik: "Koreksi Fisik",
  PenguranganPesanan: "Pesanan Masuk",
  PengembalianBatal: "Pesanan Dibatalkan"
};

function formatMovementNote(note) {
  if (!note) return "-";
  const match = note.match(/antrean\s+([A-Z]-\d+)/i);
  if (match) return `Antrean ${match[1].toUpperCase()}`;
  return note;
}

const stockCardEl = document.getElementById("main-stock-card");
const estimatesEl = document.getElementById("portion-estimates");
const movementsEl = document.getElementById("movements-list");
let currentStock = null;

const modal = createStockModal(document.getElementById("modal-root"), {
  onSubmit: async ({ mode, grams, note }) => {
    try {
      if (mode === "initial") {
        await apiFetch("/api/inventory/initial", {
          method: "POST",
          body: JSON.stringify({ grams, recordedBy: "owner", note })
        });
        showToast("Stok awal adonan berhasil dicatat.");
      } else {
        await apiFetch("/api/inventory/correct", {
          method: "POST",
          body: JSON.stringify({ physicalGrams: grams, recordedBy: "owner", reason: note })
        });
        showToast("Koreksi fisik adonan berhasil disimpan.");
      }
      await loadInventory();
    } catch (err) {
      showToast(err.message, "error");
    }
  }
});

function renderOwnerInventory(overview, movementData) {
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
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${lowStock ? "bg-rose-500 text-white shadow-sm" : "bg-white/20 text-white border border-white/25"}">
                <span class="w-1.5 h-1.5 rounded-full ${lowStock ? "bg-white animate-pulse" : "bg-emerald-300"}"></span>
                ${lowStock ? "Menipis" : "Aman"}
              </span>
            </div>
            <div class="font-display text-2xl font-bold leading-tight mt-1">
              ${currentStock.availableKilograms} kg
            </div>
            <div class="text-xs text-sky-50/90">${currentStock.availableGrams.toLocaleString("id-ID")} gram tersisa</div>
          </div>
          <img src="/images/brand/biteflow-mark-white.svg?v=11" alt="" aria-hidden="true"
               class="pointer-events-none select-none absolute -right-3 -bottom-5 w-28 h-28 opacity-[0.16] -rotate-12" />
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
            <div class="font-display text-lg font-semibold text-amber-600 mt-0.5">${p.estimatedMaxPortions}</div>
            <div class="text-[11px] text-slate-400">porsi · ${p.doughGramsPerPortion}g</div>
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
                <div class="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="font-semibold text-slate-800">${MOVEMENT_LABELS[m.type] || m.type}</span>
                      <span class="text-[11px] text-slate-400">· ${formatTime(m.occurredAtUtc)}</span>
                    </div>
                    <div class="text-[11px] text-slate-500 truncate mt-0.5">${formatMovementNote(m.note)}</div>
                  </div>
                  <div class="text-right shrink-0 whitespace-nowrap">
                    <div class="font-semibold ${m.gramsDelta >= 0 ? "text-emerald-600" : "text-rose-500"}">
                      ${m.gramsDelta >= 0 ? "+" : ""}${m.gramsDelta.toLocaleString("id-ID")} g
                    </div>
                    <div class="text-[11px] text-slate-400">Sisa ${m.gramsAfter.toLocaleString("id-ID")} g</div>
                  </div>
                </div>
              `
          )
          .join("");
}

let lastSignature = "";

async function loadInventory({ silent = false } = {}) {
  if (!silent) {
    const cachedOverview = getCachedJson("/api/inventory");
    const cachedMovements = getCachedJson("/api/inventory/movements?limit=15");
    if (cachedOverview && cachedMovements) {
      lastSignature = JSON.stringify([cachedOverview, cachedMovements]);
      renderOwnerInventory(cachedOverview, cachedMovements);
    }
  }

  try {
    const [overview, movementData] = await Promise.all([
      apiFetch("/api/inventory"),
      apiFetch("/api/inventory/movements?limit=15")
    ]);
    const sig = JSON.stringify([overview, movementData]);
    if (sig !== lastSignature) {
      lastSignature = sig;
      renderOwnerInventory(overview, movementData);
    }
  } catch (err) {
    if (!silent) showToast(err.message, "error");
  }
}

stockCardEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn || !currentStock) return;
  modal.open(currentStock, btn.dataset.action);
});

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Stok & Kuota" });
mountBottomNav(document.getElementById("bottomnav-root"), "stok");
loadInventory();
startLiveSync(loadInventory, 3000);
