/**
 * Bundled demo artwork, drawn as SVG so the plugin ships no image files. Used as starting images so a template looks
 * complete before the admin uploads their own.
 */

const toDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;

/** Layered mountains at dusk. */
export const mountainsArt = toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset=".55" stop-color="#7c3aed"/><stop offset="1" stop-color="#f472b6"/></linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#s)"/>
  <circle cx="860" cy="330" r="90" fill="#fde68a" opacity=".9"/>
  <path d="M0 620 L180 450 L320 560 L520 360 L700 540 L860 420 L1040 560 L1200 470 V900 H0Z" fill="#4c1d95" opacity=".75"/>
  <path d="M0 720 L220 560 L420 680 L640 520 L860 690 L1040 600 L1200 680 V900 H0Z" fill="#2e1065" opacity=".85"/>
  <path d="M0 820 L260 700 L520 800 L780 690 L1000 790 L1200 740 V900 H0Z" fill="#170b3b"/>
</svg>`);

/** Soft colour blobs for frosted-glass backgrounds. */
export const auroraArt = toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs><filter id="b"><feGaussianBlur stdDeviation="90"/></filter></defs>
  <rect width="1600" height="1000" fill="#0f172a"/>
  <g filter="url(#b)">
    <circle cx="380" cy="300" r="320" fill="#06b6d4"/>
    <circle cx="1150" cy="260" r="300" fill="#8b5cf6"/>
    <circle cx="820" cy="820" r="340" fill="#ec4899" opacity=".8"/>
    <circle cx="1450" cy="850" r="240" fill="#22c55e" opacity=".6"/>
  </g>
</svg>`);

/** A product dashboard sketch for showcase slides. */
const dashboard = (accent: string, bg: string) =>
  toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640">
  <rect width="960" height="640" rx="28" fill="${bg}"/>
  <rect x="40" y="40" width="880" height="560" rx="18" fill="#ffffff"/>
  <rect x="40" y="40" width="190" height="560" rx="18" fill="#f1f5f9"/>
  <rect x="70" y="80" width="120" height="16" rx="8" fill="${accent}"/>
  <rect x="70" y="130" width="130" height="12" rx="6" fill="#cbd5e1"/><rect x="70" y="160" width="100" height="12" rx="6" fill="#cbd5e1"/><rect x="70" y="190" width="115" height="12" rx="6" fill="#cbd5e1"/>
  <rect x="270" y="80" width="190" height="110" rx="14" fill="${accent}" opacity=".12"/><rect x="290" y="105" width="80" height="14" rx="7" fill="${accent}"/><rect x="290" y="140" width="130" height="26" rx="8" fill="${accent}" opacity=".7"/>
  <rect x="480" y="80" width="190" height="110" rx="14" fill="#f1f5f9"/><rect x="500" y="105" width="80" height="14" rx="7" fill="#94a3b8"/><rect x="500" y="140" width="110" height="26" rx="8" fill="#64748b"/>
  <rect x="690" y="80" width="190" height="110" rx="14" fill="#f1f5f9"/><rect x="710" y="105" width="80" height="14" rx="7" fill="#94a3b8"/><rect x="710" y="140" width="120" height="26" rx="8" fill="#64748b"/>
  <polyline points="290,520 380,450 470,480 560,380 650,420 740,320 860,350" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="270" y1="550" x2="880" y2="550" stroke="#e2e8f0" stroke-width="4"/>
</svg>`);

export const slideArt = [
  dashboard('#4f46e5', '#e0e7ff'),
  dashboard('#0891b2', '#cffafe'),
  dashboard('#db2777', '#fce7f3'),
];

/** City skyline for the corporate portal. */
export const skylineArt = toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#f8fafc"/></linearGradient></defs>
  <rect width="1200" height="600" fill="url(#g)"/>
  <g fill="#cbd5e1"><rect x="40" y="300" width="90" height="300"/><rect x="150" y="220" width="70" height="380"/><rect x="240" y="340" width="110" height="260"/><rect x="370" y="180" width="80" height="420"/><rect x="470" y="280" width="120" height="320"/><rect x="610" y="140" width="90" height="460"/><rect x="720" y="260" width="100" height="340"/><rect x="840" y="200" width="70" height="400"/><rect x="930" y="320" width="120" height="280"/><rect x="1070" y="240" width="90" height="360"/></g>
  <g fill="#94a3b8" opacity=".55"><rect x="90" y="400" width="80" height="200"/><rect x="300" y="430" width="90" height="170"/><rect x="540" y="380" width="70" height="220"/><rect x="780" y="420" width="90" height="180"/><rect x="1000" y="390" width="80" height="210"/></g>
</svg>`);

/** A neutral round avatar for the testimonial. */
export const avatarArt = toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="48" r="48" fill="#c7d2fe"/><circle cx="48" cy="38" r="16" fill="#6366f1"/><path d="M18 82c6-16 18-22 30-22s24 6 30 22" fill="#6366f1"/></svg>`);
