export type CupTheme = {
  id: string;
  name: string;
  cup?: string;
  sleeve?: string;
  lid?: string;
  drink?: string;
  foam?: string;
  accent?: string;
  straw?: string;
  inner?: string;
  mid?: string;
  outer?: string;
  bean?: string;
};

export function cupSVG(t: CupTheme) {
  const dark = ["espresso", "mocha", "americano", "turkish"].includes(t.id);
  const sleeve = t.sleeve || "#fbcfe8";
  const tc = sleeve === "#fbcfe8" ? "#4a2610" : "#fff";
  return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg"><path d="M30 62L170 62L152 280Q150 290 140 290L60 290Q50 290 48 280Z" fill="${t.cup}"/><path d="M38 128L162 128L156 218L44 218Z" fill="${sleeve}"/><text x="100" y="170" text-anchor="middle" font-family="Pacifico,cursive" font-size="22" fill="${tc}">${t.name}</text><text x="100" y="198" text-anchor="middle" font-family="Manrope,sans-serif" font-size="9" letter-spacing="3" fill="${tc}" opacity=".8">BREW COFFEE</text><path d="M44 70L58 70L74 282L62 282Z" fill="#fff" opacity="${dark ? 0.1 : 0.35}"/><rect x="22" y="42" width="156" height="22" rx="9" fill="${t.lid}"/><rect x="46" y="26" width="108" height="18" rx="8" fill="${t.lid}"/><rect x="60" y="30" width="30" height="4" rx="2" fill="#fff" opacity=".25"/></svg>`;
}

export function icedCupSVG(t: CupTheme) {
  const label = t.name.length > 10 ? t.name.slice(0, 9) + "…" : t.name;
  const drink = t.drink || "#6b4529";
  const foam = t.foam || "#f5efe6";
  const accent = t.accent || "#7eb8d4";
  const straw = t.straw || "#fbcfe8";
  return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="iceGlass-${t.id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff" stop-opacity=".18"/><stop offset="35%" stop-color="#b8dcec" stop-opacity=".08"/><stop offset="100%" stop-color="#fff" stop-opacity=".22"/></linearGradient>
      <linearGradient id="iceDrink-${t.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${foam}"/><stop offset="28%" stop-color="${foam}"/><stop offset="42%" stop-color="${drink}"/><stop offset="100%" stop-color="${drink}"/></linearGradient>
      <clipPath id="iceClip-${t.id}"><path d="M48 70h104l12 190c1 8-5 14-13 14H49c-8 0-14-6-13-14L48 70z"/></clipPath>
    </defs>
    <ellipse cx="100" cy="278" rx="46" ry="8" fill="#000" opacity=".2"/>
    <path d="M48 70h104l12 190c1 8-5 14-13 14H49c-8 0-14-6-13-14L48 70z" fill="url(#iceDrink-${t.id})"/>
    <g clip-path="url(#iceClip-${t.id})" opacity=".9">
      <rect x="62" y="118" width="28" height="22" rx="4" fill="#e8f6ff" opacity=".55" transform="rotate(-12 76 129)"/>
      <rect x="98" y="132" width="26" height="20" rx="4" fill="#dff2ff" opacity=".5" transform="rotate(8 111 142)"/>
      <rect x="74" y="156" width="30" height="24" rx="4" fill="#f0f9ff" opacity=".45" transform="rotate(-6 89 168)"/>
      <rect x="108" y="168" width="24" height="18" rx="3" fill="#e6f4ff" opacity=".5" transform="rotate(14 120 177)"/>
      <rect x="58" y="188" width="22" height="18" rx="3" fill="#eaf7ff" opacity=".4" transform="rotate(10 69 197)"/>
      <rect x="92" y="198" width="28" height="20" rx="4" fill="#dff0fa" opacity=".42" transform="rotate(-10 106 208)"/>
    </g>
    <path d="M48 70h104l12 190c1 8-5 14-13 14H49c-8 0-14-6-13-14L48 70z" fill="url(#iceGlass-${t.id})" stroke="rgba(180,220,240,.45)" stroke-width="2"/>
    <path d="M56 78h10l14 188H68z" fill="#fff" opacity=".2"/>
    <path d="M44 62h112l4 10H40z" fill="rgba(200,230,245,.35)" stroke="rgba(180,220,240,.5)" stroke-width="1.5"/>
    <rect x="52" y="128" width="96" height="58" rx="10" fill="${accent}" opacity=".92"/>
    <text x="100" y="154" text-anchor="middle" font-family="Pacifico,cursive" font-size="16" fill="#011d17">${label}</text>
    <text x="100" y="172" text-anchor="middle" font-family="Manrope,sans-serif" font-size="8" letter-spacing="2" fill="#011d17" opacity=".75">ICE · BREW</text>
    <rect x="128" y="28" width="10" height="95" rx="5" fill="${straw}"/>
    <rect x="128" y="22" width="10" height="14" rx="5" fill="${straw}" opacity=".85" transform="rotate(18 133 29)"/>
    <circle cx="58" cy="100" r="2.2" fill="#fff" opacity=".45"/><circle cx="66" cy="112" r="1.6" fill="#fff" opacity=".35"/><circle cx="54" cy="124" r="1.8" fill="#fff" opacity=".3"/>
    <circle cx="148" cy="108" r="2" fill="#fff" opacity=".35"/><circle cx="142" cy="96" r="1.4" fill="#fff" opacity=".28"/>
  </svg>`;
}

export function beanURI(c: string) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><g transform="rotate(35 30 30)"><ellipse cx="30" cy="30" rx="19" ry="27" fill="${c}"/><ellipse cx="25" cy="22" rx="5" ry="12" fill="#fff" opacity=".12"/><path d="M30 4C22 18 38 42 30 56" stroke="#000" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(s);
}

export function productVisual(visual: string, theme: CupTheme) {
  if (visual === "iced") return icedCupSVG(theme);
  return cupSVG(theme);
}

export function money(n: number) {
  return "₺" + n;
}
