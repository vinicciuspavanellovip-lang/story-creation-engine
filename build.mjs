// Story Creation Engine - builds the 9:16 HyperFrames video (1080x1920) from: | by @ihpavanello (instagram.com/ihpavanello)
//   <story>/roteiro.json, cenas.json, palavras.json (from voice.py) and visual.json (the plan for each scene)
// Usage: node build.mjs <story>   -> <story>/hf/index.html (+ copies narration, music and sfx)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "./drawings.mjs";

const kit = dirname(fileURLToPath(import.meta.url));
const pasta = resolve(process.argv[2]);
const J = (f) => JSON.parse(readFileSync(join(pasta, f), "utf8"));
const rot = J("roteiro.json"), cenas = J("cenas.json"), pal = J("palavras.json"), vis = J("visual.json");
const hf = join(pasta, "hf"), aud = join(hf, "assets/audio");
mkdirSync(aud, { recursive: true });
copyFileSync(join(pasta, "video/assets/audio/narracao.wav"), join(aud, "narracao.wav"));
const DUR = +(cenas.duracaoVideo + (vis.cauda ?? 1.6)).toFixed(2);

const norm = (w) => w.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const wavDur = (f) => { const b = readFileSync(f); const br = b.readUInt32LE(28); let i = 12; while (i < b.length - 8) { const id = b.toString("ascii", i, i + 4), sz = b.readUInt32LE(i + 4); if (id === "data") return sz / br; i += 8 + sz; } return 1; };

let svgs = "", ui = "", js = "", audios = "", nAud = 0;
const P = (s) => s.toFixed(3);

for (const c of cenas.cenas) {
  const v = vis.cenas.find((x) => x.id === c.id) || { id: c.id };
  const t0 = c.inicio, t1 = c.id === cenas.cenas.at(-1).id ? DUR : c.fim, dur = t1 - t0, sid = c.id, ceu = v.ceu || "dia";
  const words = pal.filter((w) => w.s >= t0 - 0.05 && w.s < t1);
  const at = (a) => { if (typeof a === "number") return t0 + a; const m = String(a).match(/^@([^+-]+)([+-][\d.]+)?$/); const k = norm(m[1]); const w = words.find((x) => norm(x.w).startsWith(k)); if (!w) { console.warn(`[${sid}] palavra-âncora não achada: ${a}`); return t0 + 0.3; } return w.s + (m[2] ? +m[2] : 0); };

  // ---------- desenho ----------
  let g = D.ceu(sid, ceu);
  if (v.raios) g += D.raios();
  if (ceu === "noite" || ceu === "sepia") g += D.estrelas(sid);
  if (v.lua !== false && ceu === "noite") g += `<g id="${sid}-lua">${D.lua(v.luaX ?? 820, v.luaY ?? 330, 70, D.CEUS.noite.c1)}</g>`;
  if (v.sol !== false && (ceu === "dia" || ceu === "diaazul" || ceu === "amanhecer")) g += D.sol(v.solX ?? 830, v.solY ?? 330, 85, sid);
  if (ceu === "tarde" && v.sol !== false) g += D.sol(540, 900, 120, sid);
  if (!v.semDunas) g += D.dunas(ceu, v.horizonte ?? 1080);
  const pessoas = [];
  (v.itens || []).forEach((it, i) => {
    const id = `${sid}-${it.id || it.t + i}`;
    let inner = "";
    if (it.t === "pessoa") { inner = `<g transform="translate(${it.x} ${it.y}) scale(${(it.flip ? -1 : 1) * (it.s ?? 1)} ${it.s ?? 1})">${D.pessoa(it, ceu)}</g>`; pessoas.push({ id, fala: it.fala }); }
    else if (it.t === "multidao") inner = D.multidao(it.linhas, ceu, it.seed ?? i + 3);
    else if (it.t === "pergaminhos") { for (let k = 0; k < (it.n ?? 12); k++) inner += `<g class="perg" id="${id}-p${k}">${D.pergaminho(540, it.y ?? 900, it.s ?? 1.2)}</g>`; }
    else if (it.t === "casa") inner = D.casa({ ...it, sid }, ceu);
    else if (it.t === "trono") inner = D.trono(it, ceu);
    else if (it.t === "muralha") inner = D.muralha(it, ceu);
    else if (it.t === "rocha") inner = D.rocha(it, ceu);
    else if (it.t === "mapa") inner = D.mapa(it);
    else if (it.t === "vinha") inner = D.vinha(it, ceu);
    else if (it.t === "roda") inner = D.roda({ ...it, sid }, ceu);
    else if (it.t === "soleira") inner = D.soleira(it, ceu);
    else if (it.t === "fumaca") inner = D.fumaca(ceu);
    else if (it.t === "portaGolpe") inner = D.portaGolpe();
    else if (it.t === "fundoMapa") inner = `<rect x="-200" y="-200" width="1480" height="2400" fill="#F1E2C4"/>`;
    g += `<g id="${id}" class="it"${it.opacity !== undefined ? ` opacity="${it.opacity}"` : ""}>${inner}</g>`;
  });
  svgs += `<div id="${sid}" class="clip cena" data-start="${P(t0)}" data-duration="${P(dur)}" data-track-index="1" data-track-kind="graphics">
  <div class="cam" id="${sid}-cam"><svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">${g}</svg></div>`;

  // ---------- kit de tela ----------
  (v.ui || []).forEach((u, i) => {
    const id = `${sid}-u${i}`, ta = at(u.at ?? 0.2);
    if (u.t === "contador") {
      const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
      svgs += `<div class="contador" id="${id}" style="top:${u.y ?? 400}px"><div class="num" id="${id}-n">${fmt(u.de ?? u.ate)}</div><div class="rot">${u.rot || ""}</div></div>`;
      js += `tl.fromTo("#${id}",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.35,ease:"back.out(2.2)"},${P(ta)});\n`;
      if (u.de !== undefined && u.de !== u.ate) js += `{const o={v:${u.de}},el=document.getElementById("${id}-n");tl.to(o,{v:${u.ate},duration:${u.dur ?? 1.4},ease:"power2.out",onUpdate:()=>{el.textContent=Math.round(o.v).toLocaleString("pt-BR")}},${P(ta + 0.15)});}\n`;
      if (u.some !== undefined) js += `tl.to("#${id}",{opacity:0,duration:.3},${P(at(u.some))});\n`;
      sfxList(sid, "pop", ta, 0.22);
    } else if (u.t === "selo") {
      svgs += `<div class="selo" id="${id}">${u.txt}</div>`;
      js += `tl.fromTo("#${id}",{opacity:0,x:-40},{opacity:1,x:0,duration:.4,ease:"power3.out"},${P(ta)});\n`;
      sfxList(sid, "tick", ta, 0.2);
    } else if (u.t === "faixa") {
      svgs += `<div class="faixa-w" style="top:${u.y ?? 620}px"><div class="faixa" id="${id}">${u.txt}</div></div>`;
      js += `tl.fromTo("#${id}",{opacity:0,scale:.75,rotation:-2},{opacity:1,scale:1,rotation:-2,duration:.4,ease:"back.out(2.5)"},${P(ta)});\n`;
      if (u.some !== undefined) js += `tl.to("#${id}",{opacity:0,duration:.6},${P(at(u.some))});\n`;
      sfxList(sid, "whip", ta, 0.2);
    } else if (u.t === "etiqueta") {
      svgs += `<div class="faixa-w" style="top:${u.y ?? 520}px"><div class="etiqueta" id="${id}">${u.txt}</div></div>`;
      js += `tl.fromTo("#${id}",{opacity:0,y:20},{opacity:1,y:0,duration:.4,ease:"power2.out"},${P(ta)});\n`;
      sfxList(sid, "click", ta, 0.2);
    }
  });
  svgs += `</div>\n`;

  // ---------- movimento ----------
  const cam = v.cam || {};
  js += `tl.fromTo("#${sid}-cam",{scale:${cam.de ?? 1},x:${cam.x?.[0] ?? 0},y:${cam.y?.[0] ?? 0},transformOrigin:"${cam.origem ?? "50% 55%"}"},{scale:${cam.ate ?? 1.08},x:${cam.x?.[1] ?? 0},y:${cam.y?.[1] ?? 0},duration:${P(dur)},ease:"${cam.ease ?? "none"}"},${P(t0)});\n`;
  const rnd = D.rng(sid.charCodeAt(2) * 31 + 7);
  for (const p of pessoas) {
    const reps = Math.max(1, Math.floor(dur / 1.5));
    js += `tl.fromTo("#${p.id} .respira",{scaleY:1},{scaleY:1.018,transformOrigin:"50% 100%",duration:.75,yoyo:true,repeat:${reps * 2 - 1},ease:"sine.inOut"},${P(t0)});\n`;
    for (let t = t0 + 0.8 + rnd() * 1.2; t < t1 - 0.3; t += 2.4 + rnd() * 1.4)
      js += `tl.to("#${p.id} .olhos",{scaleY:.1,transformOrigin:"50% 50%",duration:.06,yoyo:true,repeat:1},${P(t)});\n`;
    if (p.fala) for (const w of words) {
      const len = w.e - w.s;
      js += `tl.set("#${p.id} .mAberta",{opacity:1},${P(w.s)});tl.set("#${p.id} .mAberta",{opacity:0},${P(w.s + Math.min(0.14, len * 0.6))});\n`;
      if (len > 0.35) js += `tl.set("#${p.id} .mAberta",{opacity:1},${P(w.s + len * 0.55)});tl.set("#${p.id} .mAberta",{opacity:0},${P(w.e - 0.03)});\n`;
    }
  }
  if (svgs.includes(`id="${sid}-`) ) {
    js += `gsap.utils.toArray("#${sid} .bob").forEach((el,i)=>{tl.fromTo(el,{y:0},{y:-10,duration:.5+(i%5)*.07,yoyo:true,repeat:${Math.max(1, Math.floor(dur / 0.55))},ease:"sine.inOut"},${P(t0)}+(i%7)*.06)});\n`;
  }
  // animações específicas do visual.json  ({sel:"#id" ou ".classe", at, d, from, to, ease, stagger})
  for (const a of v.anims || []) {
    const sel = a.sel.split(",").map((s) => s.trim().startsWith("#") ? `#${sid}-${s.trim().slice(1)}` : `#${sid} ${s.trim()}`).join(",");
    const opts = { ...(a.to || {}), duration: a.d ?? 0.5, ease: a.ease ?? "power2.out" };
    if (a.stagger) opts.stagger = a.stagger;
    js += a.from ? `tl.fromTo("${sel}",${JSON.stringify(a.from)},${JSON.stringify(opts)},${P(at(a.at ?? 0))});\n` : `tl.to("${sel}",${JSON.stringify(opts)},${P(at(a.at ?? 0))});\n`;
  }
  for (const s of v.sfx || []) sfxList(sid, s.f, at(s.at ?? 0), s.v ?? 0.25);
  if (c.inicio > 0 && v.semWhoosh !== true) sfxList(sid, ["whoosh-medio", "whoosh-grave", "whoosh-agudo"][Math.floor(rnd() * 3)], t0 - 0.12, 0.16);
}

// ---------- SFX ----------
function sfxList(sid, f, t, vol) {
  const src = join(pasta, "sfx", f + ".wav"); if (!existsSync(src)) { console.warn("sfx faltando:", f); return; }
  copyFileSync(src, join(aud, f + ".wav"));
  const d = wavDur(src);
  audios += `<audio id="sfx${++nAud}" class="clip" src="assets/audio/${f}.wav" data-start="${P(Math.max(0, t))}" data-duration="${P(Math.min(d, DUR - t))}" data-track-index="${20 + (nAud % 6)}" data-volume="${vol}"></audio>\n`;
}

// ---------- Legenda karaokê ----------
const trocas = Object.fromEntries(Object.entries(rot.trocasLegenda || {}).map(([k, v]) => [norm(k.split(" ")[0]), v.split(" ")[0]]));
const dest = new Set((rot.destaques || []).map(norm));
const blocos = []; let cur = [];
pal.forEach((w, i) => {
  cur.push(w);
  const txt = cur.map((x) => x.w).join(" ");
  if (/[.?!,…:]$/.test(w.w) && cur.length >= 2 || cur.length >= 4 || txt.length > 20) { blocos.push(cur); cur = []; }
});
if (cur.length) blocos.push(cur);
let leg = "";
blocos.forEach((b, i) => {
  const s = b[0].s, e = i < blocos.length - 1 ? blocos[i + 1][0].s : Math.min(DUR, b.at(-1).e + 0.8);
  leg += `<div class="clip leg" id="L${i}" data-start="${P(s)}" data-duration="${P(e - s)}" data-track-index="3">` + b.map((w, k) => {
    let t = w.w.replace(/\.\.\.|…/g, "").replace(/\.$/, "");
    const n = norm(w.w); if (trocas[n]) t = trocas[n] + t.replace(/^[\p{L}\d-]+/u, "");
    const id = `L${i}w${k}`, d = dest.has(n) || /^\d/.test(t);
    js += `tl.set("#${id}",{color:"#FFD43B"},${P(w.s)});` + (d ? "\n" : `tl.set("#${id}",{color:"#FFFFFF"},${P(w.e + 0.05)});\n`);
    return `<span id="${id}">${t.toUpperCase()}</span>`;
  }).join(" ") + `</div>`;
});

// ---------- trilha ----------
if (existsSync(join(pasta, "trilha.wav"))) { copyFileSync(join(pasta, "trilha.wav"), join(aud, "trilha.wav")); audios += `<audio id="trilha" class="clip" src="assets/audio/trilha.wav" data-start="0" data-duration="${DUR}" data-track-index="11" data-volume="${vis.volTrilha ?? 0.32}"></audio>\n`; }

const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:Montserrat,sans-serif}
.cena{position:absolute;inset:0;overflow:hidden}
.cam{position:absolute;inset:0;width:1080px;height:1920px}
.cam svg{display:block}
.contador{position:absolute;left:0;right:0;margin:0 auto;width:max-content;min-width:420px;background:rgba(26,26,26,.92);border-radius:22px;padding:22px 48px 18px;text-align:center}
.contador .num{font:900 150px/1 Montserrat,sans-serif;color:#FFD43B;letter-spacing:-2px}
.contador .rot{font:700 34px/1.2 Montserrat,sans-serif;color:#fff;letter-spacing:3px;margin-top:6px}
.selo{position:absolute;top:300px;left:70px;background:rgba(26,26,26,.9);color:#fff;font:700 30px/1 "Space Mono",monospace;letter-spacing:2px;padding:12px 18px;border-radius:8px}
.faixa-w{position:absolute;left:60px;right:60px;display:flex;justify-content:center}
.faixa{background:#FFD43B;color:#1A1A1A;font:900 64px/1.08 Montserrat,sans-serif;text-align:center;padding:26px 36px;border-radius:12px;box-shadow:0 10px 0 rgba(0,0,0,.25);max-width:900px}
.etiqueta{background:rgba(26,26,26,.92);color:#FFD43B;font:700 40px/1.15 "Space Mono",monospace;letter-spacing:2px;padding:14px 24px;border-radius:8px;text-align:center}
.leg{position:absolute;left:50px;right:50px;top:1400px;text-align:center;font:900 76px/1.1 Montserrat,sans-serif;color:#D6D6D6;
 text-shadow:0 0 6px #000,4px 4px 0 #000,-4px -4px 0 #000,4px -4px 0 #000,-4px 4px 0 #000,0 5px 0 #000,0 -5px 0 #000,5px 0 0 #000,-5px 0 0 #000,0 10px 18px rgba(0,0,0,.5)}
#fim .preto{position:absolute;inset:0;background:#000;opacity:0}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
${svgs}
<div id="legendas" data-track-kind="captions">${leg}</div>
<div id="fim" class="clip" data-start="${P(DUR - 1.2)}" data-duration="1.2" data-track-index="9"><div class="preto"></div></div>
<audio id="voz" class="clip" src="assets/audio/narracao.wav" data-start="0" data-duration="${P(cenas.duracaoNarracao)}" data-track-index="10" data-volume="1"></audio>
${audios}</div>
<script>
const tl = gsap.timeline({ paused: true });
${js}
tl.to("#fim .preto",{opacity:1,duration:1.1,ease:"none"},${P(DUR - 1.2)});
window.__timelines["main"] = tl;
tl.seek(0);
</script></body></html>`;
writeFileSync(join(hf, "index.html"), html);
console.log(`ok: ${hf}/index.html  (${DUR}s, ${cenas.cenas.length} cenas, ${blocos.length} blocos de legenda, ${nAud} sfx)`);
