import { apiFetch, formatRupiah, getCachedJson, startLiveSync } from "/js/api.js?v=3";
import { mountTopBar } from "/components/organisms/TopBar.js?v=2";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { showToast } from "/components/atoms/Toast.js";

const metricsEl = document.getElementById("dashboard-metrics");
const stockEl = document.getElementById("dashboard-stock");
const stockBadgeEl = document.getElementById("dashboard-stock-badge");
const activityEl = document.getElementById("dashboard-activity");
const menuEl = document.getElementById("dashboard-menu");
const revenueEl = document.getElementById("reference-revenue");
const datePillEl = document.getElementById("dashboard-date-pill");

function heroMetricTile(label, value) {
  return `
    <div class="rounded-xl bg-white/15 border border-white/20 px-2.5 py-2">
      <span class="block text-[11px] text-sky-100 font-medium leading-tight">${label}</span>
      <strong class="block font-display text-base font-semibold text-white mt-0.5 leading-tight">${value}</strong>
    </div>
  `;
}

function renderDashboard(summary, movements) {
  const status = summary.statusSummary;
  const active = status.menunggu + status.diproses;
  const billableCount = summary.totalOrdersToday - status.dibatalkan;
  const average = billableCount > 0 ? summary.totalOrderValueToday / billableCount : 0;

  const initialOrHighest = movements.reduce(
    (highest, m) => Math.max(highest, m.gramsAfter - m.gramsDelta),
    summary.mainStock.availableGrams
  );
  const usedGrams = Math.max(0, initialOrHighest - summary.mainStock.availableGrams);
  const usagePercent = initialOrHighest > 0
    ? Math.min(100, Math.round((usedGrams / initialOrHighest) * 100))
    : 0;
  const lowStock = summary.mainStock.availableGrams <= 2000;

  if (datePillEl && summary.date) {
    const label = new Date(`${summary.date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short"
    });
    datePillEl.innerHTML = `<span class="inline-flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>Live · ${label}</span>`;
  }

  revenueEl.textContent = formatRupiah(summary.totalOrderValueToday);
  metricsEl.innerHTML =
    heroMetricTile("Selesai", status.selesai) +
    heroMetricTile("Aktif", active) +
    heroMetricTile("Batal", status.dibatalkan);

  if (stockBadgeEl) {
    stockBadgeEl.innerHTML = lowStock
      ? `<span class="badge badge-Dibatalkan">Menipis</span>`
      : `<span class="badge badge-Selesai">Aman</span>`;
  }

  stockEl.innerHTML = `
    <div class="flex items-baseline justify-between">
      <div>
        <div class="font-display text-lg font-bold text-slate-900 leading-tight">
          ${summary.mainStock.availableKilograms} kg
        </div>
        <div class="text-[11px] text-slate-400 mt-0.5">
          ${summary.mainStock.availableGrams.toLocaleString("id-ID")} gram tersisa
        </div>
      </div>
      <div class="text-right">
        <div class="text-[11px] text-slate-400">Terpakai</div>
        <div class="text-xs font-semibold ${lowStock ? "text-rose-600" : "text-sky-600"} mt-0.5">${usagePercent}%</div>
      </div>
    </div>

    <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
      <div class="h-full rounded-full transition-all ${lowStock ? "bg-rose-500" : "bg-sky-500"}"
           style="width: ${Math.min(100, Math.max(usagePercent > 0 ? 6 : 0, usagePercent))}%"></div>
    </div>

    <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
      <span class="text-slate-500">Rata-rata nilai pesanan</span>
      <span class="font-semibold text-slate-800">${formatRupiah(average)}</span>
    </div>
  `;

  menuEl.innerHTML = summary.portions
    .map((portion) => {
      const limited = portion.estimatedMaxPortions <= 10;
      return `
        <div class="surface-card rounded-xl p-3 text-center">
          <div class="text-[11px] font-medium text-slate-500">${portion.name.replace("Cimol ", "")}</div>
          <div class="font-display text-lg font-semibold ${limited ? "text-rose-600" : "text-amber-600"} mt-0.5">
            ${portion.estimatedMaxPortions}
          </div>
          <div class="text-[11px] ${limited ? "text-rose-500 font-medium" : "text-slate-400"}">
            ${limited ? "Terbatas" : `porsi · ${portion.doughGramsPerPortion}g`}
          </div>
        </div>
      `;
    })
    .join("");

  const statusCards = [
    { label: "Menunggu", value: status.menunggu, bg: "bg-sky-50/80 border-sky-200/70", text: "text-sky-700" },
    { label: "Diproses", value: status.diproses, bg: "bg-amber-50/80 border-amber-200/70", text: "text-amber-700" },
    { label: "Selesai", value: status.selesai, bg: "bg-emerald-50/80 border-emerald-200/70", text: "text-emerald-700" }
  ];

  activityEl.innerHTML = statusCards
    .map(
      (s) => `
        <div class="rounded-xl border ${s.bg} p-2.5 text-center">
          <div class="text-[11px] font-medium ${s.text}">${s.label}</div>
          <div class="font-display text-lg font-bold ${s.text} mt-0.5">${s.value}</div>
        </div>
      `
    )
    .join("");
}

let lastSignature = "";

async function loadDashboard({ silent = false } = {}) {
  if (!silent) {
    const cachedSummary = getCachedJson("/api/dashboard/today");
    const cachedMovements = getCachedJson("/api/inventory/movements?limit=10");
    if (cachedSummary && cachedMovements) {
      lastSignature = JSON.stringify([cachedSummary, cachedMovements]);
      renderDashboard(cachedSummary, cachedMovements);
    }
  }

  try {
    const [summary, movements] = await Promise.all([
      apiFetch("/api/dashboard/today"),
      apiFetch("/api/inventory/movements?limit=10")
    ]);
    const sig = JSON.stringify([summary, movements]);
    if (sig !== lastSignature) {
      lastSignature = sig;
      renderDashboard(summary, movements);
    }
  } catch (error) {
    if (!silent) showToast(error.message, "error");
  }
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Dashboard Owner" });
mountBottomNav(document.getElementById("bottomnav-root"), "dashboard");
loadDashboard();
startLiveSync(loadDashboard, 3000);
