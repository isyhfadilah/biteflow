import { apiFetch, formatTime } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { Button } from "/components/atoms/Button.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { mountOwnerPageLayout } from "/components/organisms/OwnerPageLayout.js";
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

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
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
      <div class="owner-stock-hero">
        <div class="owner-stock-hero-content">
          <div class="owner-stock-hero-meta">
            <span class="owner-stock-material">${escapeHtml(currentStock.materialName)}</span>
            <span class="owner-stock-status ${lowStock ? "is-low" : "is-safe"}">
              <span aria-hidden="true"></span>${lowStock ? "Menipis" : "Aman"}
            </span>
          </div>
          <strong class="owner-stock-amount">${currentStock.availableKilograms} kg</strong>
          <span class="owner-stock-grams">${currentStock.availableGrams.toLocaleString("id-ID")} gram tersisa</span>
        </div>
        <img src="/images/brand/biteflow-mark-white.svg?v=11" alt="" aria-hidden="true" />
        <div class="owner-stock-actions">
          ${Button({ label: "Catat Stok Awal", variant: "soft", className: "owner-stock-action", attrs: 'data-action="initial"' })}
          ${Button({ label: "Koreksi Fisik", variant: "neutral", className: "owner-stock-action", attrs: 'data-action="correct"' })}
        </div>
      </div>
    `;

    estimatesEl.innerHTML = overview.portions
      .map(
        (p) => `
          <div class="owner-portion-card">
            <span>${escapeHtml(p.name.replace("Cimol ", ""))}</span>
            <strong>${p.estimatedMaxPortions}</strong>
            <small>porsi · ${p.doughGramsPerPortion} g</small>
          </div>
        `
      )
      .join("");

    movementsEl.innerHTML =
      movementData.length === 0
        ? `<p class="owner-movement-empty">Belum ada riwayat pergerakan stok.</p>`
        : movementData
            .map(
              (m) => `
                <div class="owner-movement-row">
                  <div class="owner-movement-copy">
                    <div class="owner-movement-title">
                      <strong>${escapeHtml(MOVEMENT_LABELS[m.type] || m.type)}</strong>
                      <time datetime="${escapeHtml(m.occurredAtUtc)}">${formatTime(m.occurredAtUtc)}</time>
                    </div>
                    <span>${escapeHtml(formatMovementNote(m.note))}</span>
                  </div>
                  <div class="owner-movement-values">
                    <strong class="${m.gramsDelta >= 0 ? "is-positive" : "is-negative"}">
                      ${m.gramsDelta >= 0 ? "+" : ""}${m.gramsDelta.toLocaleString("id-ID")} g
                    </strong>
                    <span>Sisa ${m.gramsAfter.toLocaleString("id-ID")} g</span>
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

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Stok & Kuota" });
mountBottomNav(document.getElementById("bottomnav-root"), "stok");
mountOwnerPageLayout("stok");
loadInventory();
