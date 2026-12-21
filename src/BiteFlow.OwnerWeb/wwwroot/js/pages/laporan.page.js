import { apiFetch, formatRupiah, getCachedJson, startLiveSync } from "/js/api.js?v=3";
import { mountTopBar } from "/components/organisms/TopBar.js?v=2";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { showToast } from "/components/atoms/Toast.js";

const totalSalesEl = document.getElementById("report-total-sales");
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

function formatShortNominal(amount) {
  if (!amount || amount <= 0) return "-";
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(1)}jt`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}rb`;
  return String(amount);
}

function heroMetricTile(label, value) {
  return `
    <div class="rounded-xl bg-white/15 border border-white/20 px-2.5 py-2 min-w-0">
      <span class="block text-[11px] text-sky-100 font-medium leading-tight truncate">${label}</span>
      <strong class="block font-display text-sm font-semibold text-white mt-0.5 truncate">${value}</strong>
    </div>
  `;
}

function renderReport(report) {
  totalSalesEl.textContent = formatRupiah(report.totalCompletedSales);
  periodEl.textContent = `${formatDay(report.from)} – ${formatDay(report.to)}`;

  metricsEl.innerHTML =
    heroMetricTile("Selesai", report.completedOrders) +
    heroMetricTile("Batal", report.cancelledOrders) +
    heroMetricTile("Rata-rata", formatShortNominal(report.averageCompletedOrder));

  const maxSales = Math.max(...report.dailySales.map((day) => day.sales), 1);
  chartEl.innerHTML = report.dailySales
    .map((day, index) => {
      const pct = day.sales > 0 ? Math.max(12, Math.round((day.sales / maxSales) * 100)) : 4;
      const isToday = index === report.dailySales.length - 1;
      const barColor = isToday
        ? "bg-gradient-to-t from-amber-500 to-amber-400"
        : day.sales > 0
          ? "bg-gradient-to-t from-sky-500 to-sky-400"
          : "bg-slate-200";
      const dayLabel = new Date(`${day.date}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric" });
      const monthLabel = new Date(`${day.date}T00:00:00`).toLocaleDateString("id-ID", { month: "short" });

      return `
        <div class="flex flex-col items-center gap-1.5 min-w-0" title="${formatDay(day.date)}: ${formatRupiah(day.sales)}">
          <span class="text-[11px] font-semibold ${day.sales > 0 ? "text-slate-700" : "text-slate-300"} truncate">
            ${formatShortNominal(day.sales)}
          </span>
          <div class="w-full max-w-[34px] h-28 rounded-lg bg-slate-100/90 flex items-end p-0.5 overflow-hidden">
            <div class="w-full rounded-md ${barColor} transition-all" style="height: ${pct}%"></div>
          </div>
          <div class="text-center leading-tight">
            <div class="text-[11px] font-semibold ${isToday ? "text-sky-600" : "text-slate-600"}">${dayLabel}</div>
            <div class="text-[11px] text-slate-400">${monthLabel}</div>
          </div>
        </div>
      `;
    })
    .join("");

  const totalCount = report.completedOrders + report.cancelledOrders + report.activeOrders;
  const completionRate = totalCount > 0 ? Math.round((report.completedOrders / totalCount) * 100) : 0;
  const avgDaily = report.totalCompletedSales / Math.max(report.dailySales.length, 1);

  const rows = [
    { label: "Tingkat Penyelesaian", value: `${completionRate}%`, cls: "text-emerald-600" },
    { label: "Rata-rata Nilai Pesanan", value: formatRupiah(report.averageCompletedOrder), cls: "text-slate-800" },
    { label: "Rata-rata Omzet Harian", value: formatRupiah(avgDaily), cls: "text-sky-600" },
    { label: "Pesanan Masih Aktif", value: `${report.activeOrders} antrean`, cls: "text-amber-600" }
  ];

  performanceEl.innerHTML = rows
    .map(
      (r) => `
        <div class="flex items-center justify-between py-2.5">
          <span class="text-slate-500">${r.label}</span>
          <strong class="font-semibold ${r.cls}">${r.value}</strong>
        </div>
      `
    )
    .join("");
}

let lastSignature = "";

async function loadReport({ silent = false } = {}) {
  const today = new Date();
  const from = new Date(today);
  from.setDate(today.getDate() - 6);
  const path = `/api/dashboard/report?from=${encodeURIComponent(isoDate(from))}&to=${encodeURIComponent(isoDate(today))}`;

  if (!silent) {
    const cached = getCachedJson(path);
    if (cached) {
      lastSignature = JSON.stringify(cached);
      renderReport(cached);
    }
  }

  try {
    const report = await apiFetch(path);
    const sig = JSON.stringify(report);
    if (sig !== lastSignature) {
      lastSignature = sig;
      renderReport(report);
    }
  } catch (error) {
    if (!silent) showToast(error.message, "error");
  }
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Laporan Penjualan" });
mountBottomNav(document.getElementById("bottomnav-root"), "laporan");
loadReport();
startLiveSync(loadReport, 4000);
