import { apiFetch, CURRENT_STAFF, formatRupiah, getCachedJson } from "/js/api.js?v=3";
import { showToast } from "/components/atoms/Toast.js";
import { CimolMascot } from "/components/atoms/CimolMascots.js";
import { mountTopBar } from "/components/organisms/TopBar.js?v=6";
import { mountBottomNav } from "/components/organisms/BottomNav.js";

let overview = null;
let rows = []; // { isCustom, portionId, customPrice, flavors[], quantity }
let activeRowIndex = 0;

const rowsEl = document.getElementById("portion-rows");
const addRowBtn = document.getElementById("add-row-btn");
const notesInput = document.getElementById("order-notes");
const summaryMetaEl = document.getElementById("order-summary-meta");
const totalEl = document.getElementById("order-total");
const submitBtn = document.getElementById("submit-order-btn");

function defaultPortionId() {
  if (!overview || overview.portions.length === 0) return null;
  return overview.portions[1]?.id || overview.portions[0].id;
}

function createEmptyRow(defaultFlavor = true) {
  return {
    isCustom: false,
    portionId: defaultPortionId(),
    customPrice: "",
    flavors: defaultFlavor ? ["Asin"] : [],
    quantity: 1
  };
}

function getRowMetrics(row) {
  if (row.isCustom) {
    const unitPrice = Number(row.customPrice) || 0;
    const doughPerPortion = unitPrice >= 1000 ? Math.max(20, Math.round(unitPrice / 50)) : 0;
    const valid = unitPrice >= 1000 && row.flavors.length > 0 && row.quantity > 0;
    return {
      label: unitPrice >= 1000 ? `Custom (${formatRupiah(unitPrice)})` : "Custom",
      unitPrice,
      doughPerPortion,
      subtotal: unitPrice * row.quantity,
      totalGrams: doughPerPortion * row.quantity,
      valid
    };
  }

  const portion = overview?.portions.find((p) => p.id === row.portionId);
  if (!portion) {
    return { label: "-", unitPrice: 0, doughPerPortion: 0, subtotal: 0, totalGrams: 0, valid: false };
  }
  return {
    label: portion.name.replace("Cimol ", ""),
    unitPrice: portion.price,
    doughPerPortion: portion.doughGramsPerPortion,
    subtotal: portion.price * row.quantity,
    totalGrams: portion.doughGramsPerPortion * row.quantity,
    valid: row.flavors.length > 0 && row.quantity > 0
  };
}

function applyOrderData(inv, queue) {
  overview = inv;
  if (rows.length === 0) {
    rows = [createEmptyRow(true)];
    activeRowIndex = 0;
  }

  const activeCount = queue.filter((o) => o.status === "Menunggu" || o.status === "Diproses").length;
  document.getElementById("hero-stock-info").textContent = `${overview.stock.availableKilograms} kg`;
  document.getElementById("hero-queue-info").textContent = `${activeCount} aktif`;

  renderAll();
}

async function loadData() {
  const cachedInv = getCachedJson("/api/inventory");
  const cachedQueue = getCachedJson("/api/orders/queue");
  if (cachedInv && cachedQueue) {
    applyOrderData(cachedInv, cachedQueue);
  }

  try {
    const [inv, queue] = await Promise.all([
      apiFetch("/api/inventory"),
      apiFetch("/api/orders/queue")
    ]);
    applyOrderData(inv, queue);
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderCollapsedRow(row, idx, metrics) {
  const flavorText = row.flavors.length > 0 ? row.flavors.join(", ") : "Belum pilih bumbu";
  const invalid = !metrics.valid;

  return `
    <div class="surface-card rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 ${invalid ? "border-rose-200 bg-rose-50/40" : ""}">
      <button type="button" data-action="expand" data-row="${idx}" class="flex-1 text-left min-w-0">
        <div class="flex items-center gap-1.5 text-xs">
          <span class="px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 font-semibold text-[11px]">#${idx + 1}</span>
          <span class="font-semibold text-slate-800 truncate">${row.quantity}x ${metrics.label}</span>
          <span class="text-slate-300">·</span>
          <span class="${row.flavors.length === 0 ? "text-rose-500" : "text-amber-700"} truncate">${flavorText}</span>
        </div>
      </button>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-xs font-semibold text-slate-700 tabular-nums">${formatRupiah(metrics.subtotal)}</span>
        <button type="button" data-action="expand" data-row="${idx}" class="text-[11px] text-sky-600 font-medium hover:underline">Ubah</button>
        <button type="button" data-action="remove" data-row="${idx}" class="text-slate-400 hover:text-rose-500 text-sm leading-none px-0.5" title="Hapus">&times;</button>
      </div>
    </div>
  `;
}

function renderExpandedRow(row, idx, metrics) {
  const portionsHtml = overview.portions
    .map((p) => {
      const active = !row.isCustom && p.id === row.portionId;
      const cls = active
        ? "portion-card-active text-sky-900"
        : "border-slate-200/90 bg-white text-slate-700 hover:border-sky-200";
      return `
        <button type="button" data-action="portion" data-row="${idx}" data-portion-id="${p.id}"
                class="relative rounded-xl border px-2.5 py-2.5 text-left transition active:scale-[0.98] ${cls}">
          ${active ? `<span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-sky-500"></span>` : ""}
          <div class="text-xs font-semibold truncate">${p.name.replace("Cimol ", "")}</div>
          <div class="text-[11px] font-semibold text-sky-600 tabular-nums mt-0.5">${formatRupiah(p.price)}</div>
        </button>
      `;
    })
    .join("");

  const flavorsHtml = overview.allowedFlavors
    .map((flavor) => {
      const active = row.flavors.includes(flavor);
      const cls = active
        ? "chip-flavor-active"
        : "bg-white text-slate-600 border-slate-200 hover:border-amber-300";
      return `
        <button type="button" data-action="flavor" data-row="${idx}" data-flavor="${flavor}"
                class="px-3 py-1.5 rounded-full border text-xs font-medium transition active:scale-95 ${cls}">
          ${active ? "✓ " : ""}${flavor}
        </button>
      `;
    })
    .join("");

  const customInputBorder = row.isCustom
    ? "border-sky-400 bg-sky-50/40"
    : "border-slate-200 bg-slate-50/60";

  return `
    <section class="surface-card rounded-2xl p-3.5 space-y-3 border-sky-200">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-700">
          ${rows.length > 1 ? `Porsi #${idx + 1} (Sedang Diisi)` : "Detail Pesanan"}
        </span>
        <div class="flex items-center gap-2">
          <span id="row-subtotal-${idx}" class="text-xs font-semibold text-sky-600 tabular-nums">${formatRupiah(metrics.subtotal)}</span>
          ${
            rows.length > 1
              ? `<button type="button" data-action="remove" data-row="${idx}" class="text-[11px] text-rose-500 hover:text-rose-600 font-medium">Hapus</button>`
              : ""
          }
        </div>
      </div>

      <!-- 3 Tombol Porsi Cepat + 1 Input Nominal Langsung -->
      <div class="space-y-2">
        <div id="portion-grid-${idx}" class="grid grid-cols-3 gap-2">${portionsHtml}</div>
        <div class="relative flex items-center">
          <span class="absolute left-3 text-xs font-medium text-slate-400">Rp</span>
          <input id="custom-price-input-${idx}"
                 data-action="custom-input"
                 data-row="${idx}"
                 type="text"
                 inputmode="numeric"
                 pattern="[0-9]*"
                 value="${row.isCustom ? row.customPrice : ""}"
                 placeholder="Atau ketik nominal lain (mis. 7000)"
                 class="w-full pl-9 pr-16 py-2 rounded-xl border text-xs font-medium text-slate-800 placeholder:text-slate-400 tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-400 transition ${customInputBorder}" />
          <span id="custom-grams-hint-${idx}" class="absolute right-3 text-[11px] text-sky-600 font-medium tabular-nums pointer-events-none">
            ${row.isCustom && metrics.doughPerPortion > 0 ? `≈ ${metrics.doughPerPortion}g` : ""}
          </span>
        </div>
      </div>

      <div>
        <div class="text-[11px] text-slate-400 mb-1.5">Bumbu (bisa pilih 1 atau mix):</div>
        <div class="flex flex-wrap gap-1.5">${flavorsHtml}</div>
      </div>

      <div class="flex items-center justify-between pt-1 border-t border-slate-100">
        <span class="text-xs text-slate-500">Jumlah porsi (rasa sama)</span>
        <div class="flex items-center gap-1.5">
          <button type="button" data-action="dec" data-row="${idx}" ${row.quantity <= 1 ? "disabled" : ""}
                  class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200/80 disabled:opacity-35 text-slate-700 font-medium">-</button>
          <span class="w-6 text-center font-semibold text-sm text-slate-800 tabular-nums">${row.quantity}</span>
          <button type="button" data-action="inc" data-row="${idx}"
                  class="w-7 h-7 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-medium">+</button>
        </div>
      </div>
    </section>
  `;
}

function updateOrderTotalsUI() {
  let totalPrice = 0;
  let totalPorsi = 0;
  let totalGrams = 0;
  let allValid = rows.length > 0;

  for (const row of rows) {
    const m = getRowMetrics(row);
    if (!m.valid) {
      allValid = false;
      continue;
    }
    totalPrice += m.subtotal;
    totalPorsi += row.quantity;
    totalGrams += m.totalGrams;
  }

  summaryMetaEl.textContent = `${totalPorsi} porsi · ${totalGrams}g adonan`;
  totalEl.textContent = formatRupiah(totalPrice);
  submitBtn.disabled = !allValid;
  submitBtn.textContent = allValid
    ? `Buat 1 Antrean (${totalPorsi} porsi) · ${formatRupiah(totalPrice)}`
    : "Lengkapi nominal (min. Rp 1.000) & bumbu";
}

function renderAll() {
  if (!overview) return;

  if (activeRowIndex >= rows.length) activeRowIndex = rows.length - 1;
  if (activeRowIndex < 0) activeRowIndex = 0;

  rowsEl.innerHTML = rows
    .map((row, idx) => {
      const metrics = getRowMetrics(row);
      return idx === activeRowIndex
        ? renderExpandedRow(row, idx, metrics)
        : renderCollapsedRow(row, idx, metrics);
    })
    .join("");

  updateOrderTotalsUI();
}

rowsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const idx = Number(btn.dataset.row);
  const action = btn.dataset.action;
  const row = rows[idx];
  if (!row) return;

  if (action === "expand") {
    activeRowIndex = idx;
  } else if (action === "portion") {
    row.isCustom = false;
    row.customPrice = "";
    row.portionId = Number(btn.dataset.portionId);
  } else if (action === "flavor") {
    const f = btn.dataset.flavor;
    if (row.flavors.includes(f)) row.flavors = row.flavors.filter((x) => x !== f);
    else row.flavors = [...row.flavors, f];
  } else if (action === "inc") {
    row.quantity += 1;
  } else if (action === "dec" && row.quantity > 1) {
    row.quantity -= 1;
  } else if (action === "remove" && rows.length > 1) {
    rows.splice(idx, 1);
    if (activeRowIndex >= rows.length) activeRowIndex = rows.length - 1;
  }

  renderAll();
});

// Ketik nominal langsung -> otomatis pindah ke mode Custom tanpa kehilangan fokus keyboard
rowsEl.addEventListener("input", (e) => {
  const input = e.target.closest('input[data-action="custom-input"]');
  if (!input) return;

  const idx = Number(input.dataset.row);
  const row = rows[idx];
  if (!row) return;

  const cleaned = input.value.replace(/[^\d]/g, "");
  if (input.value !== cleaned) input.value = cleaned;

  const raw = cleaned.trim();
  if (raw === "") {
    row.isCustom = false;
    row.customPrice = "";
  } else {
    row.isCustom = true;
    row.customPrice = Number(raw) || 0;
  }

  // Update highlight tombol porsi tanpa re-render input
  const grid = document.getElementById(`portion-grid-${idx}`);
  if (grid) {
    grid.querySelectorAll('button[data-action="portion"]').forEach((btn) => {
      const isSelected = !row.isCustom && Number(btn.dataset.portionId) === row.portionId;
      btn.className = `relative rounded-xl border px-2.5 py-2.5 text-left transition active:scale-[0.98] ${
        isSelected
          ? "portion-card-active text-sky-900"
          : "border-slate-200/90 bg-white text-slate-700 hover:border-sky-200"
      }`;
      const existingDot = btn.querySelector("span.rounded-full");
      if (isSelected && !existingDot) {
        btn.insertAdjacentHTML("afterbegin", `<span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-sky-500"></span>`);
      } else if (!isSelected && existingDot) {
        existingDot.remove();
      }
    });
  }

  const m = getRowMetrics(row);
  const subEl = document.getElementById(`row-subtotal-${idx}`);
  if (subEl) subEl.textContent = formatRupiah(m.subtotal);

  const hintEl = document.getElementById(`custom-grams-hint-${idx}`);
  if (hintEl) {
    hintEl.textContent = row.isCustom && m.doughPerPortion > 0 ? `≈ ${m.doughPerPortion}g` : "";
  }

  updateOrderTotalsUI();
});

addRowBtn.addEventListener("click", () => {
  const current = rows[activeRowIndex];
  if (current && !getRowMetrics(current).valid) {
    showToast("Lengkapi nominal & minimal 1 bumbu dulu sebelum tambah porsi lain.", "info");
    return;
  }
  rows.push(createEmptyRow(false));
  activeRowIndex = rows.length - 1;
  renderAll();
});

submitBtn.addEventListener("click", async () => {
  const payloadItems = rows.map((r) => ({
    menuVariantId: r.isCustom ? null : r.portionId,
    customPrice: r.isCustom ? Number(r.customPrice) : null,
    flavors: overview.allowedFlavors.filter((f) => r.flavors.includes(f)),
    quantity: r.quantity
  }));

  submitBtn.disabled = true;
  try {
    const created = await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        recordedBy: CURRENT_STAFF.username,
        notes: notesInput.value.trim() || null,
        items: payloadItems
      })
    });

    rows = [createEmptyRow(true)];
    activeRowIndex = 0;
    notesInput.value = "";

    const hasSpicy = created.items.some((i) =>
      i.flavors.includes("Pedas") || i.flavors.includes("Balado")
    );
    const mascotEl = document.getElementById("created-queue-mascot");
    if (mascotEl) {
      mascotEl.innerHTML = CimolMascot({
        variant: hasSpicy ? "spicy" : "happy",
        sizeClass: "w-10 h-10",
        animate: true
      });
    }
    document.getElementById("created-queue-code").textContent = created.queueCode;
    document.getElementById("created-queue-meta").textContent =
      `${formatRupiah(created.totalAmount)} · ${created.items.reduce((s, i) => s + i.quantity, 0)} porsi`;
    document.getElementById("queue-created-banner").classList.remove("hidden");

    showToast(`1 Antrean ${created.queueCode} berhasil dibuat!`);
    await loadData();
  } catch (err) {
    showToast(err.message, "error");
    renderAll();
  }
});

const closeBannerBtn = document.getElementById("close-queue-banner");
if (closeBannerBtn) {
  closeBannerBtn.addEventListener("click", () => {
    document.getElementById("queue-created-banner").classList.add("hidden");
  });
}

const heroHomeMascot = document.getElementById("hero-home-mascot");
if (heroHomeMascot) {
  heroHomeMascot.innerHTML = CimolMascot({ variant: "happy", sizeClass: "w-10 h-10", animate: true });
}

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Catat Pesanan" });
mountBottomNav(document.getElementById("bottomnav-root"), "pesanan");
loadData();
