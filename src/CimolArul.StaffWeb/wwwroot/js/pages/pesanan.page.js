import { apiFetch, CURRENT_STAFF, formatRupiah } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { renderCartSummary } from "/components/organisms/CartSummary.js";

let overview = null;
let selectedPortionId = null;
let selectedFlavors = ["Asin"];
let builderQty = 1;
let cartItems = []; // [{ portion, flavors: string[], quantity }]
let notes = "";

const portionEl = document.getElementById("portion-selector");
const flavorEl = document.getElementById("flavor-selector");
const qtyEl = document.getElementById("builder-qty");
const addBtn = document.getElementById("builder-add-btn");
const cartEl = document.getElementById("cart-container");

async function loadData() {
  try {
    overview = await apiFetch("/api/inventory");
    if (!selectedPortionId && overview.portions.length > 0) {
      selectedPortionId = overview.portions[1]?.id || overview.portions[0].id;
    }

    document.getElementById("hero-stock-info").textContent =
      `Sisa adonan: ${overview.stock.availableKilograms} kg (${overview.stock.availableGrams.toLocaleString("id-ID")} g)`;

    renderBuilder();
    renderCart();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderBuilder() {
  if (!overview) return;

  portionEl.innerHTML = overview.portions
    .map((p) => {
      const active = p.id === selectedPortionId;
      const cls = active
        ? "border-sky-400 bg-sky-50/70 text-sky-800"
        : "border-slate-200 bg-white text-slate-700 hover:border-sky-200";
      return `
        <button type="button" data-portion-id="${p.id}"
                class="rounded-xl border p-2.5 text-left transition ${cls}">
          <div class="text-xs font-semibold truncate">${p.name.replace("Cimol ", "")}</div>
          <div class="text-xs font-semibold text-sky-600 mt-0.5 tabular-nums">${formatRupiah(p.price)}</div>
          <div class="text-[10px] text-slate-400 mt-0.5">${p.doughGramsPerPortion}g</div>
        </button>
      `;
    })
    .join("");

  flavorEl.innerHTML = overview.allowedFlavors
    .map((flavor) => {
      const active = selectedFlavors.includes(flavor);
      const cls = active
        ? "bg-sky-500 text-white border-sky-500"
        : "bg-white text-slate-600 border-slate-200 hover:border-sky-300";
      return `
        <button type="button" data-flavor="${flavor}"
                class="px-3.5 py-1.5 rounded-full border text-xs font-medium transition ${cls}">
          ${active ? "✓ " : ""}${flavor}
        </button>
      `;
    })
    .join("");

  qtyEl.textContent = String(builderQty);
  addBtn.disabled = !selectedPortionId || selectedFlavors.length === 0;
}

function renderCart() {
  renderCartSummary(cartEl, {
    items: cartItems,
    notes,
    onNotesChange: (val) => {
      notes = val;
    },
    onRemoveItem: (index) => {
      cartItems.splice(index, 1);
      renderCart();
    },
    onReset: () => {
      cartItems = [];
      renderCart();
    },
    onSubmit: submitOrder
  });
}

portionEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-portion-id]");
  if (!btn) return;
  selectedPortionId = Number(btn.dataset.portionId);
  renderBuilder();
});

flavorEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-flavor]");
  if (!btn) return;
  const flavor = btn.dataset.flavor;
  if (selectedFlavors.includes(flavor)) {
    selectedFlavors = selectedFlavors.filter((f) => f !== flavor);
  } else {
    selectedFlavors = [...selectedFlavors, flavor];
  }
  renderBuilder();
});

document.getElementById("builder-dec").addEventListener("click", () => {
  if (builderQty > 1) {
    builderQty -= 1;
    renderBuilder();
  }
});

document.getElementById("builder-inc").addEventListener("click", () => {
  builderQty += 1;
  renderBuilder();
});

addBtn.addEventListener("click", () => {
  if (!overview || !selectedPortionId || selectedFlavors.length === 0) return;
  const portion = overview.portions.find((p) => p.id === selectedPortionId);
  if (!portion) return;

  const sortedFlavors = overview.allowedFlavors.filter((f) => selectedFlavors.includes(f));
  const key = `${portion.id}|${sortedFlavors.join(",")}`;
  const existing = cartItems.find((i) => `${i.portion.id}|${i.flavors.join(",")}` === key);

  if (existing) {
    existing.quantity += builderQty;
  } else {
    cartItems.push({ portion, flavors: sortedFlavors, quantity: builderQty });
  }

  builderQty = 1;
  renderBuilder();
  renderCart();
  showToast(`Ditambahkan: ${portion.name} (${sortedFlavors.join(", ")})`, "info");
});

async function submitOrder() {
  const items = cartItems.map((i) => ({
    menuVariantId: i.portion.id,
    flavors: i.flavors,
    quantity: i.quantity
  }));

  try {
    const created = await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        recordedBy: CURRENT_STAFF.username,
        notes: notes.trim() || null,
        items
      })
    });

    cartItems = [];
    notes = "";
    document.getElementById("created-queue-code").textContent = created.queueCode;
    document.getElementById("created-queue-meta").textContent =
      `${formatRupiah(created.totalAmount)} • ${created.totalDoughGrams}g adonan`;
    document.getElementById("queue-created-banner").classList.remove("hidden");

    showToast(`Antrean ${created.queueCode} tersimpan!`);
    await loadData();
  } catch (err) {
    showToast(err.message, "error");
  }
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Catat Pesanan", onRefresh: loadData });
mountBottomNav(document.getElementById("bottomnav-root"), "pesanan");
loadData();
