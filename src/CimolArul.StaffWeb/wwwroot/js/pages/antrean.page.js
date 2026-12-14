import { apiFetch, CURRENT_STAFF } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { CimolMascot } from "/components/atoms/CimolMascots.js";
import { OrderCard } from "/components/molecules/OrderCard.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { createConfirmModal } from "/components/organisms/ConfirmModal.js";

const FILTERS = ["Aktif", "Menunggu", "Diproses", "Selesai", "Dibatalkan"];
let orders = [];
let activeFilter = "Aktif";

const filtersEl = document.getElementById("queue-filters");
const listEl = document.getElementById("queue-list");
const confirmModal = createConfirmModal(document.getElementById("modal-root"));

async function loadQueue() {
  try {
    orders = await apiFetch("/api/orders/queue");
    renderStats();
    renderFilters();
    renderList();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderStats() {
  document.getElementById("queue-stat-waiting").textContent =
    String(orders.filter((o) => o.status === "Menunggu").length);
  document.getElementById("queue-stat-processing").textContent =
    String(orders.filter((o) => o.status === "Diproses").length);
  document.getElementById("queue-stat-done").textContent =
    String(orders.filter((o) => o.status === "Selesai").length);
}

function getActiveFilterStyle(filter) {
  if (filter === "Diproses") return "bg-amber-500 text-white border-amber-500";
  if (filter === "Selesai") return "bg-emerald-500 text-white border-emerald-500";
  if (filter === "Dibatalkan") return "bg-rose-500 text-white border-rose-500";
  return "bg-sky-500 text-white border-sky-500";
}

function getOrdersByFilter(filter) {
  if (filter === "Aktif") {
    const processing = orders.filter((o) => o.status === "Diproses");
    const waiting = orders.filter((o) => o.status === "Menunggu");
    return [...processing, ...waiting];
  }
  return orders.filter((o) => o.status === filter);
}

function renderFilters() {
  filtersEl.innerHTML = FILTERS.map((f) => {
    const count = getOrdersByFilter(f).length;
    const cls =
      activeFilter === f
        ? getActiveFilterStyle(f)
        : "bg-white text-slate-600 border-slate-200 hover:border-sky-200";
    return `<button data-filter="${f}" class="px-3 py-1.5 rounded-full border text-xs font-medium shrink-0 transition ${cls}">${f} (${count})</button>`;
  }).join("");
}

function renderList() {
  const list = getOrdersByFilter(activeFilter);
  if (list.length === 0) {
    listEl.innerHTML = `
      <div class="surface-card rounded-2xl p-6 text-center flex flex-col items-center gap-2">
        ${CimolMascot({ variant: "sleepy", sizeClass: "w-20 h-20", animate: true })}
        <div class="font-semibold text-slate-800 text-sm">Belum Ada Antrean</div>
        <p class="text-xs text-slate-400 max-w-[230px]">Pesanan pada status <span class="text-slate-600 font-medium">${activeFilter}</span> masih kosong. Cimolnya lagi santai dulu!</p>
        <a href="/" class="mt-1 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition">+ Catat Pesanan</a>
      </div>`;
    return;
  }
  listEl.innerHTML = list.map((order) => OrderCard({ order })).join("");
}

filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  renderFilters();
  renderList();
});

listEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const targetOrder = orders.find((o) => o.id === id);
  const code = targetOrder ? targetOrder.queueCode : `#${id}`;

  if (action === "cancel") {
    confirmModal.open({
      title: `Batalkan Antrean ${code}?`,
      message: `Pesanan ${code} (${targetOrder?.totalDoughGrams || 0}g adonan) akan dibatalkan dan stok adonan otomatis dikembalikan.`,
      confirmLabel: "Ya, Batalkan",
      onConfirm: async () => {
        try {
          await apiFetch(`/api/orders/${id}/cancel?cancelledBy=${encodeURIComponent(CURRENT_STAFF.username)}`, {
            method: "POST"
          });
          showToast(`Antrean ${code} dibatalkan · Stok adonan dikembalikan.`, "info");
          await loadQueue();
        } catch (err) {
          showToast(err.message, "error");
        }
      }
    });
    return;
  }

  try {
    if (action === "process") {
      await apiFetch(`/api/orders/${id}/process`, { method: "POST" });
      showToast(`Antrean ${code} mulai diproses.`, "info");
    } else if (action === "complete") {
      await apiFetch(`/api/orders/${id}/complete`, { method: "POST" });
      showToast(`Antrean ${code} selesai!`, "success");
    }
    await loadQueue();
  } catch (err) {
    showToast(err.message, "error");
  }
});

document.getElementById("queue-chef-mascot").innerHTML = CimolMascot({
  variant: "cooking",
  sizeClass: "w-9 h-9",
  animate: true
});
mountTopBar(document.getElementById("topbar-root"), { subtitle: "Antrean Pesanan" });
mountBottomNav(document.getElementById("bottomnav-root"), "antrean");
loadQueue();
