// Generates flat product illustrations for the sample catalogue (public/demo/*.svg).
import { writeFileSync, mkdirSync } from "node:fs";

const C = {
  violet: ["#7c3aed", "#ede9fe"], indigo: ["#4f46e5", "#e0e7ff"], orange: ["#f97316", "#ffedd5"],
  teal: ["#0d9488", "#ccfbf1"], navy: ["#1e293b", "#e2e8f0"], rose: ["#e11d48", "#ffe4e6"],
  emerald: ["#059669", "#d1fae5"], fuchsia: ["#c026d3", "#fae8ff"], amber: ["#d97706", "#fef3c7"],
  slate: ["#334155", "#f1f5f9"], sky: ["#0284c7", "#e0f2fe"], cyan: ["#0891b2", "#cffafe"],
};

const shadow = `<ellipse cx="400" cy="660" rx="230" ry="26" fill="#0f172a" opacity=".10"/>`;

const draw = {
  book: (c) => `<rect x="250" y="170" width="300" height="440" rx="18" fill="${c}"/><rect x="250" y="170" width="40" height="440" rx="12" fill="#000" opacity=".18"/><rect x="540" y="185" width="22" height="410" rx="6" fill="#fff"/><rect x="320" y="250" width="180" height="22" rx="11" fill="#fff" opacity=".9"/><rect x="320" y="290" width="130" height="14" rx="7" fill="#fff" opacity=".6"/><circle cx="410" cy="450" r="60" fill="#fff" opacity=".18"/>`,
  calc: (c) => `<rect x="270" y="140" width="260" height="480" rx="34" fill="${c}"/><rect x="300" y="180" width="200" height="90" rx="12" fill="#cbd5e1"/><text x="485" y="245" font-family="monospace" font-size="44" text-anchor="end" fill="#0f172a">3.1416</text>${[0,1,2,3].map(r=>[0,1,2,3].map(k=>`<rect x="${300+k*52}" y="${300+r*70}" width="40" height="48" rx="10" fill="${r===3&&k===3?"#f97316":"#fff"}" opacity="${r===3&&k===3?1:.85}"/>`).join("")).join("")}`,
  notebook: (c) => `<rect x="240" y="160" width="320" height="450" rx="22" fill="${c}"/>${Array.from({length:9},(_,i)=>`<circle cx="262" cy="${200+i*45}" r="9" fill="#fff"/>`).join("")}<rect x="320" y="240" width="200" height="110" rx="12" fill="#fff"/><rect x="345" y="275" width="150" height="12" rx="6" fill="${c}" opacity=".6"/><rect x="345" y="305" width="100" height="12" rx="6" fill="${c}" opacity=".35"/>`,
  backpack: (c) => `<path d="M330 220 Q330 150 400 150 Q470 150 470 220" stroke="${c}" stroke-width="26" fill="none"/><rect x="250" y="210" width="300" height="400" rx="70" fill="${c}"/><rect x="300" y="420" width="200" height="150" rx="30" fill="#fff" opacity=".22"/><rect x="330" y="440" width="140" height="10" rx="5" fill="#fff" opacity=".7"/><rect x="290" y="270" width="220" height="14" rx="7" fill="#000" opacity=".15"/>`,
  drawing: (c) => `<path d="M250 600 L400 170 L550 600 Z" fill="none" stroke="${c}" stroke-width="28" stroke-linejoin="round"/><circle cx="400" cy="170" r="30" fill="${c}"/><rect x="220" y="560" width="360" height="40" rx="8" fill="#fff" stroke="${c}" stroke-width="6"/>${Array.from({length:12},(_,i)=>`<rect x="${235+i*28}" y="560" width="4" height="${i%2?14:22}" fill="${c}"/>`).join("")}`,
  headphones: (c) => `<path d="M260 430 Q260 190 400 190 Q540 190 540 430" stroke="${c}" stroke-width="34" fill="none" stroke-linecap="round"/><rect x="220" y="400" width="100" height="170" rx="40" fill="${c}"/><rect x="480" y="400" width="100" height="170" rx="40" fill="${c}"/><rect x="245" y="430" width="50" height="110" rx="22" fill="#fff" opacity=".25"/><rect x="505" y="430" width="50" height="110" rx="22" fill="#fff" opacity=".25"/>`,
  notes: (c) => `<rect x="290" y="190" width="300" height="400" rx="16" fill="#fff" stroke="#e2e8f0" stroke-width="4" transform="rotate(6 440 390)"/><rect x="230" y="170" width="300" height="420" rx="16" fill="#fff" stroke="#e2e8f0" stroke-width="4"/><rect x="230" y="170" width="300" height="70" rx="16" fill="${c}"/>${Array.from({length:7},(_,i)=>`<rect x="265" y="${275+i*42}" width="${i%3===2?140:220}" height="12" rx="6" fill="${c}" opacity=".35"/>`).join("")}`,
  pens: (c) => ["#f472b6","#a78bfa","#60a5fa","#34d399","#fbbf24","#fb923c"].map((k,i)=>`<g transform="rotate(${-15+i*6} 400 400)"><rect x="${270+i*45}" y="200" width="34" height="320" rx="10" fill="${k}"/><rect x="${270+i*45}" y="200" width="34" height="80" rx="10" fill="${c}" opacity=".8"/><path d="M${270+i*45} 520 L${287+i*45} 570 L${304+i*45} 520Z" fill="${k}"/></g>`).join(""),
  ereader: (c) => `<rect x="270" y="150" width="260" height="460" rx="30" fill="${c}"/><rect x="295" y="185" width="210" height="350" rx="8" fill="#f8fafc"/>${Array.from({length:10},(_,i)=>`<rect x="315" y="${210+i*30}" width="${i%4===3?110:170}" height="9" rx="4" fill="#94a3b8"/>`).join("")}<rect x="370" y="560" width="60" height="10" rx="5" fill="#fff" opacity=".5"/>`,
  lab: (c) => `<path d="M350 170 L450 170 L450 330 L560 560 Q570 600 530 600 L270 600 Q230 600 240 560 L350 330 Z" fill="#fff" stroke="${c}" stroke-width="16" stroke-linejoin="round"/><path d="M300 470 L500 470 L545 565 Q550 585 530 585 L270 585 Q250 585 255 565 Z" fill="${c}" opacity=".75"/><circle cx="370" cy="520" r="14" fill="#fff" opacity=".6"/><circle cx="430" cy="500" r="9" fill="#fff" opacity=".6"/><rect x="335" y="150" width="130" height="30" rx="10" fill="${c}"/>`,
  cards: (c) => [0,1,2].map(i=>`<rect x="${240+i*30}" y="${220+i*40}" width="300" height="200" rx="20" fill="${i===2?c:"#fff"}" stroke="${c}" stroke-width="6" transform="rotate(${-8+i*6} 400 400)"/>`).join("")+`<text x="445" y="400" font-family="Arial" font-weight="700" font-size="56" fill="#fff" text-anchor="middle" transform="rotate(4 400 400)">Hallo!</text>`,
  planner: (c) => `<rect x="250" y="160" width="300" height="440" rx="24" fill="${c}"/><rect x="290" y="210" width="220" height="150" rx="14" fill="#fff"/>${[0,1,2,3,4,5,6].map(i=>`<rect x="${305+(i%4)*50}" y="${230+Math.floor(i/4)*60}" width="36" height="40" rx="6" fill="${c}" opacity=".25"/>`).join("")}<text x="400" y="450" font-family="Arial" font-weight="800" font-size="64" fill="#fff" text-anchor="middle">2026</text><rect x="540" y="230" width="24" height="70" rx="6" fill="#fde047"/>`,
  keyboard: (c) => `<rect x="160" y="290" width="480" height="230" rx="28" fill="${c}"/>${[0,1,2,3].map(r=>Array.from({length:10},(_,k)=>`<rect x="${185+k*44}" y="${312+r*48}" width="36" height="36" rx="8" fill="#fff" opacity="${(r+k)%5===0?.95:.75}"/>`).join("")).join("")}`,
  case: (c) => `<rect x="190" y="290" width="420" height="220" rx="80" fill="${c}"/><path d="M230 330 Q400 300 570 330" stroke="#fff" stroke-width="10" fill="none" opacity=".7"/><rect x="560" y="315" width="40" height="22" rx="8" fill="#fde047"/><rect x="240" y="400" width="320" height="10" rx="5" fill="#fff" opacity=".35"/>`,
  tablet: (c) => `<rect x="180" y="220" width="440" height="320" rx="30" fill="${c}"/><rect x="215" y="255" width="370" height="250" rx="10" fill="#f8fafc"/><path d="M260 450 Q330 300 400 400 T540 330" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="520" y="140" width="22" height="300" rx="10" fill="#0f172a" transform="rotate(30 530 290)"/>`,
};

const files = {
  "book-violet": ["book","violet"], "book-indigo": ["book","indigo"], "book-rose": ["book","rose"], "book-sky": ["book","sky"], "book-amber": ["book","amber"],
  "calc-slate": ["calc","slate"], "notebook-orange": ["notebook","orange"], "notebook-teal": ["notebook","teal"],
  "backpack-navy": ["backpack","navy"], "drawing-emerald": ["drawing","emerald"], "headphones-violet": ["headphones","violet"],
  "notes-fuchsia": ["notes","fuchsia"], "pens-amber": ["pens","amber"], "ereader-slate": ["ereader","slate"],
  "lab-teal": ["lab","teal"], "cards-cyan": ["cards","cyan"], "planner-rose": ["planner","rose"],
  "keyboard-navy": ["keyboard","navy"], "case-violet": ["case","violet"], "tablet-indigo": ["tablet","indigo"],
};

mkdirSync("public/demo", { recursive: true });
for (const [name, [kind, color]] of Object.entries(files)) {
  const [main, bg] = C[color];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800"><defs><radialGradient id="g" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs><rect width="800" height="800" fill="url(#g)"/>${shadow}${draw[kind](main)}</svg>`;
  writeFileSync(`public/demo/${name}.svg`, svg);
}
console.log("ok", Object.keys(files).length);
