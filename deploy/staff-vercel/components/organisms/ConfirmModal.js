import { Button } from "/components/atoms/Button.js";

/**
 * Reusable BiteFlow Mobile Bottom-Sheet Confirmation Modal
 */
export function createConfirmModal(targetEl) {
  targetEl.innerHTML = `
    <div id="confirm-modal-backdrop" class="hidden fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5 border border-slate-200 space-y-4" style="animation: fadeSlideUp 0.18s ease-out;">
        <div class="space-y-1">
          <h3 id="confirm-modal-title" class="text-base font-semibold text-slate-900">Konfirmasi</h3>
          <p id="confirm-modal-message" class="text-xs text-slate-500 leading-relaxed"></p>
        </div>
        <div class="flex gap-2 pt-1">
          ${Button({ id: "confirm-modal-cancel", label: "Kembali", variant: "neutral", className: "flex-1 py-2.5 text-xs" })}
          ${Button({ id: "confirm-modal-ok", label: "Ya, Lanjutkan", variant: "dangerSoft", className: "flex-1 py-2.5 text-xs" })}
        </div>
      </div>
    </div>
  `;

  const backdrop = targetEl.querySelector("#confirm-modal-backdrop");
  const titleEl = targetEl.querySelector("#confirm-modal-title");
  const msgEl = targetEl.querySelector("#confirm-modal-message");
  const cancelBtn = targetEl.querySelector("#confirm-modal-cancel");
  const okBtn = targetEl.querySelector("#confirm-modal-ok");

  let onConfirmHandler = null;

  const close = () => {
    backdrop.classList.add("hidden");
    onConfirmHandler = null;
  };

  cancelBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  okBtn.addEventListener("click", async () => {
    const handler = onConfirmHandler;
    close();
    if (handler) await handler();
  });

  return {
    open({ title, message, confirmLabel = "Ya, Batalkan", onConfirm }) {
      titleEl.textContent = title;
      msgEl.textContent = message;
      okBtn.textContent = confirmLabel;
      onConfirmHandler = onConfirm;
      backdrop.classList.remove("hidden");
    }
  };
}
