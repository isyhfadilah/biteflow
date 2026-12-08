import { apiFetch, CURRENT_STAFF, formatRupiah } from "/js/api.js";
import { showToast } from "/components/atoms/Toast.js";
import { mountTopBar } from "/components/organisms/TopBar.js";
import { mountBottomNav } from "/components/organisms/BottomNav.js";

let overview = null;
let rows = []; // Setiap row = 1 pilihan (portionId, flavors[], quantity) dalam 1 antrean yang sama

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
    overview = await apiFetch("/api/inventory");
    if (rows.length === 0) {
      rows = [createEmptyRow(true)];
    }

    document.getElementById("hero-stock-info").textContent =
      `Sisa adonan: ${overview.stock.availableKilograms} kg (${overview.stock.availableGrams.toLocaleString("id-ID")} g)`;

    renderAll();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderAll() {
  if (!overview) return;

  rowsEl.innerHTML = rows
    .map((row, idx) => {
      const portion = overview.portions.find((p) => p.id === row.portionId);
      const rowSubtotal = portion ? portion.price * row.quantity : 0;

      const portionsHtml = overview.portions
        .map((p) => {
          const active = p.id === row.portionId;
          const cls = active
            ? "border-sky-400 bg-sky-50/70 text-sky-800"
            : "border-slate-200 bg-white text-slate-700 hover:border-sky-200";
          return `
            <button type="button" data-action="portion" data-row="${idx}" data-portion-id="${p.id}"
                    class="rounded-xl border p-2 text-left transition ${cls}">
              <div class="text-xs font-semibold truncate">${p.name.replace("Cimol ", "")}</div>
              <div class="text-[11px] font-semibold text-sky-600 tabular-nums">${formatRupiah(p.price)}</div>
            </button>
          `;
        })
        .join("");

      const flavorsHtml = overview.allowedFlavors
        .map((flavor) => {
          const active = row.flavors.includes(flavor);
          const cls = active
            ? "bg-sky-500 text-white border-sky-500"
            : "bg-white text-slate-600 border-slate-200 hover:border-sky-300";
          return `
            <button type="button" data-action="flavor" data-row="${idx}" data-flavor="${flavor}"
                    class="px-3 py-1 rounded-full border text-xs font-medium transition ${cls}">
              ${active ? "✓ " : ""}${flavor}
            </button>
          `;
        })
        .join("");

      return `
        <section class="surface-card rounded-2xl p-3.5 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-700">
              ${rows.length > 1 ? `Porsi #${idx + 1}` : "Detail Pesanan"}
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
    })
    .join("");

  // Hitung total keseluruhan 1 antrean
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

  if (action === "portion") {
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
  }

  renderAll();
});

addRowBtn.addEventListener("click", () => {
  rows.push(createEmptyRow(false));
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

    // Reset kembali jadi 1 blok bersih untuk pembeli berikutnya
    rows = [createEmptyRow(true)];
    notesInput.value = "";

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
