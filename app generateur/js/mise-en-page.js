/* Mise en page : ordre des rubriques, suite des textes trop longs, courtes rubriques sur la 1re page.
   Chargé avant le script principal : uniquement des définitions. */
"use strict";

/* ---------- Ordre des rubriques ---------- */
const ORDERS = {
  blue: { main: ["profil", "exp", "form"], side: ["lang", "interets"] },
  olive: { main: ["comp", "exp", "form"] },
  m002: { main: ["comp", "exp", "form"] },
  m005: { main: ["form", "comp", "exp", "lang"] },
  m007: { main: ["form", "comp", "exp"] },
  m011: { main: ["exp", "form"] },
  m034: { main: ["profil", "exp", "form"] }
};
const SECTION_NAMES = { profil: "Profil", comp: "Compétences", exp: "Expériences", form: "Formations", lang: "Langues", interets: "Centres d'intérêt" };
const sectionName = k => k.startsWith("x:") ? k.slice(2) : SECTION_NAMES[k];

/* Ordre enregistré, complété par les rubriques par défaut ; « present » = courtes rubriques placées en page 1 */
function orderOf(col, present = []) {
  const def = [...(ORDERS[S.tpl]?.[col] || []), ...present];
  const saved = (S.order?.[S.tpl]?.[col] || []).filter(k => def.includes(k));
  return [...saved, ...def.filter(k => !saved.includes(k))];
}

/* Modèles PowerPoint : chaque rubrique de la colonne principale est une bande de hauteur variable.
   a, b : haut et bas d'origine ; off : distance du haut de la bande au texte ; pad : marge sous le texte ;
   t, u : parties haute et basse du décor qui ne s'étirent pas. */
const band = (k, a, b, off, pad, o = {}) => Object.assign({ k, a, b, off, pad, t: off - 4, u: 4 }, o);
const BANDS = {
  m002: { x0: 235, x1: 999, b: [band("comp", 30, 185, 40, 16), band("exp", 185, 600, 37, 16), band("form", 600, 830, 42, 4)] },
  m005: { x0: 174, x1: 999, b: [band("form", 116, 270, 30, 14), band("comp", 270, 436, 37, 24, { t: 44, u: 20 }), band("exp", 436, 736, 40, 14), band("lang", 736, 842, 41, 0, { fixed: 1 })] },
  m007: { x0: 0, x1: 999, b: [band("profil", 138, 229, 26, 0, { fixed: 1, lead: 1 }), band("form", 229, 424, 31, 14), band("comp", 424, 557, 56, 14, { t: 30 }), band("exp", 557, 842, 33, 4)] },
  m011: { x0: 0, x1: 383, b: [band("exp", 118, 548, 38, 12), band("form", 548, 842, 47, 8, { t: 40, u: 10 })] },
  m034: { x0: 209.5, x1: 999, b: [band("profil", 175, 278, 32, 6), band("exp", 278, 595, 31, 8), band("form", 595, 780, 34, 3)] }
};

/* Profil laissé vide alors que le CV est rempli : on ne lui réserve pas de place */
const noProfile = () => !S.profil.trim() && S.exp.some(o => Object.values(o).some(Boolean));

/* Chaque rubrique prend la hauteur de son contenu ; la place libre va à celles qui en ont besoin */
function modelFor(id) {
  const M = NEW_MODELS[id], B = BANDS[id];
  const list = [...B.b.filter(v => v.lead), ...orderOf("main").map(k => B.b.find(v => v.k === k))];
  const gone = v => Boolean(v) && v.k === "profil" && noProfile();
  const top = B.b[0].a, bottom = B.b[B.b.length - 1].b, avail = bottom - top;
  let k, need;
  for (k of KS) {
    need = list.map(v => gone(v) ? 0 : v.fixed ? v.b - v.a : v.off + bandContent(id, v, k) + v.pad);
    if (need.reduce((a, n) => a + n, 0) <= avail) break;
  }
  let h = need.slice();
  const short = [];
  const spare = avail - need.reduce((a, n) => a + n, 0);
  if (spare >= 0) {
    const gap = Math.min(14, spare / list.length);
    h = need.map((n, i) => list[i].fixed || !n ? n : n + gap);
  } else {
    h = need.map((n, i) => Math.min(n, list[i].b - list[i].a));
    let free = avail - h.reduce((a, n) => a + n, 0);
    need.forEach((n, i) => { const add = Math.min(free, n - h[i]); h[i] += add; free -= add; });
    need.map((n, i) => [n - h[i], list[i].k]).filter(v => v[0] > 2).sort((a, b) => b[0] - a[0]).forEach(v => short.push(v[1]));
  }
  const at = {};
  let y = top;
  list.forEach((v, i) => { at[v.k] = { v, y, h: h[i] }; y += h[i]; });
  const end = y;
  const inColumn = x => x >= B.x0 && x <= B.x1;
  const find = yy => B.b.find(v => yy >= v.a && yy < v.b);
  /* position d'un point du modèle d'origine après réorganisation */
  const mapY = (yy, v = find(yy)) => {
    if (!v) return yy;
    const p = at[v.k], d = yy - v.a, len = v.b - v.a;
    if (d <= v.t) return p.y + d;
    if (len - d <= v.u) return p.y + p.h - (len - d);
    return p.y + v.t + (d - v.t) * (p.h - v.t - v.u) / (len - v.t - v.u);
  };
  const bandOf = o => inColumn(o.box[0] + o.box[2] / 2) ? find(o.box[1] + Math.min(o.box[3], 40) / 2) : null;
  const dropped = o => gone(bandOf(o));
  const heads = M.heads.filter(o => !dropped(o)).map(o => {
    const v = bandOf(o);
    if (!v) return o;
    const [x, yy, w, hh] = o.box;
    return Object.assign({}, o, { box: [x, yy + at[v.k].y - v.a, w, hh] });
  });
  /* sur le modèle 002, un nom sur deux lignes doit rester dans son bandeau blanc */
  const fitName = o => id === "m002" && o.type === "name" && wrap(S.nom.toUpperCase(), 14, 1, 135).length > 1
    ? Object.assign({}, o, { sz: 11, box: [o.box[0], 189, o.box[2], 30] }) : o;
  const zones = M.zones.filter(o => !dropped(o)).map(fitName).map(o => {
    const v = bandOf(o);
    if (!v) return o;
    const [x, yy, w, hh] = o.box, p = at[v.k], dy = p.y - v.a;
    return Object.assign({}, o, { box: [x, yy + dy, w, v.fixed ? hh : p.h - (yy - v.a) - v.pad], dy, band: v.k, k });
  });
  return Object.assign({}, M, { heads, zones, at, end, short, mapY, gone: Object.values(at).filter(p => !p.h).map(p => p.v), inColumn, top, bottom, moved: list.some(v => Math.abs(at[v.k].y - v.a) > .5 || Math.abs(at[v.k].h - (v.b - v.a)) > .5) });
}

/* Fond recomposé quand les bandes sont déplacées */
const BG_IMG = {}, BG_CACHE = {};
function preloadBackgrounds(done) {
  Object.keys(BANDS).forEach(id => {
    const im = new Image();
    im.onload = () => { BG_IMG[id] = im; done(); };
    im.src = window.CV_TPL[id].bg;
  });
}
function bgFor(id, M) {
  const src = window.CV_TPL[id].bg, im = BG_IMG[id];
  if (!M.moved || !im) return src;
  const key = id + JSON.stringify(Object.values(M.at).map(p => [p.v.k, Math.round(p.y), Math.round(p.h)]));
  if (BG_CACHE[key]) return BG_CACHE[key];
  const B = BANDS[id], [sw, sh] = NEW_MODELS[id].size, fx = im.width / sw, fy = im.height / sh;
  const c = document.createElement("canvas");
  c.width = im.width; c.height = im.height;
  const g = c.getContext("2d");
  g.drawImage(im, 0, 0);
  const x = Math.round(B.x0 * fx), w = Math.round(Math.min(B.x1, sw) * fx) - x;
  g.fillStyle = "#fff";
  g.fillRect(x, M.top * fy, w, (Math.min(M.bottom, sh) - M.top) * fy);
  Object.values(M.at).forEach(({ v, y, h }) => {
    if (!h) return;
    const len = Math.min(v.b, sh) - v.a, tail = v.b > sh ? v.b - sh : 0;
    const part = (from, size, to, out) => { if (size > 0 && out > 0) g.drawImage(im, x, from * fy, w, size * fy, x, to * fy, w, out * fy); };
    part(v.a, v.t, y, v.t);
    part(v.a + v.t, len - v.t - v.u, y + v.t, h - v.t - v.u - tail);
    part(v.a + len - v.u, v.u, y + h - v.u - tail, v.u);
  });
  return (BG_CACHE[key] = c.toDataURL("image/png"));
}

/* ---------- Textes trop longs : retirer la fin d'une rubrique ---------- */
const FIELD_OF = { lang: "langues", interets: "interets", hobby: "interets", comp: "competences", info: "competences", profil: "profil" };
const CONT_KEY = { hobby: "interets", info: "comp" };

/* Coupe un texte en deux, à la fin d'une phrase si possible */
function splitTail(t) {
  const sentences = t.match(/[^.!?]+[.!?]*\s*/g) || [t];
  if (sentences.length > 1) return [sentences.slice(0, -1).join("").trim(), sentences[sentences.length - 1].trim()];
  const words = t.split(/\s+/);
  if (words.length < 16) return null;
  const n = words.length - Math.ceil(words.length / 8);
  return [words.slice(0, n).join(" "), words.slice(n).join(" ")];
}

/* Retire une unité de la rubrique « zone » de data et la range dans cont. false = plus rien à retirer. */
function cutSection(data, zone, cont, flow) {
  const key = CONT_KEY[zone] || zone;
  const store = v => { (cont[key] = cont[key] || []).unshift(v); return true; };

  if (zone === "info" && rows(data.informatique).length > 1) {
    const l = rows(data.informatique), moved = l.pop();
    data.informatique = l.join("\n");
    return store(moved);
  }
  if (zone === "gauges") return cutSection(data, rows(data.competences).length ? "comp" : "lang", cont, true);

  if (zone === "exp" || zone === "form") {
    const list = data[zone].filter(o => Object.values(o).some(Boolean));
    if (!list.length) return false;
    const last = list[list.length - 1], field = zone === "exp" ? "missions" : "desc", lines = rows(last[field]);
    if (list.length > 1) {
      const head = cont[key]?.[0];
      if (lines.length > 2) {
        const moved = lines.pop();
        data[zone] = [...list.slice(0, -1), Object.assign({}, last, { [field]: lines.join("\n") })];
        if (head && head.partOf) head[field] = moved + "\n" + head[field];
        else store(Object.assign({}, last, { [field]: moved, partOf: true }));
        return true;
      }
      data[zone] = list.slice(0, -1);
      if (head && head.partOf) { delete head.partOf; head[field] = [...lines, ...rows(head[field])].join("\n"); return true; }
      return store(last);
    }
    if (lines.length > 1 || (lines.length === 1 && !flow)) {
      const moved = lines.pop();
      data[zone] = [Object.assign({}, last, { [field]: lines.join("\n") })];
      const head = cont[key]?.[0];
      if (head && head.partOf) { head[field] = moved + "\n" + head[field]; return true; }
      return store(Object.assign({}, last, { [field]: moved, partOf: true }));
    }
    if (!flow) return false;
    data[zone] = [{}]; data.hidden[zone] = true;
    const head = cont[key]?.[0];
    if (head && head.partOf) { delete head.partOf; head[field] = [...lines, ...rows(head[field])].join("\n"); return true; }
    return store(last);
  }

  const f = FIELD_OF[zone];
  if (!f) return false;
  const lines = rows(data[f]);
  if (zone === "profil") {
    const parts = splitTail(lines.join("\n"));
    if (parts) { data[f] = parts[0]; const head = cont[key]?.[0]; cont[key] = [parts[1] + (head ? " " + head : "")]; return true; }
    if (!flow || !lines.length) return false;
    data[f] = ""; data.hidden.profil = true;
    cont[key] = [[...lines, ...(cont[key] || [])].join(" ")];
    return true;
  }
  /* m002 : la zone « informatique » et la zone « compétences » se partagent le champ */
  const belongs = l => S.tpl !== "m002" || (zone === "info" ? IT_RE.test(l) : zone !== "comp" || !IT_RE.test(l));
  let i = lines.length - 1;
  while (i >= 0 && !belongs(lines[i])) i--;
  if (i < 0 || (!flow && lines.filter(belongs).length < 2)) return false;
  const [moved] = lines.splice(i, 1);
  data[f] = lines.join("\n");
  if (flow && !lines.length) data.hidden[zone] = true;
  return store(moved);
}

/* Pages « suite » : une rubrique par contenu reporté, dans l'ordre du modèle */
function contSections(cont, data) {
  const order = [...new Set([...orderOf("main"), ...orderOf("side"), "profil", "comp", "exp", "form", "lang", "interets"])];
  const title = { profil: "Profil", comp: "Compétences", exp: "Expériences professionnelles", form: "Formations", lang: "Langues", interets: "Centres d'intérêt" };
  return order.filter(k => cont[k]?.length).map(k => {
    let items = [];
    if (k === "exp" || k === "form") cont[k].forEach(o => {
      const head = [o.dates, [k === "exp" ? (o.ent || "").toUpperCase() : o.etab, o.lieu].filter(Boolean).join(" — ")].filter(Boolean).join(" | ");
      if (head) items.push({ t: head, plain: 1 });
      const sub = k === "exp" ? o.poste : o.dip;
      if (sub) items.push({ t: sub, plain: 1, b: 1 });
      rows(k === "exp" ? o.missions : o.desc).forEach(t => items.push({ t }));
    });
    else items = cont[k].map(t => ({ t, plain: k === "profil" }));
    return { titre: title[k] + (data.hidden[k] ? "" : " (suite)"), items };
  });
}

/* Une rubrique ajoutée dont le titre correspond à une case existante remplit cette case (pas de doublon) */
const ALIASES = [
  [/^(comp[ée]tences?( cl[ée]s)?|domaines? de comp[ée]tences?)$/i, "competences"],
  [/^langues?( parl[ée]es)?$/i, "langues"],
  [/^(loisirs?|hobbies|hobby|centres? d.int[ée]r[êe]ts?)$/i, "interets"]
];
const IT_TITLE = /^(comp[ée]tences? )?(en )?(informatiques?|bureautique|logiciels?|outils informatiques?|ma[îi]trise (de l.)?(outil )?informatique)$/i;
const IT_ZONE = () => NEW_MODELS[S.tpl]?.zones.some(z => z.type === "info");

function foldExtras(data) {
  data.informatique = "";
  const join = (a, b) => [...new Set([...rows(a), ...rows(b)])].join("\n");
  data.extra = data.extra.filter(s => {
    const t = (s.titre || "").trim();
    /* case « Informatiques » du modèle si elle existe, sinon les compétences */
    if (IT_TITLE.test(t)) { const f = IT_ZONE() ? "informatique" : "competences"; data[f] = join(data[f], s.contenu || ""); return false; }
    const a = ALIASES.find(([re]) => re.test(t));
    if (a) { data[a[1]] = join(data[a[1]], s.contenu || ""); return false; }
    return true;
  });
}

/* ---------- Plan de page ---------- */
let PLAN = null;
const SHORT_LINES = 6;

function makePlan() {
  const real = S, isFlow = !NEW_MODELS[real.tpl];
  const data = JSON.parse(JSON.stringify(real));
  data.hidden = {}; data.placed = [];
  const cont = {}, stuck = [];
  let r;
  S = data;
  try {
    foldExtras(data);
    if (data.tpl === "blue" && noProfile()) data.hidden.profil = true;
    const extras = typeof userSections === "function" ? userSections() : [];
    r = fit();
    for (let n = 0; n < 600; n++) {
      const zone = r.over.find(z => !stuck.includes(z));
      if (!zone) break;
      /* colonne principale des modèles 1 et 2 : on reporte depuis la fin, pour garder l'ordre de lecture */
      let done = false;
      if (zone === "main") done = orderOf("main").slice().reverse().some(k => cutSection(data, k, cont, true));
      else if (zone === "side") done = (S.tpl === "olive" ? ["profil"] : orderOf("side").slice().reverse()).some(k => cutSection(data, k, cont, true));
      else done = cutSection(data, zone, cont, isFlow);
      if (done) r = fit(); else stuck.push(zone);
    }
    /* courtes rubriques : sur la 1re page si elles y tiennent sans rien pousser */
    const rest = [];
    extras.forEach(s => {
      const short = s.items.reduce((n, i) => n + wrap(i.t, 11, 0, 300).length, 0) <= SHORT_LINES;
      if (short && !Object.keys(cont).length && !stuck.length) {
        data.placed.push(s);
        const t = fit();
        if (!t.over.length) { r = t; return; }
        data.placed.pop();
      }
      rest.push(s);
    });
    PLAN = { data, r, stuck, placed: data.placed, suite: [...contSections(cont, data), ...rest], continued: Object.keys(cont).length > 0 };
  } finally { S = real; }
  return PLAN;
}

/* Exécute un export avec le contenu réellement placé sur la 1re page */
async function withPlan(fn) {
  const plan = makePlan(), real = S;
  document.body.inert = true;
  S = plan.data;
  try { return await fn(); }
  finally { S = real; document.body.inert = false; }
}

/* ---------- Formulaire : ordre des rubriques ---------- */
function renderOrder(parent) {
  const plan = makePlan();
  Object.keys(ORDERS[S.tpl]).forEach(col => {
    const present = col === "main" && !NEW_MODELS[S.tpl] ? plan.placed.map(s => "x:" + s.titre) : [];
    const list = orderOf(col, present);
    const box = el("div", parent, null, "xr-card");
    el("strong", box, col === "side" ? "Ordre dans la colonne de gauche" : "Ordre des rubriques sur la première page");
    list.forEach((k, i) => {
      const line = el("div", box, null, "xr-line");
      el("span", line, sectionName(k));
      const move = (label, d) => {
        const b = el("button", line, label, "link-blue");
        b.type = "button";
        b.setAttribute("aria-label", (d < 0 ? "Monter " : "Descendre ") + sectionName(k));
        b.disabled = !list[i + d];
        b.onclick = () => {
          const next = list.slice();
          [next[i], next[i + d]] = [next[i + d], next[i]];
          S.order = S.order || {};
          S.order[S.tpl] = Object.assign({}, S.order[S.tpl], { [col]: next });
          save(); draw(); form();
        };
      };
      move("↑", -1); move("↓", 1);
    });
  });
}
