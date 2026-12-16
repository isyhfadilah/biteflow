import { apiFetch, formatRupiah } from "/js/api.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { mountOwnerPageLayout } from "/components/organisms/OwnerPageLayout.js";
import { showToast } from "/components/atoms/Toast.js";

const metricsEl = document.getElementById("report-metrics");
const chartEl = document.getElementById("report-chart");
const periodEl = document.getElementById("report-period");
const performanceEl = document.getElementById("report-performance");

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function formatDay(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short"
  });
}

function metricCard(label, value, tone = "") {
  return `
    <article class="owner-report-metric ${tone}">
      <span>${label}</span>
      <strong>${value}</strong>
      <small>7 hari terakhir</small>
    </article>
  `;
}

async function loadReport() {
  const today = new Date();
  const from = new Date(today);
  from.setDate(today.getDate() - 6);
  const fromValue = isoDate(from);
  const toValue = isoDate(today);

  try {
    const report = await apiFetch(
      `/api/dashboard/report?from=${encodeURIComponent(fromValue)}&to=${encodeURIComponent(toValue)}`
    );

    metricsEl.innerHTML =
      metricCard("Omzet Selesai", formatRupiah(report.totalCompletedSales), "metric-primary") +
      metricCard("Pesanan Selesai", report.completedOrders, "metric-success") +
      metricCard("Pesanan Dibatalkan", report.cancelledOrders, "metric-danger") +
      metricCard("Rata-rata Pesanan", formatRupiah(report.averageCompletedOrder));

    const maxSales = Math.max(...report.dailySales.map((day) => day.sales), 1);
    chartEl.innerHTML = report.dailySales.map((day, index) => {
      const height = day.sales > 0 ? Math.max(8, Math.round((day.sales / maxSales) * 100)) : 3;
      const isAccent = index === report.dailySales.length - 1;
      return `
        <div class="report-bar-column" title="${formatDay(day.date)}: ${formatRupiah(day.sales)}">
          <div class="report-bar-value">${day.sales > 0 ? formatRupiah(day.sales).replace("Rp", "").trim() : "-"}</div>
          <div class="report-bar-track">
            <div class="report-bar ${isAccent ? "is-accent" : ""}" style="height:${height}%"></div>
          </div>
          <span>${formatDay(day.date)}</span>
        </div>
      `;
    }).join("");

    periodEl.textContent =
      `${formatDay(report.from)} – ${formatDay(report.to)}`;

    const completionRate = report.completedOrders + report.cancelledOrders + report.activeOrders > 0
      ? Math.round((report.completedOrders / (report.completedOrders + report.cancelledOrders + report.activeOrders)) * 100)
      : 0;

    performanceEl.innerHTML = `
      <div class="owner-performance-row"><span>Tingkat penyelesaian</span><strong>${completionRate}%</strong></div>
      <div class="owner-performance-row"><span>Pesanan aktif</span><strong>${report.activeOrders}</strong></div>
      <div class="owner-performance-row"><span>Omzet rata-rata harian</span><strong>${formatRupiah(report.totalCompletedSales / Math.max(report.dailySales.length, 1))}</strong></div>
    `;
  } catch (error) {
    showToast(error.message, "error");
  }
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Laporan" });
mountBottomNav(document.getElementById("bottomnav-root"), "laporan");
mountOwnerPageLayout("laporan");
loadReport();
