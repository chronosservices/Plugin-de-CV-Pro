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

/* Modèles PowerPoint : chaque rubrique de la colonne principale est une bande [clé, haut, bas].
   Déplacer une rubrique = déplacer la bande avec son décor. */
const BANDS = {
  m002: { x0: 235, x1: 999, b: [["comp", 30, 185], ["exp", 185, 600], ["form", 600, 830]] },
  m005: { x0: 174, x1: 999, b: [["form", 116, 270], ["comp", 270, 436], ["exp", 436, 736], ["lang", 736, 842]] },
  m007: { x0: 0, x1: 999, b: [["form", 229, 424], ["comp", 424, 557], ["exp", 557, 842]] },
  m011: { x0: 0, x1: 383, b: [["exp", 118, 548], ["form", 548, 842]] },
  m034: { x0: 209.5, x1: 999, b: [["profil", 175, 278], ["exp", 278, 595], ["form", 595, 780]] }
};

function modelFor(id) {
  const M = NEW_MODELS[id], B = BANDS[id];
  const order = orderOf("main");
  let y = B.b[0][1];
  const moves = {};
  order.forEach(k => { const [, a, b] = B.b.find(v => v[0] === k); moves[k] = y - a; y += b - a; });
  const dyAt = (x, yy) => {
    if (x < B.x0 || x > B.x1) return 0;
    const band = B.b.find(v => yy >= v[1] && yy < v[2]);
    return band ? moves[band[0]] : 0;
  };
  const shift = o => {
    const [x, yy, w, h] = o.box, d = dyAt(x + w / 2, yy + Math.min(h, 40) / 2);
    return Object.assign({}, o, { box: [x, yy + d, w, h], dy: d });
  };
  return Object.assign({}, M, { heads: M.heads.map(shift), zones: M.zones.map(shift), moves, dyAt, moved: Object.values(moves).some(Boolean) });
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
  const key = id + JSON.stringify(M.moves);
  if (BG_CACHE[key]) return BG_CACHE[key];
  const B = BANDS[id], [sw, sh] = NEW_MODELS[id].size, fx = im.width / sw, fy = im.height / sh;
  const c = document.createElement("canvas");
  c.width = im.width; c.height = im.height;
  const g = c.getContext("2d");
  g.drawImage(im, 0, 0);
  const x = Math.round(B.x0 * fx), w = Math.round(Math.min(B.x1, sw) * fx) - x;
  B.b.forEach(([k, a, b]) => {
    const h = Math.min(b, sh) - a;
    g.drawImage(im, x, a * fy, w, h * fy, x, (a + M.moves[k]) * fy, w, h * fy);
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

  if (zone === "gauges") return cutSection(data, rows(data.competences).length ? "comp" : "lang", cont, true);

  if (zone === "exp" || zone === "form") {
    const list = data[zone].filter(o => Object.values(o).some(Boolean));
    if (!list.length) return false;
    const last = list[list.length - 1], field = zone === "exp" ? "missions" : "desc", lines = rows(last[field]);
    if (list.length > 1) { data[zone] = list.slice(0, -1); return store(last); }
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

/* ---------- Plan de page ---------- */
let PLAN = null;
const SHORT_LINES = 6;

function makePlan() {
  const real = S, isFlow = !NEW_MODELS[real.tpl];
  const data = JSON.parse(JSON.stringify(real));
  data.hidden = {}; data.placed = [];
  const cont = {}, stuck = [];
  const extras = typeof userSections === "function" ? userSections() : [];
  let r;
  S = data;
  try {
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
