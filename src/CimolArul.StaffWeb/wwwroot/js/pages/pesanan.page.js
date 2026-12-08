import { apiFetch, CURRENT_STAFF, formatRupiah } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { MenuVariantCard } from "/components/molecules/MenuVariantCard.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";
import { renderCartSummary } from "/components/organisms/CartSummary.js";

let variants = [];
let cart = {};
let notes = "";

const menuListEl = document.getElementById("menu-list");
const cartEl = document.getElementById("cart-container");

async function loadMenu() {
  try {
    variants = await apiFetch("/api/inventory");
    renderAll();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderAll() {
  menuListEl.innerHTML = variants
    .map((variant) => MenuVariantCard({ variant, qty: cart[variant.id] || 0 }))
    .join("");

  const entries = Object.entries(cart)
    .map(([id, qty]) => ({ variant: variants.find((v) => v.id === Number(id)), qty }))
    .filter((x) => x.variant && x.qty > 0);

  renderCartSummary(cartEl, {
    entries,
    notes,
    onNotesChange: (val) => {
      notes = val;
    },
    onReset: () => {
      cart = {};
      renderAll();
    },
    onSubmit: submitOrder
  });
}

menuListEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const delta = btn.dataset.action === "inc" ? 1 : -1;
  const variant = variants.find((v) => v.id === id);
  if (!variant) return;

  const next = (cart[id] || 0) + delta;
  if (next <= 0) delete cart[id];
  else if (next <= variant.stockQuantity) cart[id] = next;
  renderAll();
});

async function submitOrder() {
  const items = Object.entries(cart).map(([menuVariantId, quantity]) => ({
    menuVariantId: Number(menuVariantId),
    quantity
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

    cart = {};
    notes = "";
    document.getElementById("created-queue-code").textContent = created.queueCode;
    document.getElementById("created-queue-meta").textContent =
      `${formatRupiah(created.totalAmount)} • ${created.items.length} varian`;
    document.getElementById("queue-created-banner").classList.remove("hidden");

    showToast(`Antrean ${created.queueCode} tersimpan!`);
    await loadMenu();
  } catch (err) {
    showToast(err.message, "error");
  }
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Catat Pesanan", onRefresh: loadMenu });
mountBottomNav(document.getElementById("bottomnav-root"), "pesanan");
loadMenu();
