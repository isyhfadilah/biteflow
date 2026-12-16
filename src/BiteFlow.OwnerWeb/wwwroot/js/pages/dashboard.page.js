import { apiFetch, formatRupiah } from "/js/api.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { mountOwnerPageLayout } from "/components/organisms/OwnerPageLayout.js";
import { showToast } from "/components/atoms/Toast.js";

const metricsEl = document.getElementById("dashboard-metrics");
const stockEl = document.getElementById("dashboard-stock");
const activityEl = document.getElementById("dashboard-activity");
const menuEl = document.getElementById("dashboard-menu");
const revenueEl = document.getElementById("reference-revenue");

function metricCard(label, value, tone) {
  return `
    <div class="owner-metric-card ${tone}">
      <span class="owner-metric-label">${label}</span>
      <strong class="owner-metric-value">${value}</strong>
      <span class="owner-metric-caption">Hari ini</span>
    </div>
  `;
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
      metricCard("Pesanan selesai", status.selesai, "is-complete") +
      metricCard("Antrean aktif", active, "is-active") +
      metricCard("Pesanan batal", status.dibatalkan, "is-cancelled");

    const lowStock = summary.mainStock.availableGrams <= 2000;
    const usagePercent = movements
      .filter((movement) => movement.gramsDelta < 0)
      .length > 0
      ? Math.min(100, Math.round((negativeMovement / 15000) * 100))
      : 0;

    stockEl.innerHTML = `
      <div class="owner-stock-row">
        <span>Total stok bahan baku</span>
        <strong>${summary.mainStock.availableKilograms} kg</strong>
      </div>
      <div class="owner-stock-progress">
        <div class="owner-progress-copy">
          <span>Status persediaan</span>
          <strong class="${lowStock ? "is-low" : "is-safe"}">${lowStock ? "Menipis" : "Aman"}</strong>
        </div>
        <div class="owner-progress-track" role="progressbar" aria-label="Pemakaian bahan baku" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${usagePercent}">
          <div class="${lowStock ? "is-low" : ""}" style="width:${Math.min(100, Math.max(8, usagePercent))}%"></div>
        </div>
        <div class="owner-progress-copy owner-progress-meta">
          <span>Pemakaian bahan baku</span>
          <strong>${usagePercent}%</strong>
        </div>
      </div>
      <div class="owner-average-row">
        <span>Rata-rata nilai pesanan</span>
        <strong>${formatRupiah(average)}</strong>
      </div>
    `;

    menuEl.innerHTML = summary.portions
      .map((portion) => `
        <div class="owner-menu-item">
          <span>${escapeHtml(portion.name.replace("Cimol ", ""))}</span>
          <strong>${portion.estimatedMaxPortions}</strong>
          <small class="${portion.estimatedMaxPortions <= 10 ? "is-limited" : "is-available"}">${portion.estimatedMaxPortions <= 10 ? "Terbatas" : "Tersedia"}</small>
        </div>
      `)
      .join("");

    const statusRows = [
      ["Menunggu", status.menunggu, "waiting"],
      ["Diproses", status.diproses, "processing"],
      ["Selesai", status.selesai, "done"],
      ["Dibatalkan", status.dibatalkan, "cancelled"],
      ["Total pesanan", summary.totalOrdersToday, "total"]
    ];
    activityEl.innerHTML = statusRows
      .map(([label, value, tone]) => `
        <div class="owner-status-item ${tone}">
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
mountOwnerPageLayout("dashboard");
loadDashboard();
