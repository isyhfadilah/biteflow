export function Badge({ label, variant = "sky" }) {
  const variants = {
    sky: "bg-sky-100 text-sky-700",
    rose: "bg-rose-100 text-rose-700",
    emerald: "bg-emerald-100 text-emerald-700",
    Menunggu: "badge-Menunggu",
    Diproses: "badge-Diproses",
    Selesai: "badge-Selesai",
    Dibatalkan: "badge-Dibatalkan"
  };
  const cls = variants[variant] || variants.sky;
  return `<span class="badge ${cls}">${label}</span>`;
}
