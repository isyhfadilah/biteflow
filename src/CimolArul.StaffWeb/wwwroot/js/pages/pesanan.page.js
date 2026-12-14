import { apiFetch, CURRENT_STAFF, formatRupiah } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { CimolMascot } from "/components/atoms/CimolMascots.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";

let overview = null;
let rows = []; // Setiap row = 1 pilihan (portionId, flavors[], quantity) dalam 1 antrean
let activeRowIndex = 0; // Hanya 1 kartu yang terbuka penuh agar layar tetap ringkas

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
    portionId: defaultPortionId(),
    flavors: defaultFlavor ? ["Asin"] : [],
    quantity: 1
  };
}

async function loadData() {
  try {
    const [inv, queue] = await Promise.all([
      apiFetch("/api/inventory"),
      apiFetch("/api/orders/queue")
    ]);
    overview = inv;
    if (rows.length === 0) {
      rows = [createEmptyRow(true)];
      activeRowIndex = 0;
    }

    const activeCount = queue.filter((o) => o.status === "Menunggu" || o.status === "Diproses").length;
    document.getElementById("hero-stock-info").textContent = `${overview.stock.availableKilograms} kg`;
    document.getElementById("hero-queue-info").textContent = `${activeCount} aktif`;

    renderAll();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderCollapsedRow(row, idx, portion, rowSubtotal) {
  const portionLabel = portion ? portion.name.replace("Cimol ", "") : "-";
  const flavorText = row.flavors.length > 0 ? row.flavors.join(", ") : "Belum pilih bumbu";
  const missingFlavor = row.flavors.length === 0;

  return `
    <div class="surface-card rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 ${missingFlavor ? "border-rose-200 bg-rose-50/40" : ""}">
      <button type="button" data-action="expand" data-row="${idx}" class="flex-1 text-left min-w-0">
        <div class="flex items-center gap-1.5 text-xs">
          <span class="px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 font-semibold text-[11px]">#${idx + 1}</span>
          <span class="font-semibold text-slate-800">${row.quantity}x ${portionLabel}</span>
          <span class="text-slate-300">·</span>
          <span class="${missingFlavor ? "text-rose-500" : "text-amber-700"} truncate">${flavorText}</span>
        </div>
      </button>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-xs font-semibold text-slate-700 tabular-nums">${formatRupiah(rowSubtotal)}</span>
        <button type="button" data-action="expand" data-row="${idx}" class="text-[11px] text-sky-600 font-medium hover:underline">Ubah</button>
        <button type="button" data-action="remove" data-row="${idx}" class="text-slate-400 hover:text-rose-500 text-sm leading-none px-0.5" title="Hapus">&times;</button>
      </div>
    </div>
  `;
}

function renderExpandedRow(row, idx, rowSubtotal) {
  const portionsHtml = overview.portions
    .map((p) => {
      const active = p.id === row.portionId;
      const cls = active
        ? "border-sky-400 bg-sky-50/70 text-sky-800"
        : "border-slate-200 bg-white text-slate-700 hover:border-sky-200";
      return `
        <button type="button" data-action="portion" data-row="${idx}" data-portion-id="${p.id}"
                class="rounded-xl border px-2.5 py-2 text-left transition ${cls}">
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
        ? "bg-amber-500 text-white border-amber-500"
        : "bg-white text-slate-600 border-slate-200 hover:border-amber-300";
      return `
        <button type="button" data-action="flavor" data-row="${idx}" data-flavor="${flavor}"
                class="px-3 py-1 rounded-full border text-xs font-medium transition ${cls}">
          ${active ? "✓ " : ""}${flavor}
        </button>
      `;
    })
    .join("");

  return `
    <section class="surface-card rounded-2xl p-3.5 space-y-3 border-sky-200">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-slate-700">
          ${rows.length > 1 ? `Porsi #${idx + 1} (Sedang Diisi)` : "Detail Pesanan"}
        </span>
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-sky-600 tabular-nums">${formatRupiah(rowSubtotal)}</span>
          ${
            rows.length > 1
              ? `<button type="button" data-action="remove" data-row="${idx}" class="text-[11px] text-rose-500 hover:text-rose-600 font-medium">Hapus</button>`
              : ""
          }
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2">${portionsHtml}</div>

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

function renderAll() {
  if (!overview) return;

  if (activeRowIndex >= rows.length) activeRowIndex = rows.length - 1;
  if (activeRowIndex < 0) activeRowIndex = 0;

  rowsEl.innerHTML = rows
    .map((row, idx) => {
      const portion = overview.portions.find((p) => p.id === row.portionId);
      const rowSubtotal = portion ? portion.price * row.quantity : 0;
      return idx === activeRowIndex
        ? renderExpandedRow(row, idx, rowSubtotal)
        : renderCollapsedRow(row, idx, portion, rowSubtotal);
    })
    .join("");

  let totalPrice = 0;
  let totalPorsi = 0;
  let totalGrams = 0;
  let allValid = rows.length > 0;

  for (const row of rows) {
    const p = overview.portions.find((x) => x.id === row.portionId);
    if (!p || row.flavors.length === 0 || row.quantity <= 0) {
      allValid = false;
      continue;
    }
    totalPrice += p.price * row.quantity;
    totalPorsi += row.quantity;
    totalGrams += p.doughGramsPerPortion * row.quantity;
  }

  summaryMetaEl.textContent = `${totalPorsi} porsi · ${totalGrams}g adonan`;
  totalEl.textContent = formatRupiah(totalPrice);
  submitBtn.disabled = !allValid;
  submitBtn.textContent = allValid
    ? `Buat 1 Antrean (${totalPorsi} porsi) · ${formatRupiah(totalPrice)}`
    : "Pilih minimal 1 bumbu di setiap porsi";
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

addRowBtn.addEventListener("click", () => {
  const current = rows[activeRowIndex];
  if (current && current.flavors.length === 0) {
    showToast("Pilih minimal 1 bumbu dulu sebelum tambah porsi lain.", "info");
    return;
  }
  rows.push(createEmptyRow(false));
  activeRowIndex = rows.length - 1;
  renderAll();
});

submitBtn.addEventListener("click", async () => {
  const payloadItems = rows.map((r) => ({
    menuVariantId: r.portionId,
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
    document.getElementById("created-queue-mascot").innerHTML = CimolMascot({
      variant: hasSpicy ? "spicy" : "happy",
      sizeClass: "w-10 h-10",
      animate: true
    });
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

mountTopBar(document.getElementById("topbar-root"), { subtitle: "Catat Pesanan", onRefresh: loadData });
mountBottomNav(document.getElementById("bottomnav-root"), "pesanan");
loadData();
