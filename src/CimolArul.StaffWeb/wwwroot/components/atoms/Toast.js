export function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md flex flex-col gap-2";
    document.body.appendChild(container);
  }

  const color =
    type === "error"
      ? "bg-rose-600"
      : type === "info"
        ? "bg-slate-800"
        : "bg-emerald-600";

  const el = document.createElement("div");
  el.className = `${color} text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold text-center`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
