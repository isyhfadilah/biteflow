const state = {
  user: null,
  activePage: null,
  variants: [],
  cart: {}, // { [menuVariantId]: quantity }
  orders: [],
  queueFilter: "Semua"
};

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

const formatTimeWib = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  const color =
    type === "error"
      ? "bg-red-600 text-white"
      : type === "info"
        ? "bg-slate-800 text-white"
        : "bg-emerald-600 text-white";
  el.className = `${color} px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

async function apiFetch(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });

  if (!response.ok) {
    let message = `Request gagal (${response.status})`;
    try {
      const err = await response.json();
      message = err.detail || err.title || message;
    } catch {}
    throw new Error(message);
  }

  return response.json();
}

// ================= AUTH (FR-01) =================
function quickLogin(username, password) {
  document.getElementById("login-username").value = username;
  document.getElementById("login-password").value = password;
  document.getElementById("login-form").dispatchEvent(new Event("submit"));
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("login-error");
  errorEl.classList.add("hidden");

  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  try {
    const user = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
    state.user = user;
    sessionStorage.setItem("cimol_user", JSON.stringify(user));
    enterApp();
    showToast(`Selamat datang, ${user.fullName}!`);
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove("hidden");
  }
});

document.getElementById("logout-btn").addEventListener("click", () => {
  state.user = null;
  state.cart = {};
  sessionStorage.removeItem("cimol_user");
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("login-view").classList.remove("hidden");
  showToast("Berhasil keluar dari sistem.", "info");
});

function enterApp() {
  document.getElementById("login-view").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  document.getElementById("user-fullname").textContent = state.user.fullName;
  document.getElementById("user-role").textContent = `Role: ${state.user.role}`;

  renderNavigation();
  const defaultPage = state.user.role === "Owner" ? "dashboard" : "order-entry";
  navigateTo(defaultPage);
}

function renderNavigation() {
  const nav = document.getElementById("main-nav");
  const pages =
    state.user.role === "Owner"
      ? [
          { id: "dashboard", label: "Dashboard Owner" },
          { id: "queue", label: "Antrean Pesanan" },
          { id: "inventory", label: "Persediaan" }
        ]
      : [
          { id: "order-entry", label: "Pencatatan Pesanan" },
          { id: "queue", label: "Antrean Pesanan" },
          { id: "inventory", label: "Persediaan" }
        ];

  nav.innerHTML = pages
    .map(
      (p) =>
        `<button class="nav-btn" data-page="${p.id}" onclick="navigateTo('${p.id}')">${p.label}</button>`
    )
    .join("");
}

function navigateTo(pageId) {
  state.activePage = pageId;
  document.querySelectorAll(".page-section").forEach((s) => s.classList.add("hidden"));
  document.getElementById(`page-${pageId}`).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });

  if (pageId === "order-entry") loadOrderEntryPage();
  if (pageId === "queue") loadQueuePage();
  if (pageId === "inventory") loadInventoryPage();
  if (pageId === "dashboard") loadDashboardPage();
}

// ================= PAGE 1: PENCATATAN PESANAN =================
async function loadOrderEntryPage() {
  try {
    state.variants = await apiFetch("/api/inventory");
    renderMenuVariants();
    renderCart();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderMenuVariants() {
  const grid = document.getElementById("menu-variants-grid");
  grid.innerHTML = state.variants
    .map((v) => {
      const qty = state.cart[v.id] || 0;
      const outOfStock = v.stockQuantity <= 0;
      return `
        <div class="bg-white rounded-2xl border border-amber-100 shadow-sm p-4 flex flex-col justify-between gap-3 ${outOfStock ? "opacity-60" : ""}">
          <div>
            <div class="flex items-start justify-between gap-2">
              <h4 class="font-bold text-slate-900">${v.name}</h4>
              <span class="badge ${outOfStock ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}">
                Stok: ${v.stockQuantity}
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-1">${v.description || "-"}</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-slate-100">
            <span class="font-bold text-amber-700">${formatRupiah(v.price)}</span>
            <div class="flex items-center gap-2">
              <button onclick="updateCartQty(${v.id}, -1)" ${qty <= 0 ? "disabled" : ""}
                      class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-bold">-</button>
              <span class="w-6 text-center font-semibold text-sm">${qty}</span>
              <button onclick="updateCartQty(${v.id}, 1)" ${outOfStock || qty >= v.stockQuantity ? "disabled" : ""}
                      class="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold">+</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function updateCartQty(variantId, delta) {
  const variant = state.variants.find((v) => v.id === variantId);
  if (!variant) return;
  const next = (state.cart[variantId] || 0) + delta;
  if (next <= 0) {
    delete state.cart[variantId];
  } else if (next <= variant.stockQuantity) {
    state.cart[variantId] = next;
  }
  renderMenuVariants();
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  const submitBtn = document.getElementById("submit-order-btn");

  const entries = Object.entries(state.cart)
    .map(([id, qty]) => ({ variant: state.variants.find((v) => v.id === Number(id)), qty }))
    .filter((x) => x.variant && x.qty > 0);

  if (entries.length === 0) {
    container.innerHTML = `<p class="text-slate-400 text-center py-6">Belum ada varian yang dipilih.</p>`;
    totalEl.textContent = formatRupiah(0);
    submitBtn.disabled = true;
    return;
  }

  let total = 0;
  container.innerHTML = entries
    .map(({ variant, qty }) => {
      const sub = variant.price * qty;
      total += sub;
      return `
        <div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-50">
          <div>
            <div class="font-medium text-slate-800">${variant.name}</div>
            <div class="text-xs text-slate-500">${qty} x ${formatRupiah(variant.price)}</div>
          </div>
          <div class="font-semibold text-slate-900">${formatRupiah(sub)}</div>
        </div>
      `;
    })
    .join("");

  totalEl.textContent = formatRupiah(total);
  submitBtn.disabled = false;
}

async function submitOrder() {
  const items = Object.entries(state.cart).map(([menuVariantId, quantity]) => ({
    menuVariantId: Number(menuVariantId),
    quantity
  }));
  const notes = document.getElementById("order-notes").value.trim() || null;

  try {
    const created = await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        recordedBy: state.user.username,
        notes,
        items
      })
    });

    state.cart = {};
    document.getElementById("order-notes").value = "";

    const banner = document.getElementById("queue-created-banner");
    document.getElementById("created-queue-code").textContent = created.queueCode;
    document.getElementById("created-queue-meta").textContent =
      `Total: ${formatRupiah(created.totalAmount)} • ${created.items.length} varian • Status: ${created.status}`;
    banner.classList.remove("hidden");

    showToast(`Pesanan ${created.queueCode} berhasil dicatat!`);
    await loadOrderEntryPage();
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ================= PAGE 2: ANTREAN PESANAN =================
async function loadQueuePage() {
  try {
    state.orders = await apiFetch("/api/orders/queue");
    renderQueueFilters();
    renderQueueList();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderQueueFilters() {
  const filters = ["Semua", "Menunggu", "Diproses", "Selesai", "Dibatalkan"];
  document.getElementById("queue-filters").innerHTML = filters
    .map((f) => {
      const count = f === "Semua" ? state.orders.length : state.orders.filter((o) => o.status === f).length;
      const active = state.queueFilter === f ? "bg-amber-600 text-white border-amber-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50";
      return `<button onclick="setQueueFilter('${f}')" class="px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${active}">${f} (${count})</button>`;
    })
    .join("");
}

function setQueueFilter(filter) {
  state.queueFilter = filter;
  renderQueueFilters();
  renderQueueList();
}

function renderQueueList() {
  const container = document.getElementById("queue-list");
  const filtered =
    state.queueFilter === "Semua"
      ? state.orders
      : state.orders.filter((o) => o.status === state.queueFilter);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">Belum ada pesanan pada kategori ini.</div>`;
    return;
  }

  const isKaryawan = state.user.role === "Karyawan";

  container.innerHTML = filtered
    .map((o) => {
      const itemsHtml = o.items
        .map((i) => `<li class="flex justify-between text-xs text-slate-600"><span>${i.quantity}x ${i.variantName}</span><span>${formatRupiah(i.subtotal)}</span></li>`)
        .join("");

      let actionsHtml = "";
      if (isKaryawan && o.status === "Menunggu") {
        actionsHtml = `
          <div class="flex gap-2 pt-3 border-t border-slate-100">
            <button onclick="processOrder(${o.id})" class="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">Mulai Proses</button>
            <button onclick="cancelOrder(${o.id})" class="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold">Batalkan</button>
          </div>`;
      } else if (isKaryawan && o.status === "Diproses") {
        actionsHtml = `
          <div class="flex gap-2 pt-3 border-t border-slate-100">
            <button onclick="completeOrder(${o.id})" class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Tandai Selesai</button>
          </div>`;
      }

      return `
        <div class="bg-white rounded-2xl border border-amber-100 shadow-sm p-5 flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="flex items-center gap-2.5">
                <span class="px-3 py-1 rounded-xl bg-amber-100 text-amber-900 font-bold text-base">${o.queueCode}</span>
                <span class="text-xs text-slate-400">${formatTimeWib(o.createdAtUtc)}</span>
              </div>
              <span class="badge badge-${o.status}">${o.status}</span>
            </div>
            <ul class="space-y-1 my-3">${itemsHtml}</ul>
            ${o.notes ? `<p class="text-xs text-amber-800 bg-amber-50 rounded-lg px-2.5 py-1.5 mb-2">Catatan: ${o.notes}</p>` : ""}
            <div class="flex items-center justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span>${formatRupiah(o.totalAmount)}</span>
            </div>
          </div>
          ${actionsHtml}
        </div>
      `;
    })
    .join("");
}

async function processOrder(id) {
  try {
    await apiFetch(`/api/orders/${id}/process`, { method: "POST" });
    showToast("Status pesanan diperbarui menjadi Diproses.");
    await loadQueuePage();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function completeOrder(id) {
  try {
    await apiFetch(`/api/orders/${id}/complete`, { method: "POST" });
    showToast("Pesanan selesai!");
    await loadQueuePage();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function cancelOrder(id) {
  if (!confirm("Batalkan pesanan ini? Stok akan otomatis dikembalikan.")) return;
  try {
    await apiFetch(`/api/orders/${id}/cancel?cancelledBy=${encodeURIComponent(state.user.username)}`, { method: "POST" });
    showToast("Pesanan dibatalkan dan stok telah dikembalikan.");
    await loadQueuePage();
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ================= PAGE 3: PERSEDIAAN =================
async function loadInventoryPage() {
  try {
    const [variants, movements] = await Promise.all([
      apiFetch("/api/inventory"),
      apiFetch("/api/inventory/movements?limit=25")
    ]);
    state.variants = variants;
    renderInventoryTable(variants);
    renderMovementsTable(movements);
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderInventoryTable(variants) {
  const isKaryawan = state.user.role === "Karyawan";
  const body = document.getElementById("inventory-table-body");
  body.innerHTML = variants
    .map((v) => {
      const statusBadge =
        v.stockQuantity <= 0
          ? `<span class="badge bg-red-100 text-red-700">Habis</span>`
          : v.stockQuantity <= 10
            ? `<span class="badge bg-amber-100 text-amber-800">Menipis</span>`
            : `<span class="badge bg-emerald-100 text-emerald-700">Tersedia</span>`;

      const actions = isKaryawan
        ? `<div class="flex justify-end gap-2">
             <button onclick="openStockModal(${v.id}, 'initial')" class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold">Stok Awal</button>
             <button onclick="openStockModal(${v.id}, 'correct')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">Koreksi Fisik</button>
           </div>`
        : `<span class="text-xs text-slate-400">Hanya lihat (Owner)</span>`;

      return `
        <tr>
          <td class="px-4 py-3">
            <div class="font-semibold text-slate-900">${v.name}</div>
            <div class="text-xs text-slate-500">${v.description || "-"}</div>
          </td>
          <td class="px-4 py-3 font-medium">${formatRupiah(v.price)}</td>
          <td class="px-4 py-3 font-bold text-base">${v.stockQuantity}</td>
          <td class="px-4 py-3">${statusBadge}</td>
          <td class="px-4 py-3 text-right">${actions}</td>
        </tr>
      `;
    })
    .join("");
}

function renderMovementsTable(movements) {
  const body = document.getElementById("movements-table-body");
  if (movements.length === 0) {
    body.innerHTML = `<tr><td colspan="7" class="px-3 py-6 text-center text-slate-400">Belum ada riwayat pergerakan stok.</td></tr>`;
    return;
  }

  body.innerHTML = movements
    .map((m) => {
      const deltaClass = m.quantityDelta >= 0 ? "text-emerald-700 font-bold" : "text-red-600 font-bold";
      const deltaText = m.quantityDelta >= 0 ? `+${m.quantityDelta}` : `${m.quantityDelta}`;
      return `
        <tr>
          <td class="px-3 py-2 text-slate-500">${formatTimeWib(m.occurredAtUtc)}</td>
          <td class="px-3 py-2 font-medium">#${m.menuVariantId}</td>
          <td class="px-3 py-2"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700">${m.type}</span></td>
          <td class="px-3 py-2 ${deltaClass}">${deltaText}</td>
          <td class="px-3 py-2 font-semibold">${m.stockAfter}</td>
          <td class="px-3 py-2">${m.recordedBy}</td>
          <td class="px-3 py-2 text-slate-500">${m.note || "-"}</td>
        </tr>
      `;
    })
    .join("");
}

function openStockModal(variantId, mode) {
  const variant = state.variants.find((v) => v.id === variantId);
  if (!variant) return;
  document.getElementById("stock-modal-variant-id").value = variantId;
  document.getElementById("stock-modal-mode").value = mode;
  document.getElementById("stock-modal-title").textContent =
    mode === "initial" ? "Catat Stok Awal" : "Koreksi Stok Fisik";
  document.getElementById("stock-modal-subtitle").textContent =
    `${variant.name} (Stok saat ini: ${variant.stockQuantity})`;
  document.getElementById("stock-modal-qty").value = variant.stockQuantity;
  document.getElementById("stock-modal-note").value =
    mode === "initial" ? "Stok awal operasional" : "";
  document.getElementById("stock-modal").classList.remove("hidden");
}

function closeStockModal() {
  document.getElementById("stock-modal").classList.add("hidden");
}

document.getElementById("stock-modal-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const variantId = Number(document.getElementById("stock-modal-variant-id").value);
  const mode = document.getElementById("stock-modal-mode").value;
  const qty = Number(document.getElementById("stock-modal-qty").value);
  const note = document.getElementById("stock-modal-note").value.trim();

  try {
    if (mode === "initial") {
      await apiFetch(`/api/inventory/${variantId}/initial-stock`, {
        method: "POST",
        body: JSON.stringify({ quantity: qty, recordedBy: state.user.username, note })
      });
    } else {
      await apiFetch(`/api/inventory/${variantId}/correct-stock`, {
        method: "POST",
        body: JSON.stringify({ physicalQuantity: qty, recordedBy: state.user.username, reason: note })
      });
    }
    closeStockModal();
    showToast("Stok berhasil diperbarui!");
    await loadInventoryPage();
  } catch (err) {
    showToast(err.message, "error");
  }
});

// ================= PAGE 4: DASHBOARD OWNER =================
async function loadDashboardPage() {
  try {
    const data = await apiFetch("/api/dashboard/today");
    document.getElementById("dashboard-date-label").textContent =
      `Ringkasan operasional tanggal ${data.date}`;

    document.getElementById("dashboard-kpis").innerHTML = `
      <div class="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm">
        <div class="text-xs text-slate-500">Total Pesanan Hari Ini</div>
        <div class="text-2xl font-bold text-slate-900 mt-1">${data.totalOrdersToday}</div>
      </div>
      <div class="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm">
        <div class="text-xs text-slate-500">Total Nilai Pesanan</div>
        <div class="text-2xl font-bold text-amber-700 mt-1">${formatRupiah(data.totalOrderValueToday)}</div>
      </div>
      <div class="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm">
        <div class="text-xs text-slate-500">Menunggu</div>
        <div class="text-2xl font-bold text-amber-600 mt-1">${data.statusSummary.menunggu}</div>
      </div>
      <div class="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm">
        <div class="text-xs text-slate-500">Diproses</div>
        <div class="text-2xl font-bold text-blue-600 mt-1">${data.statusSummary.diproses}</div>
      </div>
      <div class="bg-white rounded-2xl border border-amber-100 p-4 shadow-sm">
        <div class="text-xs text-slate-500">Selesai / Batal</div>
        <div class="text-2xl font-bold text-emerald-700 mt-1">${data.statusSummary.selesai} <span class="text-sm font-normal text-red-500">/ ${data.statusSummary.dibatalkan}</span></div>
      </div>
    `;

    const ordersBody = document.getElementById("dashboard-orders-body");
    if (data.todayOrders.length === 0) {
      ordersBody.innerHTML = `<tr><td colspan="5" class="px-3 py-8 text-center text-slate-400">Belum ada pesanan hari ini.</td></tr>`;
    } else {
      ordersBody.innerHTML = data.todayOrders
        .map(
          (o) => `
            <tr>
              <td class="px-3 py-2.5 font-bold text-amber-900">${o.queueCode}</td>
              <td class="px-3 py-2.5 text-slate-500 text-xs">${formatTimeWib(o.createdAtUtc)}</td>
              <td class="px-3 py-2.5 text-xs">${o.items.map((i) => `${i.quantity}x ${i.variantName}`).join(", ")}</td>
              <td class="px-3 py-2.5 font-semibold">${formatRupiah(o.totalAmount)}</td>
              <td class="px-3 py-2.5"><span class="badge badge-${o.status}">${o.status}</span></td>
            </tr>
          `
        )
        .join("");
    }

    document.getElementById("dashboard-stock-list").innerHTML = data.inventorySnapshot
      .map(
        (v) => `
          <div class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
            <div>
              <div class="text-sm font-semibold text-slate-800">${v.name}</div>
              <div class="text-xs text-slate-500">${formatRupiah(v.price)}</div>
            </div>
            <span class="badge ${v.stockQuantity <= 10 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}">
              ${v.stockQuantity} porsi
            </span>
          </div>
        `
      )
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ================= INIT =================
(() => {
  const saved = sessionStorage.getItem("cimol_user");
  if (saved) {
    try {
      state.user = JSON.parse(saved);
      enterApp();
    } catch {
      sessionStorage.removeItem("cimol_user");
    }
  }
})();
