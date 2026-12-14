import { apiFetch, formatRupiah, formatTime } from "/js/api.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { showToast } from "/components/atoms/Toast.js";

const metricsEl = document.getElementById("dashboard-metrics");
const stockEl = document.getElementById("dashboard-stock");
const activityEl = document.getElementById("dashboard-activity");
const menuEl = document.getElementById("dashboard-menu");
const revenueEl = document.getElementById("reference-revenue");

function metricCard(label, value, tone = "") {
  return `
    <div class="rounded-xl bg-white/12 px-2 py-1.5 border border-white/10 ${tone}">
      <span class="block text-[9px] text-sky-100">${label}</span>
      <strong class="block text-sm text-white tabular-nums mt-0.5">${value}</strong>
    </div>
  `;
}

async function loadDashboard() {
  try {
    const [summary, movements] = await Promise.all([
      apiFetch("/api/dashboard/today"),
      apiFetch("/api/inventory/movements?limit=10")
    ]);

    const status = summary.statusSummary;
    const active = status.menunggu + status.diproses;
    const billableCount = summary.totalOrdersToday - status.dibatalkan;
    const average = billableCount > 0 ? summary.totalOrderValueToday / billableCount : 0;
    const negativeMovement = movements
      .filter((movement) => movement.gramsDelta < 0)
      .reduce((total, movement) => total + Math.abs(movement.gramsDelta), 0);

    revenueEl.textContent = formatRupiah(summary.totalOrderValueToday);
    metricsEl.innerHTML =
      metricCard("Pesanan Selesai", status.selesai) +
      metricCard("Antrean Aktif", active) +
      metricCard("Pesanan Batal", status.dibatalkan);

    const lowStock = summary.mainStock.availableGrams <= 2000;
    const usagePercent = movements
      .filter((movement) => movement.gramsDelta < 0)
      .length > 0
      ? Math.min(100, Math.round((negativeMovement / 15000) * 100))
      : 0;

    stockEl.innerHTML = `
      <div class="reference-stock-row">
        <span>Total stok bahan baku</span>
        <strong>${summary.mainStock.availableKilograms} kg</strong>
      </div>
      <div class="reference-progress-block">
        <div class="reference-progress-copy">
          <span>Status persediaan</span>
          <strong>${lowStock ? "Menipis" : "Aman"}</strong>
        </div>
        <div class="reference-progress-track"><div class="${lowStock ? "is-low" : ""}" style="width:${Math.min(100, Math.max(8, usagePercent))}%"></div></div>
        <div class="reference-progress-meta">
          <span>Pemakaian bahan baku</span>
          <strong>${usagePercent}%</strong>
        </div>
      </div>
      <div class="reference-stock-info">
        <span>Rata-rata nilai pesanan</span>
        <strong>${formatRupiah(average)}</strong>
      </div>
    `;

    menuEl.innerHTML = summary.portions
      .map((portion) => `
        <div class="reference-menu-item">
          <span>${portion.name.replace("Cimol ", "")}</span>
          <strong>${portion.estimatedMaxPortions}</strong>
          <small>${portion.estimatedMaxPortions <= 10 ? "Terbatas" : "Tersedia"}</small>
        </div>
      `)
      .join("");

    const statusRows = [
      ["Menunggu", status.menunggu, "waiting"],
      ["Diproses", status.diproses, "processing"],
      ["Selesai", status.selesai, "done"]
    ];
    activityEl.innerHTML = statusRows
      .map(([label, value, tone]) => `
        <div class="reference-status-row ${tone}">
          <span>${label}</span>
          <strong>${value}</strong>
        </div>
      `)
      .join("");
  } catch (error) {
    showToast(error.message, "error");
  }
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Dashboard Owner" });
mountBottomNav(document.getElementById("bottomnav-root"), "dashboard");
loadDashboard();
