export function Button({
  label,
  variant = "primary",
  type = "button",
  id = "",
  disabled = false,
  className = "",
  attrs = ""
}) {
  const styles = {
    primary: "btn-bf-primary",
    soft: "bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/70",
    neutral: "bg-slate-100 hover:bg-slate-200/80 text-slate-700",
    success: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20",
    dangerSoft: "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/70"
  };

  const base = "rounded-xl font-semibold transition active:scale-[0.99] disabled:opacity-40 cursor-pointer";
  const idAttr = id ? `id="${id}"` : "";
  const disabledAttr = disabled ? "disabled" : "";

  return `<button type="${type}" ${idAttr} ${disabledAttr} ${attrs} class="${base} ${styles[variant] || styles.primary} ${className}">${label}</button>`;
}
