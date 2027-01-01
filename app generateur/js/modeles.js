/* Modèles PowerPoint 002, 005, 007, 011, 034 : une seule description pour l'aperçu, le PDF et le .pptx.
   Coordonnées en points de la diapositive d'origine [x, y, largeur, hauteur]. */
"use strict";
const WHITE = "#ffffff", BLK = "#111111";
/* z(type, id de la forme, boîte, taille, options) */
const z = (type, id, box, sz, o = {}) => Object.assign({ type, id, box, sz }, o);
const h = (text, box, sz, o = {}) => Object.assign({ text, box, sz }, o);
const NEW_MODELS = {
  m002: { num: "002", title: "Modèle 002 — Vert & jaune", desc: "Colonne verte, photo ronde, bandeaux jaunes, langues, informatique et loisirs.",
    size: [595, 842], photo: { id: 4, box: [37, 21, 151, 155] },
    heads: [h("DOMAINES DE COMPÉTENCES",[248,47,311,19],12,{al:"c"}), h("EXPÉRIENCES PROFESSIONNELLES",[247,197,305,19],12,{al:"c"}), h("FORMATIONS",[248,613,311,19],12,{al:"c"}),
      h("CONTACT",[42,342,111,14],12,{b:1}), h("LANGUES",[41,472,111,14],12,{b:1}), h("INFORMATIQUES",[41,575,111,14],12,{b:1}), h("LOISIRS",[42,660,125,14],12,{b:1})],
    zones: [z("name",54,[30,193,149,33],14,{al:"c",b:1}), z("profil",48,[30,230,157,108],11),
      z("contact",46,[42,381,155,85],11,{labels:["Téléphone : ","E-mail : ","Adresse : "]}), z("lang",68,[42,502,152,70],11),
      z("info",71,[42,604,152,54],11), z("hobby",72,[42,695,152,130],11),
      z("comp",62,[248,70,342,124],11,{bul:1}), z("exp",65,[248,222,342,388],11), z("form",66,[248,642,335,188],11)] },
  m005: { num: "005", title: "Modèle 005 — Anthracite", desc: "Colonne anthracite avec icônes contact, poste recherché, compétences clés et langues.",
    size: [595.5, 841.6],
    heads: [h("A propos de moi",[198,20,174,21],12,{c:WHITE}), h("FORMATIONS",[192,127,112,14],12,{b:1}), h("COMPÉTENCES CLÉS",[192,283,181,14],12,{b:1}), h("EXPÉRIENCES PROFESSIONNELLES",[192,450,246,14],12,{b:1}), h("LANGUES",[192,748,90,14],12,{b:1})],
    zones: [z("name",5,[6,57,158,64],14,{al:"c",b:1,c:WHITE}), z("poste",159,[13,150,137,66],14,{al:"c",b:1,c:WHITE}),
      z("adresse",156,[16,296,143,28],11,{al:"c",c:WHITE}), z("email",157,[10,380,152,28],11,{al:"c",c:WHITE}), z("tel",158,[17,478,137,28],11,{al:"c",c:WHITE}),
      z("profil",50,[193,57,375,48],11), z("form",39,[187,146,385,136],11,{tc:"#8f8262"}), z("comp",114,[198,307,360,116],11,{bul:1}),
      z("exp",43,[189,476,375,268],11,{tc:"#8f8262"}), z("lang1",47,[206,777,360,28],11)] },
  m007: { num: "007", title: "Modèle 007 — Bandeau jaune", desc: "Une colonne, bandeau de contact jaune et jauges de compétences et de langues.",
    size: [595, 842],
    heads: [h("OBJECTIFS",[14,145,81,21],12,{b:1}), h("FORMATIONS",[14,234,98,21],12,{b:1}), h("COMPÉTENCES",[18,427,105,21],12,{b:1}), h("EXPÉRIENCE PROFESSIONNELLE",[18,567,233,21],12,{b:1})],
    zones: [z("name",8,[9,30,420,24],14,{b:1}), z("poste",2,[9,54,460,26],16), z("contactLine",7,[9,97,575,26],11),
      z("profil",9,[9,164,560,62],11), z("form",50,[21,260,550,164],11),
      z("gauges",36,[18,471,555,75],11), z("expSlots",13,[110,590,460,248],11,{dateId:[15,52,53]})] },
  m011: { num: "011", title: "Modèle 011 — Bleu nuit", desc: "Colonne droite bleu nuit, contact, profil, curseurs de langues et loisirs.",
    size: [595.5, 841.6], sliders: { ids: [36,38,40], line: [440,101], y: [579,604,629], w: 9 },
    heads: [h("EXPÉRIENCES PROFESSIONNELLES",[15,131,237,21],12,{b:1}), h("FORMATIONS",[18,559,98,21],12,{b:1}), h("CONTACT",[439,66,72,21],12,{b:1,c:WHITE}), h("PROFIL",[437,224,90,21],12,{b:1,c:WHITE}),
      h("COMPÉTENCES CLÉS",[420,381,139,21],12,{b:1,c:WHITE}), h("LANGUES",[380,526,214,20],11,{b:1,c:WHITE,al:"c"}), h("LOISIRS",[382,681,214,20],11,{b:1,c:WHITE,al:"c"})],
    zones: [z("name",7,[18,30,340,24],14), z("poste",57,[15,65,360,30],16,{b:1}), z("contact",6,[390,102,198,70],11,{al:"c",c:WHITE,labels:["Tel : ","Adresse : ","Email : "],order:[0,2,1]}),
      z("profil",44,[388,256,198,118],10,{al:"c",c:WHITE}), z("comp",65,[387,408,207,112],11,{al:"c",c:WHITE,b:1}), z("hobby",72,[385,711,207,118],11,{al:"c",c:WHITE,b:1}),
      z("exp",60,[13,156,369,396],11), z("form",64,[15,595,362,240],11)] },
  m034: { num: "034", title: "Modèle 034 — Bleu ciel", desc: "Photo, en-tête bleu, compétences, hobbies et barres de langues.",
    size: [540, 780], photo: { id: 17, box: [11,34,118,126] }, bars: { ids: [49,51,53], x: 22, w: 159, y: [600,629,660], h: 4, color: "#1b6fb0" },
    heads: [h("A PROPOS DE MOI",[219,183,150,21],12), h("EXPÉRIENCES PROFESSIONNELLES",[218,284,230,21],12), h("FORMATIONS",[219,602,110,21],12), h("COMPÉTENCES",[7,191,178,21],12), h("HOBBIES",[15,391,178,21],12), h("LANGUES",[15,548,178,21],12)],
    zones: [z("name",9,[217,43,260,24],14), z("poste",10,[208,77,332,26],16,{b:1}), z("contact",11,[217,112,315,57],11,{labels:["TEL : ","E-mail : ","ADRESSE : "]}),
      z("profil",13,[219,207,312,72],11,{table:1}), z("comp",59,[7,222,196,166],11,{bul:1}), z("hobby",27,[7,429,190,112],11,{bul:1,table:1}),
      z("langBars",47,[15,578,185,95],11,{table:1}), z("exp",37,[219,309,322,290],11), z("form",38,[218,629,322,148],11)] }
};

/* ---------- Contenu ---------- */
const IT_RE = /(word|excel|powerpoint|office|informatique|logiciel|internet|outlook|photoshop|illustrator|canva|sage|\bsap\b|sharepoint|\berp\b)/i;
const filled = l => l.filter(o => Object.values(o).some(Boolean));
function levelOf(t) {
  const p = t.match(/(\d{1,3})\s*%/); if (p) return Math.min(100, +p[1]) / 100;
  if (/maternel|natif|bilingue|expert/i.test(t)) return 1;
  if (/courant|avanc|très bon/i.test(t)) return .85;
  if (/interm|moyen|bon|scolaire/i.test(t)) return .6;
  if (/d[ée]butant|notion|basique/i.test(t)) return .35;
  return .75;
}
const shortName = t => t.split(/\s*[:(]\s*/)[0];
const txt = (t, o = {}) => Object.assign({ role: "txt", t }, o);
function expRows(o, noDates) {
  const r = [], head = [noDates ? "" : o.dates, [(o.ent || "").toUpperCase(), o.lieu].filter(Boolean).join(" — ")].filter(Boolean).join(" | ");
  if (head) r.push({ role: "hdr", t: head });
  if (o.poste) r.push({ role: "title", t: o.poste });
  rows(o.missions).forEach(m => r.push({ role: "bul", t: m }));
  return r;
}
function zoneRows(zn, hideIt) {
  const list = v => rows(v).map(t => ({ role: zn.bul ? "bul" : "txt", t }));
  const ph = t => [txt(t, { ph: 1 })];
  const or = (a, t) => a.length ? a : ph(t);
  switch (zn.type) {
    case "name": return or(rows(S.nom.toUpperCase()).map(t => txt(t)), "NOM ET PRÉNOM");
    case "poste": return S.showPosteTitle === false ? [] : or(rows(S.poste).map(t => txt(t)), "Poste recherché");
    case "profil": return or(rows(S.profil).map(t => txt(t)), "Décrivez en quelques lignes vos compétences et vos objectifs.");
    case "tel": case "email": case "adresse": return or(rows(S[zn.type]).map(t => txt(t)), { tel: "Contact", email: "E-mail", adresse: "Adresse" }[zn.type]);
    case "contact": {
      const v = [S.tel, S.email, S.adresse];
      const r = (zn.order || [0, 1, 2]).map((i, n) => v[i].trim() ? txt(zn.labels[n] + v[i].trim()) : txt(zn.labels[n] + "……………", { ph: 1 }));
      if (S.pnpe.trim()) r.push(txt("N°PNPE : " + S.pnpe.trim()));
      return r;
    }
    case "contactLine": return or([[S.tel, "Tel : "], [S.email, "Mail : "], [S.adresse, "Adresse : "], [S.pnpe, "N°PNPE : "]].filter(a => a[0].trim()).map(a => a[1] + a[0].trim()).join("  |  ").split("\n").filter(Boolean).map(t => txt(t)), "Tel | Mail | Adresse");
    case "comp": return or(list(rows(S.competences).filter(c => !hideIt || !IT_RE.test(c)).join("\n")), "……………………");
    case "info": return or(list([...new Set([...rows(S.informatique || ""), ...rows(S.competences).filter(c => IT_RE.test(c))])].join("\n")), "…………");
    case "lang": return or(list(S.langues), "Français : …………");
    case "lang1": return or(list(rows(S.langues).join("   ·   ")), "Langue");
    case "hobby": return or(list(S.interets), "……………");
    case "exp": {
      const ex = filled(S.exp), r = [];
      ex.forEach((o, i) => { if (i) r.push({ role: "gap", t: "" }); r.push(...expRows(o)); });
      return or(r, "20XX-20XX | NOM DE L'ENTREPRISE");
    }
    case "form": {
      const r = [];
      filled(S.form).forEach((o, i) => {
        if (i) r.push({ role: "gap", t: "" });
        const head = [o.dates, [o.etab, o.lieu].filter(Boolean).join(" — ")].filter(Boolean).join(" | ");
        if (head) r.push({ role: "hdr", t: head });
        if (o.dip) r.push({ role: "title", t: o.dip });
        rows(o.desc).forEach(d => r.push(txt(d)));
      });
      return or(r, "20XX-20XX | Nom de l'établissement");
    }
  }
  return [];
}
const gaugeItems = () => [...rows(S.langues), ...rows(S.competences)].slice(0, 6);

function gaugeLabel(t, col) {
  const w = col ? 84 : 96, name = shortName(t);
  for (const sz of [10.5, 9.5, 8.5, 7.5, 6.5]) {
    const l = wrap(name, sz, 0, w);
    if (l.length <= (sz > 9.5 ? 1 : 2)) return { sz, l };
  }
  return { sz: 6.5, l: wrap(name, 6.5, 0, w).slice(0, 2) };
}

/* Hauteur du contenu d'une rubrique de la colonne principale, pour un corps réduit de k */
function bandContent(id, v, k) {
  const M = NEW_MODELS[id], B = BANDS[id];
  const zn = M.zones.find(o => { const x = o.box[0] + o.box[2] / 2, y = o.box[1] + Math.min(o.box[3], 40) / 2; return x >= B.x0 && x <= B.x1 && y >= v.a && y < v.b; });
  if (!zn) return v.b - v.a - v.off - v.pad;
  if (zn.type === "gauges") return Math.min(3, Math.max(1, gaugeItems().length)) * 22.5;
  if (zn.type === "expSlots") {
    const ex = filled(S.exp);
    return Math.max(20, ex.reduce((sum, o) => sum + Math.max(setLines([], expRows(o, true), [0, 0, zn.box[2]], zn.sz, zn, k), setLines([], o.dates ? [txt(o.dates)] : [], [0, 0, 94], zn.sz, zn, k)) + 7, 0));
  }
  return setLines([], zoneRows(zn, M.zones.some(a => a.type === "info")), zn.box, zn.sz, zn, k);
}

/* ---------- Aperçu et PDF ---------- */
function setLines(out, rs, box, sz, zn, k) {
  const [bx, by, bw] = box; let y = by + 3.6;
  rs.forEach(r => {
    const s = sz * k, lh = s * 1.2;
    if (r.role === "gap") { y += lh * .6; return; }
    const b = r.role === "title" || zn.b ? 1 : 0, ind = r.role === "bul" && zn.al !== "c" ? 11 : 0;
    const c = r.role === "title" && zn.tc ? zn.tc : (zn.c || BLK);
    wrap(r.t, s, b, bw - 14 - ind).forEach((l, i) => {
      const w = wid(l, s, b), x = zn.al === "c" ? bx + (bw - w) / 2 : bx + 7 + ind;
      if (ind && !i) out.push({ r: [bx + 9, y + s * .48, 2.6, 2.6], c, ph: r.ph });
      out.push({ t: l, x, y: y + s * .92, sz: s, b, c, w, ph: r.ph });
      y += lh;
    });
  });
  return y - by;
}
const KS = [1, .95, .9, .85, .8];
function fitZone(zn, rs, sizes = KS) {
  let out, used, k;
  for (k of sizes) { out = []; used = setLines(out, rs, zn.box, zn.sz, zn, k); if (used <= zn.box[3] + 2) break; }
  return { out, k, used, over: used > zn.box[3] + 2 };
}
function layoutNew(id) {
  const M = modelFor(id), P = [], [sw, sh] = M.size, hideIt = M.zones.some(a => a.type === "info");
  const ks = {}, slots = [], over = [], free = [];
  over.push(...M.short);
  M.heads.forEach(a => {
    const w = wid(a.text, a.sz, a.b), [x, y, bw] = a.box;
    P.push({ t: a.text, x: a.al === "c" ? x + (bw - w) / 2 : x + 7, y: y + 3.6 + a.sz * .92, sz: a.sz, b: a.b, c: a.c || BLK, w });
  });
  if (M.photo) { const [x, y, w, hh] = M.photo.box; P.push({ img: S.photo || silOval, x, y, w, h: hh, ph: !S.photo }); }
  M.zones.forEach(zn => {
    if (zn.type === "gauges") {
      gaugeItems().forEach((t, i) => {
        const col = i < 3 ? 0 : 1, y = 480 + zn.dy + (i % 3) * 22.5, lx = col ? 300 : 18, bx = col ? 390 : 120;
        const g = gaugeLabel(t, col);
        g.l.forEach((l, j) => P.push({ t: l, x: lx + 4, y: y + (g.l.length > 1 ? 4 + j * g.sz * 1.1 : 8), sz: g.sz, c: BLK, w: wid(l, g.sz, 0) }));
        P.push({ r: [bx, y, 155, 9], c: "#f2f2f2" });
        P.push({ r: [bx, y, 155 * levelOf(t), 9], c: "#ffd966" });
      });
      if (rows(S.langues).length + rows(S.competences).length > 6) over.push("gauges");
      return;
    }
    if (zn.type === "langBars") {
      const l = rows(S.langues).slice(0, 3);
      l.forEach((t, i) => {
        const y = M.bars.y[i] + (zn.dy || 0);
        setLines(P, [txt(t)], [15, y - 20, 185, 16], 10, {}, 1);
        P.push({ r: [M.bars.x, y, M.bars.w, M.bars.h], c: "#ffffff" });
        P.push({ r: [M.bars.x, y, M.bars.w * levelOf(t), M.bars.h], c: M.bars.color });
      });
      if (rows(S.langues).length > 3) over.push("lang");
      return;
    }
    if (zn.type === "expSlots") {
      const ex = filled(S.exp); let k, out, used;
      for (k of [zn.k]) {
        out = []; slots.length = 0; let y = zn.box[1];
        ex.forEach(o => {
          const hh = setLines(out, expRows(o, true), [zn.box[0], y, zn.box[2]], zn.sz, zn, k);
          const dh = setLines(out, o.dates ? [txt(o.dates)] : [], [14, y, 94], zn.sz, zn, k);
          slots.push({ o, y, h: Math.max(hh, dh) }); y += Math.max(hh, dh) + 7;
        });
        used = y - zn.box[1]; if (used <= zn.box[3]) break;
      }
      ks[zn.id] = k;
      P.push(...out); if (ex.length) P.push({ r: [101, zn.box[1] + 4, .8, Math.min(used, zn.box[3]) - 10], c: "#ffd966" });
      return;
    }
    const rs = zoneRows(zn, hideIt), f = fitZone(zn, rs, zn.band && zn.type !== "lang1" ? [zn.k] : KS);
    ks[zn.id] = f.k; P.push(...f.out);
    /* colonne principale : le dépassement est décidé par la hauteur des bandes (M.short) */
    if (f.over && (!zn.band || zn.type === "lang1")) over.push(zn.type === "lang1" ? "lang" : zn.type);
    if (M.sliders && zn.type === "hobby") rows(S.langues).slice(0, 3).forEach((t, i) => {
      const y = M.sliders.y[i], [x, w] = M.sliders.line;
      setLines(P, [txt(shortName(t))], [x - 7, y - 17, w + 14, 14], 9, { al: "c", c: WHITE }, 1);
      P.push({ e: [x + w * levelOf(t), y, 4.5, 5], c: WHITE });
    });
  });
  if (M.sliders && rows(S.langues).length > 3) over.push("lang");
  /* courtes rubriques sous la dernière rubrique de la colonne principale */
  const lastKey = Object.values(M.at).pop().v.k;
  const host = M.zones.find(o => o.band === lastKey), col = M.zones.find(o => o.band === "exp");
  free.push({ x: col.box[0] === 110 ? 14 : col.box[0], w: col.box[2], y: M.end + 2, end: Math.min(M.bottom, sh - 4), id: (host.type === "gauges" ? col : host).id });
  const boxes = [];
  (S.placed || []).forEach((s, n) => {
    const lines = f => s.items.reduce((a, i) => a + wrap(i.t, 11, 0, f.w - 25).length, 0);
    const f = free.find(f => f.y + 20 + lines(f) * 13.2 <= f.end);
    if (!f) { over.push("place" + n); return; }
    const h = 20 + lines(f) * 13.2, title = s.titre.toUpperCase();
    P.push({ t: title, x: f.x + 7, y: f.y + 12.5, sz: 11, b: 1, c: BLK, w: wid(title, 11, 1) });
    setLines(P, s.items.map(i => ({ role: "bul", t: i.t })), [f.x, f.y + 17, f.w], 11, {}, 1);
    boxes.push({ s, box: [f.x, f.y, f.w, h], host: f.id });
    f.y += h + 6;
  });
  /* mise à l'échelle vers l'A4 (595 x 842) */
  const fx = 595 / sw, fy = 842 / sh, f = Math.min(fx, fy);
  P.forEach(o => {
    if (o.r) o.r = [o.r[0] * fx, o.r[1] * fy, o.r[2] * fx, o.r[3] * fy];
    else if (o.e) o.e = [o.e[0] * fx, o.e[1] * fy, o.e[2] * f, o.e[3] * f];
    else if ("img" in o) { o.x *= fx; o.y *= fy; o.w *= fx; o.h *= fy; }
    else { o.x *= fx; o.y *= fy; o.sz *= f; o.w = wid(o.t, o.sz, o.b); }
  });
  P.unshift({ img: bgFor(id, M), x: 0, y: 0, w: 595, h: 842 });
  return { P: [P], sy: 0, ks, slots, over, boxes };
}

/* ---------- Export PowerPoint ---------- */
const EMU = 12700;
async function makeNewPptx(id) {
  const M = modelFor(id), lay = layoutNew(id), hideIt = M.zones.some(a => a.type === "info");
  const zip = await JSZip.loadAsync(window.CV_TPL[id].pptx, { base64: true });
  const parse = async p => new DOMParser().parseFromString(await zip.file(p).async("string"), "application/xml");
  const write = (p, x) => zip.file(p, new XMLSerializer().serializeToString(x));
  const xml = await parse("ppt/slides/slide1.xml");
  const all = (n, t) => [...n.getElementsByTagNameNS(ANS, t)];
  const byId = i => { const c = [...xml.getElementsByTagNameNS(PNS, "cNvPr")].find(e => e.getAttribute("id") === String(i)); return c && c.parentNode.parentNode; };
  const move = (sp, box) => {
    const off = all(sp, "off")[0], ext = all(sp, "ext").find(e => e.hasAttribute("cx"));
    if (!off || !ext) return;
    off.setAttribute("x", Math.round(box[0] * EMU)); off.setAttribute("y", Math.round(box[1] * EMU));
    ext.setAttribute("cx", Math.round(box[2] * EMU)); ext.setAttribute("cy", Math.round(box[3] * EMU));
  };
  const clone = (sp, parent = sp.parentNode) => { const c = sp.cloneNode(true); const p = c.getElementsByTagNameNS(PNS, "cNvPr")[0]; p.setAttribute("id", String(nextId++)); parent.append(c); return c; };
  let nextId = 5000;
  const color = (rPr, hex) => {
    [...rPr.children].filter(c => /Fill$/.test(c.localName)).forEach(c => c.remove());
    const sf = xml.createElementNS(ANS, "a:solidFill"), cl = xml.createElementNS(ANS, "a:srgbClr");
    cl.setAttribute("val", hex.slice(1)); sf.append(cl);
    const ln = [...rPr.children].find(c => c.localName === "ln");
    ln ? ln.after(sf) : rPr.prepend(sf);
  };
  const para = (r, zn, k) => {
    const p = xml.createElementNS(ANS, "a:p"), pPr = xml.createElementNS(ANS, "a:pPr");
    pPr.setAttribute("algn", zn.al === "c" ? "ctr" : "l");
    if (r.role === "bul" && zn.al !== "c") {
      pPr.setAttribute("marL", "139700"); pPr.setAttribute("indent", "-114300");
      const bu = xml.createElementNS(ANS, "a:buChar"); bu.setAttribute("char", "•"); pPr.append(bu);
    } else pPr.append(xml.createElementNS(ANS, "a:buNone"));
    const rPr = xml.createElementNS(ANS, "a:rPr");
    rPr.setAttribute("lang", "fr-FR"); rPr.setAttribute("sz", String(Math.round(zn.sz * k * (r.role === "gap" ? 60 : 100))));
    rPr.setAttribute("b", r.role === "title" || zn.b ? "1" : "0");
    color(rPr, r.role === "title" && zn.tc ? zn.tc : (zn.c || BLK));
    const font = xml.createElementNS(ANS, "a:latin"); font.setAttribute("typeface", "Arial"); rPr.append(font);
    p.append(pPr);
    if (r.role === "gap") { const e = xml.createElementNS(ANS, "a:endParaRPr"); e.setAttribute("sz", rPr.getAttribute("sz")); p.append(e); return p; }
    const run = xml.createElementNS(ANS, "a:r"), t = xml.createElementNS(ANS, "a:t");
    t.textContent = r.t.replace(/[\x00-\x08\x0b-\x1f]/g, "");
    run.append(rPr, t); p.append(run);
    return p;
  };
  const fill = (sp, rs, zn, k) => {
    if (!sp) return;
    const tx = sp.getElementsByTagNameNS(PNS, "txBody")[0] || all(sp, "txBody")[0];
    if (!tx) return;
    const keep = [...tx.children].filter(c => c.localName === "bodyPr" || c.localName === "lstStyle");
    const ps = rs.map(r => para(r, zn, k));
    if (!ps.length) ps.push(xml.createElementNS(ANS, "a:p"));
    keep.filter(c => c.localName === "bodyPr").forEach(c => c.setAttribute("wrap", "square"));
    tx.replaceChildren(...keep, ...ps);
  };
  /* modèle de texte des jauges : copié avant qu'une rubrique masquée ne soit retirée */
  const tree = xml.getElementsByTagNameNS(PNS, "spTree")[0], gaugeRef = id === "m007" ? byId(9) : null;
  /* ordre choisi : chaque forme suit sa bande */
  if (M.moved) [...xml.getElementsByTagNameNS(PNS, "spTree")[0].children].forEach(c => {
    const off = all(c, "off")[0], ext = all(c, "ext").find(e => e.hasAttribute("cx"));
    if (!off || !ext) return;
    const v = (e, a) => +e.getAttribute(a) / EMU;
    const x = v(off, "x") + v(ext, "cx") / 2, y0 = v(off, "y"), y1 = y0 + v(ext, "cy"), mid = (y0 + y1) / 2;
    if (!M.inColumn(x) || mid < M.top || mid >= M.bottom) return;
    /* rubrique masquée : son titre et sa zone disparaissent */
    if (M.gone.some(v => mid >= v.a && mid < v.b)) { c.remove(); return; }
    const a = M.mapY(y0), b = M.mapY(Math.min(y1, M.bottom - .01));
    off.setAttribute("y", Math.round(a * EMU));
    if (y1 > y0) ext.setAttribute("cy", Math.round(Math.max(0, b - a) * EMU));
  });
  /* courtes rubriques : blocs de texte copiés sur celui qui les accueille */
  const extraShapes = lay.boxes.map(b => ({ b, sp: byId(b.host) && clone(byId(b.host)) }));
  M.zones.forEach(zn => {
    const sp = byId(zn.id); if (!sp) return;
    if (zn.type === "gauges") {
      const items = gaugeItems();
      [0, 1, 2, 3, 4, 5].forEach(i => {
        const bid = 38 + i * 2, col = i < 3 ? 0 : 1, y = 480 + zn.dy + (i % 3) * 22.5;
        const bar = byId(bid), track = byId(bid - 1);
        if (!items[i]) { bar?.remove(); track?.remove(); return; }
        if (bar) move(bar, [col ? 390 : 120, y, 155 * levelOf(items[i]), 9]);
        const g = gaugeLabel(items[i], col), lb = clone(gaugeRef, tree), two = g.l.length > 1;
        move(lb, [col ? 304 : 22, two ? y - 6 : y - 2, col ? 86 : 98, two ? 22 : 15]);
        fill(lb, g.l.map(t => txt(t)), { sz: g.sz }, 1);
        all(lb, "bodyPr").forEach(e => { ["tIns", "bIns", "lIns", "rIns"].forEach(n => e.setAttribute(n, "0")); });
      });
      sp.remove();
      return;
    }
    if (zn.type === "expSlots") {
      const dates = zn.dateId.map(byId).filter(Boolean), line = byId(17), ex = filled(S.exp), k = lay.ks[zn.id];
      if (!ex.length) { sp.remove(); dates.forEach(d => d.remove()); line?.remove(); return; }
      lay.slots.forEach(s => {
        const body = clone(sp); move(body, [zn.box[0], s.y, zn.box[2], s.h]); fill(body, expRows(s.o, true), zn, k);
        if (dates[0]) { const d = clone(dates[0]); move(d, [14, s.y, 94, 20]); fill(d, s.o.dates ? [txt(s.o.dates)] : [], zn, k); }
      });
      sp.remove(); dates.forEach(d => d.remove());
      if (line) move(line, [101, zn.box[1] + 4, 0, Math.min(zn.box[3], lay.slots.reduce((a, s) => a + s.h + 7, 0)) - 10]);
      return;
    }
    if (zn.type === "langBars") {
      const l = rows(S.langues).slice(0, 3);
      all(sp, "tc").forEach((c, i) => fill({ getElementsByTagNameNS: (ns, t) => c.getElementsByTagNameNS(ns === PNS ? ANS : ns, t) }, l[i] ? [txt(l[i])] : [], { sz: 10 }, 1));
      M.bars.ids.forEach((bid, i) => {
        const bar = byId(bid); if (!bar) return;
        if (!l[i]) { bar.remove(); byId(bid - 1)?.remove(); return; }
        move(bar, [M.bars.x, M.bars.y[i] + (zn.dy || 0), M.bars.w * levelOf(l[i]), M.bars.h]);
      });
      return;
    }
    const rs = zoneRows(zn, hideIt).filter(r => !r.ph), k = lay.ks[zn.id] || 1;
    if (zn.table) {
      const cells = all(sp, "tc");
      cells.forEach((c, i) => {
        const tx = all(c, "txBody")[0];
        const part = cells.length === 1 ? rs : (i === cells.length - 1 ? rs.slice(i) : rs.slice(i, i + 1));
        const ps = part.map(r => para(r, zn, k)); if (!ps.length) ps.push(xml.createElementNS(ANS, "a:p"));
        tx.replaceChildren(...[...tx.children].filter(e => e.localName === "bodyPr" || e.localName === "lstStyle"), ...ps);
      });
      return;
    }
    fill(sp, rs, zn, k);
    /* la boîte suit la zone de l'aperçu (hors groupe) */
    if (sp.parentNode.localName === "spTree") move(sp, zn.box);
    all(sp, "normAutofit").concat(all(sp, "spAutoFit")).forEach(e => e.remove());
  });
  if (M.sliders) {
    const l = rows(S.langues).slice(0, 3), [x, w] = M.sliders.line, ref = byId(72);
    M.sliders.ids.forEach((sid, i) => {
      const dot = byId(sid); if (!dot) return;
      if (!l[i]) { dot.remove(); return; }
      const y = M.sliders.y[i];
      move(dot, [x + w * levelOf(l[i]) - 4.5, y - 5, 9, 10]);
      if (ref) { const lb = clone(ref); move(lb, [x - 7, y - 19, w + 14, 16]); fill(lb, [txt(shortName(l[i]))], { sz: 9, al: "c", c: WHITE }, 1); }
    });
  }
  extraShapes.forEach(({ b, sp }) => {
    if (!sp) return;
    move(sp, b.box);
    fill(sp, [{ role: "title", t: b.s.titre.toUpperCase() }, ...b.s.items.map(i => ({ role: "bul", t: i.t }))], { sz: 11 }, 1);
    all(sp, "normAutofit").concat(all(sp, "spAutoFit")).forEach(e => e.remove());
  });
  if (id === "m005") { byId(54)?.remove(); byId(51)?.remove(); }
  write("ppt/slides/slide1.xml", xml);
  /* photo du client */
  if (M.photo && S.photo) {
    const rels = await parse("ppt/slides/_rels/slide1.xml.rels");
    const blip = byId(M.photo.id) && all(byId(M.photo.id), "blip")[0];
    const rid = blip && blip.getAttribute("r:embed");
    const rel = [...rels.getElementsByTagName("Relationship")].find(r => r.getAttribute("Id") === rid);
    if (rel) {
      zip.file("ppt/media/photo_cv.png", S.photo.split(",")[1], { base64: true });
      rel.setAttribute("Target", "../media/photo_cv.png"); write("ppt/slides/_rels/slide1.xml.rels", rels);
      let ct = await zip.file("[Content_Types].xml").async("string");
      if (!/Extension="png"/.test(ct)) zip.file("[Content_Types].xml", ct.replace("</Types>", '<Default Extension="png" ContentType="image/png"/></Types>'));
    }
  }
  /* la 2e diapositive (variante vierge) n'est pas affichée dans le CV exporté */
  const pres = await parse("ppt/presentation.xml");
  [...pres.getElementsByTagNameNS(PNS, "sldId")].slice(1).forEach(e => e.remove());
  write("ppt/presentation.xml", pres);
  return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}
