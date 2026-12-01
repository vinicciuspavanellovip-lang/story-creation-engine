// Story Creation Engine drawing kit: flat cartoon, no outlines. Every function returns an SVG string. | by @ihpavanello (instagram.com/ihpavanello)
// World coordinates: 1080x1920 (9:16). Characters: origin at the feet.
export const rng = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");

// ---------- Paletas por momento ----------
export const CEUS = {
  dia:       { c1: "#F3D9AE", c2: "#E9C48F", far: "#E2B98A", mid: "#D9A877", chao: "#C88A55", tinta: null },
  diaazul:   { c1: "#BFD9E6", c2: "#E8D9BE", far: "#D8C3A0", mid: "#D9B07C", chao: "#D3A56C", tinta: null },
  tarde:     { c1: "#5B4B8A", c2: "#F2A766", far: "#B9785E", mid: "#A0624C", chao: "#8E5A44", tinta: ["#F2A766", 0.12] },
  noite:     { c1: "#0F1533", c2: "#1F2A55", far: "#26305E", mid: "#2A2A50", chao: "#2B2547", tinta: ["#1F2A55", 0.45] },
  amanhecer: { c1: "#9FB3C8", c2: "#F1D3B0", far: "#C9B49C", mid: "#BFA07E", chao: "#B58A62", tinta: ["#9FB3C8", 0.15] },
  sepia:     { c1: "#2E211A", c2: "#7A5A40", far: "#5C4332", mid: "#4E3829", chao: "#3E2C21", tinta: ["#5C4332", 0.5] },
};
export const tom = (c, ceu) => (CEUS[ceu]?.tinta ? mix(c, CEUS[ceu].tinta[0], CEUS[ceu].tinta[1]) : c);

// ---------- Céu, dunas, astros ----------
export function ceu(id, tipo) {
  const p = CEUS[tipo];
  let s = `<defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.c1}"/><stop offset="1" stop-color="${p.c2}"/></linearGradient>
  <radialGradient id="${id}-glow"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-luz"><stop offset="0" stop-color="#FFC46B" stop-opacity=".75"/><stop offset="1" stop-color="#FFC46B" stop-opacity="0"/></radialGradient></defs>
  <rect x="-200" y="-200" width="1480" height="1500" fill="url(#${id}-g)"/>`;
  return s;
}
export function raios(op = 0.18) {
  let s = `<g class="raios" opacity="${op}">`;
  for (let i = 0; i < 9; i++) { const x = -100 + i * 160; s += `<polygon points="${540 + (i - 4) * 30},-200 ${x - 40},1200 ${x + 50},1200" fill="#FFF8E0"/>`; }
  return s + "</g>";
}
export function estrelas(id, n = 70) {
  const r = rng(91); let s = `<g class="estrelas">`;
  for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 1080).toFixed(0)}" cy="${(r() * 1000).toFixed(0)}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
  return s + "</g>";
}
export const sol = (x = 820, y = 300, r = 90, id) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#${id}-glow)" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FBF1D2"/>`;
export const lua = (x = 820, y = 300, r = 70, cor = "#141B3D") => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F4EBD0"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.9}" fill="${cor}"/>`;
export function dunas(tipo, horizonte = 1080) {
  const p = CEUS[tipo], h = horizonte;
  return `<path d="M-200,${h - 120} Q150,${h - 260} 420,${h - 140} T1000,${h - 170} T1300,${h - 120} L1300,${h + 200} L-200,${h + 200}Z" fill="${p.far}"/>
  <path d="M-200,${h - 30} Q250,${h - 140} 600,${h - 50} T1300,${h - 60} L1300,${h + 300} L-200,${h + 300}Z" fill="${p.mid}"/>
  <rect x="-200" y="${h + 20}" width="1480" height="1200" fill="${p.chao}"/>
  <path d="M-200,${h + 20} Q540,${h - 10} 1300,${h + 20}Z" fill="${p.chao}"/>`;
}

// ---------- Personagem cabeçudo ----------
// o: {skin, robe, belt, beard (cor|null), hair:'faixa'|'veu'|'turbante'|'velho'|'nada', hairCor, veuCor, expr, look:[dx,dy], arm:'baixo'|'cima'|'empurra'|'aberto'|'cruzado', mulher}
export function pessoa(o = {}, ceuTipo = "dia") {
  const T = (c) => tom(c, ceuTipo);
  const skin = T(o.skin || "#C98A5B"), robe = T(o.robe || "#D8C9A8"), belt = T(o.belt || "#6B4A2E");
  const beard = o.beard === null ? null : T(o.beard || "#3A2418"), hairCor = T(o.hairCor || o.beard || "#3A2418");
  const robeSh = mix(robe, "#000000", 0.12), armC = mix(robe, "#000000", 0.06);
  const expr = o.expr || "neutro", [lx, ly] = o.look || [0, 0];
  const arm = (rot, side) => `<g transform="translate(${side * 80} -245) rotate(${rot})"><rect x="-19" y="0" width="38" height="135" rx="19" fill="${armC}"/><circle cx="0" cy="138" r="17" fill="${skin}"/></g>`;
  let braços = "";
  const a = o.arm || "baixo";
  if (a === "baixo") braços = arm(12, -1) + arm(-12, 1);
  if (a === "cima") braços = arm(12, -1) + arm(-160, 1);
  if (a === "empurra") braços = arm(12, -1) + arm(-95, 1);
  if (a === "aberto") braços = arm(45, -1) + arm(-45, 1);
  if (a === "cruzado") braços = `<rect x="-95" y="-215" width="190" height="40" rx="20" fill="${armC}"/><circle cx="-80" cy="-195" r="17" fill="${skin}"/><circle cx="80" cy="-195" r="17" fill="${skin}"/>`;
  const sob = { neutro: [-366, -366], triste: [-358, -372], bravo: [-374, -360], choque: [-380, -380], fuga: [-368, -362] }[expr] || [-366, -366];
  const veu = T(o.veuCor || "#7B2D3B");
  const fundoVeu = o.hair === "veu" ? `<path d="M-98,-330 Q-104,-445 0,-446 Q104,-445 98,-330 L118,-205 L-118,-205Z" fill="${veu}"/>` : "";
  let cabelo = "";
  if (o.hair === "faixa" || !o.hair) cabelo = `<path d="M-79,-352 A79 79 0 0 1 79,-352 Z" fill="${hairCor}"/><rect x="-82" y="-378" width="164" height="22" rx="10" fill="${T(o.faixaCor || "#8A5A35")}"/>`;
  if (o.hair === "veu") cabelo = `<path d="M-82,-345 Q-84,-432 0,-434 Q84,-432 82,-345 Q62,-398 0,-400 Q-62,-398 -82,-345Z" fill="${veu}"/>`;
  if (o.hair === "turbante") cabelo = `<ellipse cx="0" cy="-398" rx="86" ry="44" fill="${T(o.hairCor || "#4F7FA0")}"/><rect x="-84" y="-388" width="168" height="18" rx="9" fill="${mix(T(o.hairCor || "#4F7FA0"), "#000000", 0.15)}"/>`;
  if (o.hair === "velho") cabelo = `<path d="M-79,-345 Q-86,-395 -50,-405 L-52,-372 Q-70,-365 -74,-330Z" fill="#EDE6DA"/><path d="M79,-345 Q86,-395 50,-405 L52,-372 Q70,-365 74,-330Z" fill="#EDE6DA"/>`;
  const barba = beard ? `<path d="M-79,-332 Q-84,-246 0,-228 Q84,-246 79,-332 Q62,-300 0,-296 Q-62,-300 -79,-332Z" fill="${o.hair === "velho" ? "#EDE6DA" : beard}"/><path d="M-32,-302 Q0,-320 32,-302 Q0,-309 -32,-302Z" fill="${o.hair === "velho" ? "#EDE6DA" : beard}"/>` : "";
  const boca = expr === "triste"
    ? `<path class="mFechada" d="M-15,-280 Q0,-290 15,-280" stroke="#5a2a1a" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<path class="mFechada" d="M-15,-289 Q0,-281 15,-289" stroke="#5a2a1a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const aberta = `<g class="mAberta" opacity="${expr === "choque" ? 1 : 0}"><ellipse cx="0" cy="-285" rx="14" ry="13" fill="#5a1f1a"/><ellipse cx="0" cy="-277" rx="8" ry="4" fill="#C9524A"/></g>`;
  return `<ellipse cx="0" cy="0" rx="95" ry="15" fill="#000" opacity=".16"/>
  <g class="respira">${fundoVeu}
  <path d="M-80,-252 Q-96,-120 -106,0 L106,0 Q96,-120 80,-252 Q0,-276 -80,-252Z" fill="${robe}"/>
  <path d="M22,-266 Q62,-260 80,-252 Q96,-120 106,0 L44,0 Q52,-130 22,-266Z" fill="${robeSh}"/>
  ${o.mulher ? "" : `<rect x="-92" y="-162" width="184" height="22" rx="7" fill="${belt}"/><rect x="-12" y="-160" width="24" height="62" rx="6" fill="${belt}"/>`}
  ${braços}
  <rect x="-22" y="-296" width="44" height="50" fill="${mix(skin, "#000000", 0.1)}"/>
  <g class="cabeca"><circle cx="-77" cy="-338" r="15" fill="${skin}"/><circle cx="77" cy="-338" r="15" fill="${skin}"/>
  <circle cx="0" cy="-345" r="79" fill="${skin}"/>${cabelo}
  <circle cx="-48" cy="-303" r="13" fill="#E8857A" opacity=".45"/><circle cx="48" cy="-303" r="13" fill="#E8857A" opacity=".45"/>
  <g class="olhos"><ellipse cx="-28" cy="-333" rx="17" ry="21" fill="#fff"/><ellipse cx="28" cy="-333" rx="17" ry="21" fill="#fff"/>
  <circle cx="${-28 + lx * 7}" cy="${-331 + ly * 7}" r="9" fill="#1b1b1b"/><circle cx="${28 + lx * 7}" cy="${-331 + ly * 7}" r="9" fill="#1b1b1b"/></g>
  <line x1="-46" y1="${sob[0]}" x2="-12" y2="${sob[1]}" stroke="${o.hair === "velho" ? "#cfc6b8" : hairCor}" stroke-width="7" stroke-linecap="round"/>
  <line x1="46" y1="${sob[0]}" x2="12" y2="${sob[1]}" stroke="${o.hair === "velho" ? "#cfc6b8" : hairCor}" stroke-width="7" stroke-linecap="round"/>
  ${barba}${boca}${aberta}</g></g>`;
}

// Bonequinho de multidão (simplificado). v: {veu, escuro, lanca}
const PELES = ["#C98A5B", "#8E5A3C", "#E2B48C", "#B07650"], CABELOS = ["#3A2418", "#D9B24A", "#6B4A2E", "#4F7FA0", "#A0463C", "#2a2a2a"];
export function mini(x, y, s, r, v = {}, ceuTipo = "dia") {
  const T = (c) => tom(c, ceuTipo);
  if (v.escuro) return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-55,-150 Q-62,-70 -66,0 L66,0 Q62,-70 55,-150Z" fill="#141626"/><circle cx="0" cy="-200" r="58" fill="#141626"/><circle cx="-18" cy="-205" r="6" fill="#fff" opacity=".85"/><circle cx="18" cy="-205" r="6" fill="#fff" opacity=".85"/></g>`;
  const pele = T(PELES[Math.floor(r() * 4)]), cab = T(CABELOS[Math.floor(r() * 6)]), robe = T(["#D8C9A8", "#C9B48E", "#E4D8BE", "#B9A47E"][Math.floor(r() * 4)]);
  const veu = T(["#7B2D3B", "#4F6E8C", "#8C6A3E", "#5E7A55"][Math.floor(r() * 4)]);
  let s2 = `<g transform="translate(${x} ${y}) scale(${s})">`;
  if (v.lanca) s2 += `<line x1="62" y1="10" x2="62" y2="-330" stroke="${T("#6B4A2E")}" stroke-width="9"/><path d="M62,-360 L50,-325 L74,-325Z" fill="${T("#B8B8B8")}"/>`;
  if (v.veu) s2 += `<path d="M-68,-200 Q-70,-285 0,-286 Q70,-285 68,-200 L80,-120 L-80,-120Z" fill="${veu}"/>`;
  s2 += `<path d="M-55,-150 Q-62,-70 -66,0 L66,0 Q62,-70 55,-150 Q0,-166 -55,-150Z" fill="${robe}"/><circle cx="0" cy="-205" r="58" fill="${pele}"/>`;
  s2 += v.veu ? `<path d="M-60,-205 Q-62,-268 0,-270 Q62,-268 60,-205 Q45,-245 0,-246 Q-45,-245 -60,-205Z" fill="${veu}"/>` : `<path d="M-58,-212 A58 58 0 0 1 58,-212Z" fill="${cab}"/>`;
  s2 += `<circle cx="-19" cy="-200" r="7" fill="#1b1b1b"/><circle cx="19" cy="-200" r="7" fill="#1b1b1b"/>`;
  if (!v.veu && r() < 0.65) s2 += `<path d="M-58,-195 Q-60,-140 0,-130 Q60,-140 58,-195 Q40,-170 0,-168 Q-40,-170 -58,-195Z" fill="${T("#3A2418")}"/>`;
  return s2 + "</g>";
}
export function multidao(linhas, ceuTipo, seed = 3) {
  const r = rng(seed); let s = "";
  for (const l of linhas) {
    const n = l.n, x0 = l.x0 ?? -40, x1 = l.x1 ?? 1120;
    for (let i = 0; i < n; i++) s += `<g class="bob" data-fase="${(r() * 6.28).toFixed(2)}">${mini(x0 + ((x1 - x0) * (i + 0.5)) / n + (r() - 0.5) * 20, l.y + (r() - 0.5) * 14, l.s, r, l, ceuTipo)}</g>`;
  }
  return s;
}

// ---------- Objetos ----------
export function casa(o, ceuTipo) {
  const T = (c) => tom(c, ceuTipo), x = o.x ?? 540, y = o.y ?? 1250, w = o.w ?? 640, h = o.h ?? 520;
  const parede = T("#C8986A"), sombra = T("#A87A52"), noite = ceuTipo === "noite";
  return `<g transform="translate(${x - w / 2} ${y - h})">
  <rect x="0" y="0" width="${w}" height="${h}" fill="${parede}"/><rect x="${w * 0.72}" y="0" width="${w * 0.28}" height="${h}" fill="${sombra}"/>
  <rect x="-20" y="-28" width="${w + 40}" height="36" rx="6" fill="${T("#8E6542")}"/>
  <rect x="${w * 0.1}" y="${h * 0.22}" width="${w * 0.16}" height="${h * 0.16}" rx="8" fill="${noite ? "#FFC46B" : T("#5a3d26")}"/>
  ${noite ? `<circle cx="${w * 0.18}" cy="${h * 0.3}" r="${w * 0.25}" fill="url(#${o.sid}-luz)"/>` : ""}
  <rect x="${w * 0.36}" y="${h * 0.38}" width="${w * 0.28}" height="${h * 0.62}" rx="10" fill="${noite ? "#FFC46B" : "#F5D9A0"}"/>
  ${noite ? `<circle cx="${w * 0.5}" cy="${h * 0.75}" r="${w * 0.35}" fill="url(#${o.sid}-luz)"/>` : ""}
  <g class="folha" style="transform-box:fill-box;transform-origin:0% 50%"><rect x="${w * 0.36}" y="${h * 0.38}" width="${w * 0.28}" height="${h * 0.62}" rx="10" fill="${T("#6B4423")}"/>
  <rect x="${w * 0.4}" y="${h * 0.45}" width="${w * 0.2}" height="${h * 0.2}" rx="6" fill="${T("#5a381c")}"/><circle cx="${w * 0.6}" cy="${h * 0.72}" r="8" fill="${T("#C9A24A")}"/></g>
  </g>`;
}
export function trono(o, ceuTipo) {
  const T = (c) => tom(c, ceuTipo), x = o.x ?? 540, y = o.y ?? 1080;
  return `<ellipse cx="${x}" cy="${y + 60}" rx="420" ry="120" fill="${T("#B9875A")}"/>
  <g transform="translate(${x} ${y})"><rect x="-90" y="-330" width="180" height="250" rx="22" fill="${T("#C9A24A")}"/><rect x="-70" y="-310" width="140" height="210" rx="16" fill="${T("#7B2D3B")}"/>
  <rect x="-120" y="-110" width="240" height="50" rx="14" fill="${T("#C9A24A")}"/><rect x="-105" y="-60" width="28" height="70" fill="${T("#A9842F")}"/><rect x="77" y="-60" width="28" height="70" fill="${T("#A9842F")}"/>
  <circle cx="0" cy="-350" r="22" fill="${T("#E5C46A")}"/></g>`;
}
export function muralha(o, ceuTipo) {
  const T = (c) => tom(c, ceuTipo), y = o.y ?? 1080, h = o.h ?? 260, x0 = o.x0 ?? -100, x1 = o.x1 ?? 1180;
  let s = `<rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="${h}" fill="${T("#B07A4E")}"/><rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="30" fill="${T("#9A6842")}"/>`;
  for (let x = x0; x < x1; x += 90) s += `<rect x="${x}" y="${y - h - 45}" width="55" height="50" fill="${T("#B07A4E")}"/>`;
  const g = o.portao ?? (x0 + x1) / 2;
  return s + `<path d="M${g - 75},${y} L${g - 75},${y - 140} Q${g},${y - 220} ${g + 75},${y - 140} L${g + 75},${y}Z" fill="${T("#3B2617")}"/>`;
}
export const rocha = (o, ceuTipo) => { const T = (c) => tom(c, ceuTipo), x = o.x ?? 760, y = o.y ?? 1150, s = o.s ?? 1;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-260,0 L-200,-260 L-60,-420 L90,-380 L230,-200 L280,0Z" fill="${T("#8E6A4E")}"/><path d="M90,-380 L230,-200 L280,0 L80,0 L40,-200Z" fill="${T("#755640")}"/><path d="M-200,-260 L-60,-420 L-20,-300Z" fill="${T("#A3805F")}"/></g>`; };
export function pergaminho(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-45" y="-60" width="90" height="120" rx="6" fill="#EBDDB8"/><rect x="-55" y="-72" width="110" height="22" rx="11" fill="#C9B48A"/><rect x="-55" y="52" width="110" height="22" rx="11" fill="#C9B48A"/><circle cx="0" cy="10" r="18" fill="#A3262A"/><line x1="-28" y1="-30" x2="28" y2="-30" stroke="#B9A57E" stroke-width="5"/><line x1="-28" y1="-15" x2="20" y2="-15" stroke="#B9A57E" stroke-width="5"/></g>`;
}
export function mapa(o) {
  const r = rng(17); const pts = [];
  const s = `<path d="M470,380 Q560,360 600,430 Q640,520 620,640 Q660,760 640,900 Q620,1040 580,1150 Q560,1260 520,1330 Q470,1240 450,1120 Q420,980 430,860 Q400,720 420,600 Q420,470 470,380Z" fill="#E2C28F"/>
  <path d="M600,430 Q640,520 620,640 Q660,760 640,900 Q620,1040 580,1150 Q560,1260 520,1330 L540,1200 Q580,1000 590,800Z" fill="#D2AE78"/>
  <path d="M640,600 Q700,700 690,900" stroke="#7FB3C9" stroke-width="10" fill="none"/>`;
  const cx = 530, cy = 820;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; pts.push([cx + Math.cos(a) * (190 + r() * 120), cy + Math.sin(a) * (330 + r() * 120)]); }
  let l = "", d = "";
  pts.forEach(([x, y], i) => {
    l += `<line class="rota" x1="${cx}" y1="${cy}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#7B2D3B" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round"/>`;
    d += `<g class="destino"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="22" fill="#1A1A1A"/>${pergaminho(x, y, 0.32)}</g>`;
  });
  return s + l + d + `<circle cx="${cx}" cy="${cy}" r="26" fill="#A3262A"/>`;
}
export function vinha(o, ceuTipo) {
  const T = (c) => tom(c, ceuTipo), r = rng(5), y = o.y ?? 1500; let s = "";
  for (let i = 0; i < 9; i++) { const x = i * 135 - 20; s += `<rect x="${x - 8}" y="${y - 40}" width="16" height="200" fill="${T("#5a3d26")}"/>`;
    for (let k = 0; k < 6; k++) s += `<circle cx="${x + (r() - 0.5) * 150}" cy="${y - 60 + (r() - 0.5) * 140}" r="${50 + r() * 30}" fill="${T(["#4E7A3E", "#5E8A48", "#3F6633"][k % 3])}"/>`;
    if (i % 2 === 0) s += `<g class="espia"><ellipse cx="${x - 14}" cy="${y - 70}" rx="9" ry="11" fill="#fff"/><ellipse cx="${x + 14}" cy="${y - 70}" rx="9" ry="11" fill="#fff"/><circle cx="${x - 12}" cy="${y - 68}" r="5" fill="#111"/><circle cx="${x + 16}" cy="${y - 68}" r="5" fill="#111"/></g>`; }
  return s;
}
export function roda(o, ceuTipo) {
  const r = rng(8), cx = o.x ?? 540, cy = o.y ?? 1020; let s = "";
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const x = cx + Math.cos(a) * 200, y = cy + Math.sin(a) * 40;
    s += `<g class="danca">${mini(x, y, 0.42, r, { veu: true }, ceuTipo)}<circle cx="${x + 30}" cy="${y - 150}" r="10" fill="#FFD23F"/><circle cx="${x + 30}" cy="${y - 150}" r="34" fill="url(#${o.sid}-luz)"/></g>`; }
  return s;
}
export function soleira(o, ceuTipo) {
  const T = (c) => tom(c, ceuTipo), sk = T("#C98A5B");
  const mao = (x, rot) => `<g transform="translate(${x} 1290) rotate(${rot})"><rect x="-40" y="-30" width="80" height="60" rx="28" fill="${sk}"/>${[0, 1, 2, 3].map((k) => `<rect x="${-34 + k * 20}" y="-60" width="17" height="45" rx="8" fill="${sk}"/>`).join("")}<rect x="-60" y="10" width="45" height="200" rx="22" fill="${T("#7B2D3B")}"/></g>`;
  return `<rect x="190" y="300" width="700" height="1000" fill="${T("#F5D9A0")}"/><rect x="150" y="260" width="780" height="60" fill="${T("#8E6542")}"/><rect x="150" y="260" width="60" height="1060" fill="${T("#8E6542")}"/><rect x="870" y="260" width="60" height="1060" fill="${T("#8E6542")}"/>
  <rect x="-200" y="1320" width="1480" height="900" fill="${T("#B58A62")}"/><rect x="100" y="1300" width="880" height="70" rx="10" fill="${T("#9C8466")}"/>` + mao(450, 8) + mao(640, -10);
}
export const fumaca = (ceuTipo) => { const r = rng(4); let s = `<g class="fumaca" opacity=".35">`; for (let i = 0; i < 14; i++) s += `<circle cx="${r() * 1080}" cy="${700 + r() * 400}" r="${80 + r() * 120}" fill="${tom("#6e625a", ceuTipo)}"/>`; return s + "</g>"; };
export const portaGolpe = () => `<g><rect x="0" y="0" width="1080" height="1920" fill="#6B4423"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${i * 216 + 4}" y="0" width="8" height="1920" fill="#4f3118"/>`).join("")}<rect x="0" y="600" width="1080" height="40" fill="#4f3118"/><rect x="0" y="1300" width="1080" height="40" fill="#4f3118"/></g>`;
