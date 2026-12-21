/**
 * BiteFlow Kawaii Cimol Mascots — Pure Coded SVG Illustrations
 * Variants: "happy" | "spicy" | "cooking" | "staff" | "sleepy" | "worried" | "cup"
 */
export function CimolMascot({ variant = "happy", sizeClass = "w-12 h-12", animate = false, className = "" } = {}) {
  const animCls = animate ? "cimol-float" : "";
  const wrap = (inner, viewBox = "0 0 64 64") =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" class="${sizeClass} shrink-0 select-none ${animCls} ${className}" aria-hidden="true">${inner}</svg>`;

  if (variant === "staff") {
    return wrap(`
      <!-- Staff Body / Shoulders with Flow Sky Apron -->
      <path d="M13 64C13 51.5 21 45 32 45C43 45 51 51.5 51 64H13Z" fill="#2B90E8"/>
      <!-- Apron Straps & Chest Bib -->
      <path d="M22 47.5L23.5 64H40.5L42 47.5C39 46.2 35.6 45.5 32 45.5C28.4 45.5 25 46.2 22 47.5Z" fill="#1D78CA"/>
      <rect x="26.5" y="53.5" width="11" height="6.5" rx="2" fill="#FFFFFF" opacity="0.22"/>
      <!-- White Collar Trim -->
      <path d="M25.5 46.2C27.5 48.8 36.5 48.8 38.5 46.2" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <!-- Tiny Cute Hands -->
      <circle cx="17.5" cy="57.5" r="3.4" fill="#FBBF24"/>
      <circle cx="46.5" cy="57.5" r="3.4" fill="#FBBF24"/>
      <!-- Mini Chef Hat -->
      <path d="M23 16.5C20.5 16.5 19.2 14 21 12.2C21.8 11.4 23 11.2 24 11.5C25 9 28 7.5 32 7.5C36 7.5 39 9 40 11.5C41 11.2 42.2 11.4 43 12.2C44.8 14 43.5 16.5 41 16.5H23Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>
      <rect x="23" y="15.5" width="18" height="3.8" rx="1.4" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3"/>
      <!-- Golden Cimol Head -->
      <circle cx="32" cy="33" r="15.5" fill="#FBBF24"/>
      <circle cx="32" cy="33" r="15.5" fill="url(#cm-grad-staff)"/>
      <defs>
        <radialGradient id="cm-grad-staff" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(26 26) rotate(50) scale(21)">
          <stop stop-color="#FEF08A"/>
          <stop offset="0.55" stop-color="#FBBF24"/>
          <stop offset="1" stop-color="#EA8C15"/>
        </radialGradient>
      </defs>
      <!-- Subtle bumbu speckles -->
      <ellipse cx="23.5" cy="25" rx="1.6" ry="1" transform="rotate(-18 23.5 25)" fill="#4D7C0F"/>
      <circle cx="41" cy="27" r="1.2" fill="#DC2626"/>
      <!-- Warm Kawaii Face -->
      <circle cx="26.5" cy="33" r="2.1" fill="#3B1D0A"/>
      <circle cx="37.5" cy="33" r="2.1" fill="#3B1D0A"/>
      <circle cx="25.8" cy="32.2" r="0.7" fill="#FFFFFF"/>
      <circle cx="36.8" cy="32.2" r="0.7" fill="#FFFFFF"/>
      <ellipse cx="22.5" cy="36.2" rx="2.7" ry="1.5" fill="#FB7185" opacity="0.7"/>
      <ellipse cx="41.5" cy="36.2" rx="2.7" ry="1.5" fill="#FB7185" opacity="0.7"/>
      <path d="M29.2 36.2C30.2 38.4 33.8 38.4 34.8 36.2" stroke="#3B1D0A" stroke-width="1.8" stroke-linecap="round"/>
    `);
  }

  if (variant === "cooking") {
    return wrap(`
      <!-- Subtle warm steam -->
      <path d="M22 10C22 7.5 24 7.5 24 5" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>
      <path d="M42 10C42 7.5 44 7.5 44 5" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>
      <!-- Mini Chef Hat -->
      <path d="M22 21C19 21 17.5 18 19.5 15.8C20.5 14.7 22 14.5 23.2 14.8C24.2 12 27.5 10.5 32 10.5C36.5 10.5 39.8 12 40.8 14.8C42 14.5 43.5 14.7 44.5 15.8C46.5 18 45 21 42 21H22Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
      <rect x="22" y="20" width="20" height="4.5" rx="1.5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>
      <!-- Golden Cimol Body -->
      <circle cx="32" cy="40" r="18" fill="#FBBF24"/>
      <circle cx="32" cy="40" r="18" fill="url(#cm-grad-cook)"/>
      <defs>
        <radialGradient id="cm-grad-cook" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(25 32) rotate(50) scale(24)">
          <stop stop-color="#FDE68A"/>
          <stop offset="0.55" stop-color="#FBBF24"/>
          <stop offset="1" stop-color="#EA8C15"/>
        </radialGradient>
      </defs>
      <!-- Daun jeruk & cabai speckles -->
      <ellipse cx="22" cy="31" rx="2" ry="1.2" transform="rotate(-20 22 31)" fill="#4D7C0F"/>
      <circle cx="43" cy="33" r="1.3" fill="#DC2626"/>
      <circle cx="20" cy="46" r="1.2" fill="#D97706"/>
      <ellipse cx="42" cy="49" rx="1.8" ry="1.1" transform="rotate(25 42 49)" fill="#4D7C0F"/>
      <!-- Determined happy eyes & blush -->
      <circle cx="25.5" cy="39" r="2.2" fill="#3B1D0A"/>
      <circle cx="38.5" cy="39" r="2.2" fill="#3B1D0A"/>
      <circle cx="24.8" cy="38.3" r="0.7" fill="#FFFFFF"/>
      <circle cx="37.8" cy="38.3" r="0.7" fill="#FFFFFF"/>
      <ellipse cx="21" cy="42.5" rx="3" ry="1.8" fill="#FB7185" opacity="0.65"/>
      <ellipse cx="43" cy="42.5" rx="3" ry="1.8" fill="#FB7185" opacity="0.65"/>
      <path d="M28.5 42.5C29.5 45 34.5 45 35.5 42.5" stroke="#3B1D0A" stroke-width="2" stroke-linecap="round"/>
    `);
  }

  if (variant === "spicy") {
    return wrap(`
      <!-- Tiny fire / spicy puff -->
      <path d="M47 13C49.5 16 51 19 48.5 22C46.5 24 43 22.5 43.5 19.5C44 17 46 15.5 47 13Z" fill="#FB7185"/>
      <path d="M47 16.5C48 18 48.5 19.5 47.3 20.8C46.5 21.6 45.2 21 45.5 19.8C45.8 18.7 46.5 17.8 47 16.5Z" fill="#FDE047"/>
      <!-- Golden Cimol Body -->
      <circle cx="31" cy="36" r="20" fill="#F59E0B"/>
      <circle cx="31" cy="36" r="20" fill="url(#cm-grad-spicy)"/>
      <defs>
        <radialGradient id="cm-grad-spicy" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(24 27) rotate(50) scale(28)">
          <stop stop-color="#FDE047"/>
          <stop offset="0.55" stop-color="#F59E0B"/>
          <stop offset="1" stop-color="#DC5815"/>
        </radialGradient>
      </defs>
      <!-- Red chili flakes -->
      <circle cx="20" cy="26" r="1.5" fill="#DC2626"/>
      <circle cx="39" cy="24" r="1.4" fill="#DC2626"/>
      <ellipse cx="22" cy="47" rx="2" ry="1.2" transform="rotate(-20 22 47)" fill="#4D7C0F"/>
      <circle cx="42" cy="45" r="1.5" fill="#DC2626"/>
      <!-- Playful > < spicy eyes -->
      <path d="M21.5 32.5L26 35L21.5 37.5" stroke="#3B1D0A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40.5 32.5L36 35L40.5 37.5" stroke="#3B1D0A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="19.5" cy="39.5" rx="3.2" ry="1.9" fill="#FB7185" opacity="0.75"/>
      <ellipse cx="42.5" cy="39.5" rx="3.2" ry="1.9" fill="#FB7185" opacity="0.75"/>
      <path d="M27.5 39C28.5 42.5 33.5 42.5 34.5 39Z" fill="#3B1D0A"/>
      <path d="M29.2 40.8C30.2 42.2 31.8 42.2 32.8 40.8" fill="#FB7185"/>
    `);
  }

  if (variant === "sleepy") {
    return wrap(`
      <!-- Little zZ -->
      <text x="44" y="18" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="700" fill="#60A5FA">z</text>
      <text x="50" y="13" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#38BDF8">Z</text>
      <!-- Cozy Golden Cimol -->
      <circle cx="30" cy="37" r="19.5" fill="#FBBF24"/>
      <circle cx="30" cy="37" r="19.5" fill="url(#cm-grad-sleep)"/>
      <defs>
        <radialGradient id="cm-grad-sleep" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(23 28) rotate(50) scale(26)">
          <stop stop-color="#FEF08A"/>
          <stop offset="0.55" stop-color="#FBBF24"/>
          <stop offset="1" stop-color="#E58E12"/>
        </radialGradient>
      </defs>
      <ellipse cx="21" cy="27" rx="1.8" ry="1.1" transform="rotate(-15 21 27)" fill="#4D7C0F"/>
      <circle cx="40" cy="28" r="1.2" fill="#D97706"/>
      <!-- Closed peaceful eyes -->
      <path d="M21 36.5C22.5 38.5 25 38.5 26.5 36.5" stroke="#3B1D0A" stroke-width="2" stroke-linecap="round"/>
      <path d="M33.5 36.5C35 38.5 37.5 38.5 39 36.5" stroke="#3B1D0A" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="19" cy="40.5" rx="3" ry="1.7" fill="#FB7185" opacity="0.55"/>
      <ellipse cx="41" cy="40.5" rx="3" ry="1.7" fill="#FB7185" opacity="0.55"/>
      <circle cx="30" cy="41.5" r="1.8" fill="#3B1D0A"/>
    `);
  }

  if (variant === "worried") {
    return wrap(`
      <!-- Sweat drop -->
      <path d="M49 20C49 20 53 25 53 27.5C53 29.7 51.2 31.5 49 31.5C46.8 31.5 45 29.7 45 27.5C45 25 49 20 49 20Z" fill="#38BDF8"/>
      <circle cx="47.8" cy="27" r="1" fill="#E0F2FE"/>
      <!-- Golden Cimol -->
      <circle cx="30" cy="36" r="19.5" fill="#FBBF24"/>
      <circle cx="30" cy="36" r="19.5" fill="url(#cm-grad-worry)"/>
      <defs>
        <radialGradient id="cm-grad-worry" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(23 27) rotate(50) scale(26)">
          <stop stop-color="#FDE68A"/>
          <stop offset="0.55" stop-color="#FBBF24"/>
          <stop offset="1" stop-color="#E58E12"/>
        </radialGradient>
      </defs>
      <ellipse cx="22" cy="25" rx="1.8" ry="1.1" transform="rotate(-15 22 25)" fill="#4D7C0F"/>
      <!-- Worried eyebrows & eyes -->
      <path d="M21 31L25.5 29.5" stroke="#3B1D0A" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M39 31L34.5 29.5" stroke="#3B1D0A" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="23.5" cy="35.5" r="2.2" fill="#3B1D0A"/>
      <circle cx="36.5" cy="35.5" r="2.2" fill="#3B1D0A"/>
      <circle cx="22.8" cy="34.8" r="0.7" fill="#FFFFFF"/>
      <circle cx="35.8" cy="34.8" r="0.7" fill="#FFFFFF"/>
      <ellipse cx="19" cy="39.5" rx="2.8" ry="1.6" fill="#FB7185" opacity="0.6"/>
      <ellipse cx="41" cy="39.5" rx="2.8" ry="1.6" fill="#FB7185" opacity="0.6"/>
      <!-- Wavy mouth -->
      <path d="M26 41.5C27.5 40 28.8 40 30 41.5C31.2 43 32.5 43 34 41.5" stroke="#3B1D0A" stroke-width="1.9" stroke-linecap="round"/>
    `);
  }

  if (variant === "cup") {
    return wrap(`
      <!-- 3 Kawaii Cimol Balls Peeking -->
      <circle cx="21" cy="24" r="9.5" fill="#F59E0B"/>
      <circle cx="43" cy="24" r="9.5" fill="#F59E0B"/>
      <circle cx="32" cy="19" r="11" fill="#FBBF24"/>
      <!-- Mini faces on top cimol -->
      <circle cx="28.5" cy="18.5" r="1.4" fill="#3B1D0A"/>
      <circle cx="35.5" cy="18.5" r="1.4" fill="#3B1D0A"/>
      <ellipse cx="26" cy="20.5" rx="1.8" ry="1" fill="#FB7185" opacity="0.7"/>
      <ellipse cx="38" cy="20.5" rx="1.8" ry="1" fill="#FB7185" opacity="0.7"/>
      <path d="M30 20.5C30.8 22 33.2 22 34 20.5" stroke="#3B1D0A" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Side mini happy eyes -->
      <path d="M18 23.5C19 22 20.5 22 21.5 23.5" stroke="#3B1D0A" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M42.5 23.5C43.5 22 45 22 46 23.5" stroke="#3B1D0A" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Sky Blue Paper Cup -->
      <path d="M13 28.5H51L46.5 53.5C46 56 43.8 58 41.2 58H22.8C20.2 58 18 56 17.5 53.5L13 28.5Z" fill="#2B90E8"/>
      <rect x="11.5" y="26.5" width="41" height="4.2" rx="2.1" fill="#E0F2FE"/>
      <!-- Cute mini smile emblem on cup -->
      <circle cx="32" cy="43.5" r="6.5" stroke="#FFFFFF" stroke-width="1.8" opacity="0.9"/>
      <circle cx="29.8" cy="42.8" r="1" fill="#FFFFFF"/>
      <circle cx="34.2" cy="42.8" r="1" fill="#FFFFFF"/>
      <path d="M30.4 45C31.2 46.2 32.8 46.2 33.6 45" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>
    `);
  }

  // Default: "happy" golden kawaii cimol ball
  return wrap(`
    <circle cx="32" cy="32" r="22" fill="#FBBF24"/>
    <circle cx="32" cy="32" r="22" fill="url(#cm-grad-happy)"/>
    <defs>
      <radialGradient id="cm-grad-happy" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(24 22) rotate(50) scale(31)">
        <stop stop-color="#FEF08A"/>
        <stop offset="0.55" stop-color="#FBBF24"/>
        <stop offset="1" stop-color="#EA8C15"/>
      </radialGradient>
    </defs>
    <!-- Soft glossy shine -->
    <ellipse cx="23" cy="21" rx="5" ry="2.6" transform="rotate(-32 23 21)" fill="#FEF9C3" opacity="0.65"/>
    <!-- Daun jeruk & cabai speckles -->
    <ellipse cx="34" cy="14.5" rx="2.2" ry="1.2" transform="rotate(-10 34 14.5)" fill="#4D7C0F"/>
    <circle cx="44" cy="22" r="1.5" fill="#DC2626"/>
    <ellipse cx="20" cy="44" rx="2.1" ry="1.2" transform="rotate(28 20 44)" fill="#4D7C0F"/>
    <circle cx="45" cy="42" r="1.4" fill="#D97706"/>
    <!-- Kawaii happy face -->
    <circle cx="24.5" cy="32.5" r="2.6" fill="#3B1D0A"/>
    <circle cx="39.5" cy="32.5" r="2.6" fill="#3B1D0A"/>
    <circle cx="23.6" cy="31.5" r="0.9" fill="#FFFFFF"/>
    <circle cx="38.6" cy="31.5" r="0.9" fill="#FFFFFF"/>
    <ellipse cx="19.5" cy="37" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.72"/>
    <ellipse cx="44.5" cy="37" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.72"/>
    <path d="M27.8 35.5C28.8 40 35.2 40 36.2 35.5Z" fill="#3B1D0A"/>
    <path d="M29.8 37.8C31 39.4 33 39.4 34.2 37.8" fill="#FB7185"/>
  `);
}
