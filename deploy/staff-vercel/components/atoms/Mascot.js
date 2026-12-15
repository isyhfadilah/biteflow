export const MASCOT_CUP_SRC = "/images/Kawaii%20Cimol%20Snack%20Cup.png";
export const MASCOT_BALL_SRC = "/images/Kawaii%20Golden%20Snack%20Ball.png";

export function Mascot({ type = "ball", sizeClass = "w-12 h-12", sticker = false, className = "" }) {
  const src = type === "cup" ? MASCOT_CUP_SRC : MASCOT_BALL_SRC;
  const alt = type === "cup" ? "Maskot Cup Cimol Aa Arul" : "Maskot Bola Cimol Aa Arul";

  if (sticker) {
    return `
      <div class="mascot-sticker inline-flex items-center justify-center p-1 shrink-0 ${className}">
        <img src="${src}" alt="${alt}" class="${sizeClass} object-contain select-none" />
      </div>
    `;
  }

  return `<img src="${src}" alt="${alt}" class="${sizeClass} object-contain mascot-blend select-none ${className}" />`;
}
