/* Rubriques personnalisées + rubriques absentes d'un modèle : page « suite » (aperçu, PDF, Word, PowerPoint) */
"use strict";
const ACCENTS = { blue: "#0088bd", olive: "#435429", m002: "#3f6b3a", m005: "#3a3a3a", m007: "#9a7400", m011: "#1f2a55", m034: "#1b6fb0" };
const MISSING = { blue: ["competences"], olive: ["langues", "interets"], m005: ["interets"], m007: ["interets"] };
const AUTO_TITLES = { competences: "Compétences", langues: "Langues", interets: "Centres d'intérêt" };
const PRESETS = ["Qualités", "Savoir-être", "Permis de conduire", "Informatique", "Certifications", "Stages", "Projets", "Références"];

const userSections = () => [
  ...(MISSING[S.tpl] || []).map(k => ({ titre: AUTO_TITLES[k], contenu: S[k] })),
  ...S.extra
].filter(s => (s.contenu || "").trim()).map(s => ({ titre: (s.titre || "").trim() || "Autre rubrique", items: rows(s.contenu).map(t => ({ t })) }));
/* contenu des pages « suite » : textes reportés puis rubriques non placées en page 1 */
const extraSections = () => (PLAN || makePlan()).suite;

/* Découpage en pages A4 */
function extraLayout() {
  const secs = extraSections(), pages = [];
  let pg, y;
  const newPage = () => { pg = { blocks: [] }; pages.push(pg); y = 96; };
  secs.forEach(s => {
    const items = s.items.map(i => wrap(i.t, 11, i.b, 490));
    if (!pg || y + 45 + (items[0] || []).length * 15 > 805) newPage();
    let b = { titre: s.titre, y, lines: [], items: [] };
    pg.blocks.push(b); y += 30;
    items.forEach((ls, i) => {
      let part = [];
      ls.forEach((l, j) => {
        if (y > 805) {
          if (part.length) b.items.push(Object.assign({}, s.items[i], { t: part.join(" ") }));
          part = []; b.h = y - b.y; newPage();
          b = { titre: s.titre.replace(/ \(suite\)$/, "") + " (suite)", y, lines: [], items: [] }; pg.blocks.push(b); y += 30;
        }
        b.lines.push({ t: l, y, first: !j && !s.items[i].plain, b: s.items[i].b, plain: s.items[i].plain }); part.push(l); y += 15;
      });
      if (part.length) b.items.push(Object.assign({}, s.items[i], { t: part.join(" ") }));
      y += 3;
    });
    b.h = y - b.y; y += 16;
  });
  return pages;
}

function extraPages() {
  const c = ACCENTS[S.tpl] || "#333333", K = "#1f2421";
  return extraLayout().map(pg => {
    const P = [{ r: [0, 0, 14, 842], c }];
    const T = (t, x, y, sz, b, col) => P.push({ t: clean(t), x, y, sz, b, c: col, w: wid(t, sz, b) });
    T((S.nom.trim() || "Curriculum vitae").toUpperCase(), 48, 50, 16, 1, c);
    pg.blocks.forEach(s => {
      T(s.titre.toUpperCase(), 48, s.y + 12, 12, 1, c);
      P.push({ r: [48, s.y + 18, 500, 1.2], c });
      s.lines.forEach(l => {
        if (l.first) P.push({ r: [50, l.y + 6, 3, 3], c: K });
        T(l.t, l.plain ? 48 : 60, l.y + 11, 11, l.b, K);
      });
    });
    return P;
  });
}

/* Export modifiable : ajoute de vraies pages / diapositives au fichier déjà généré */
const xe = t => String(t).replace(/[\x00-\x08\x0b-\x1f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function withExtra(blob, ext) {
  const pages = extraLayout();
  if (!pages.length) return blob;
  const z = await JSZip.loadAsync(await blob.arrayBuffer());
  const read = p => z.file(p).async("string");
  const col = (ACCENTS[S.tpl] || "#333333").slice(1);
  if (ext === "docx") {
    let doc = await read("word/document.xml");
    const left = +((doc.match(/<w:pgMar [^>]*w:(?:left|start)="(\d+)"/) || [])[1] || 0), ind = Math.max(0, 720 - left);
    const par = (t, { sz = 22, b, c = "1F2421", pre = "", brk, line } = {}) =>
      `<w:p><w:pPr>${brk ? "<w:pageBreakBefore/>" : ""}${line ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="${col}"/></w:pBdr>` : ""}<w:spacing w:before="${line ? 240 : 0}" w:after="80"/><w:ind w:left="${ind}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>${b ? "<w:b/>" : ""}<w:color w:val="${c}"/><w:sz w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xe(pre + t)}</w:t></w:r></w:p>`;
    const body = extraSections().map((s, i) => par(s.titre.toUpperCase(), { sz: 24, b: 1, c: col, line: 1, brk: !i }) + s.items.map(i => par(i.t, { pre: i.plain ? "" : "• ", b: i.b })).join("")).join("");
    const at = doc.lastIndexOf("<w:sectPr");
    const end = at > doc.lastIndexOf("</w:p>") ? at : doc.lastIndexOf("</w:body>");
    z.file("word/document.xml", doc.slice(0, end) + body + doc.slice(end));
  } else {
    let pres = await read("ppt/presentation.xml"), prels = await read("ppt/_rels/presentation.xml.rels"), ct = await read("[Content_Types].xml");
    const size = pres.match(/<p:sldSz [^>]*>/)[0];
    const fx = +size.match(/cx="(\d+)"/)[1] / 595, fy = +size.match(/cy="(\d+)"/)[1] / 842, fs = Math.min(fx, fy) / 12700;
    const layout = (await read("ppt/slides/_rels/slide1.xml.rels")).match(/<Relationship [^>]*slideLayout[^>]*\/>/)[0].replace(/Id="[^"]*"/, 'Id="rId1"');
    pages.forEach((pg, n) => {
      let id = 2;
      const box = (x, y, w, h, fill, paras) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="bloc${id++}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${Math.round(x * fx)}" y="${Math.round(y * fy)}"/><a:ext cx="${Math.round(w * fx)}" cy="${Math.round(h * fy)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${fill ? `<a:solidFill><a:srgbClr val="${col}"/></a:solidFill>` : "<a:noFill/>"}</p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0"/><a:lstStyle/>${paras || "<a:p/>"}</p:txBody></p:sp>`;
      const par = (t, sz, b, c, bul) => `<a:p><a:pPr${bul ? ' marL="152400" indent="-152400"' : ""}>${bul ? '<a:buChar char="•"/>' : "<a:buNone/>"}</a:pPr><a:r><a:rPr lang="fr-FR" sz="${Math.round(sz * fs * 100)}" b="${b ? 1 : 0}"><a:solidFill><a:srgbClr val="${c}"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>${xe(t)}</a:t></a:r></a:p>`;
      let sh = box(0, 0, 14, 842, true) + box(48, 34, 500, 24, false, par((S.nom.trim() || "Curriculum vitae").toUpperCase(), 16, 1, col));
      pg.blocks.forEach(s => {
        sh += box(48, s.y, 500, 16, false, par(s.titre.toUpperCase(), 12, 1, col)) + box(48, s.y + 18, 500, 1.2, true) +
          box(48, s.y + 30, 500, Math.max(16, s.h - 30), false, s.items.map(i => par(i.t, 11, i.b, "1F2421", !i.plain)).join(""));
      });
      const name = `slide${90 + n}.xml`, rid = `rIdX${n}`;
      z.file("ppt/slides/" + name, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="${ANS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="${PNS}" showMasterSp="0"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${sh}</p:spTree></p:cSld></p:sld>`);
      z.file(`ppt/slides/_rels/${name}.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${layout}</Relationships>`);
      prels = prels.replace("</Relationships>", `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/${name}"/></Relationships>`);
      pres = pres.replace("</p:sldIdLst>", `<p:sldId id="${5000 + n}" r:id="${rid}"/></p:sldIdLst>`);
      ct = ct.replace("</Types>", `<Override PartName="/ppt/slides/${name}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>`);
    });
    z.file("ppt/presentation.xml", pres); z.file("ppt/_rels/presentation.xml.rels", prels); z.file("[Content_Types].xml", ct);
  }
  return z.generateAsync({ type: "blob", compression: "DEFLATE" });
}

/* Formulaire : ajouter, déplacer, supprimer */
function renderExtraStep(F) {
  const changed = () => { save(); draw(); updateProgress(); };
  const redo = () => { changed(); form(); };
  const wrapBox = el("div", F, null, "xr");
  const btn = (p, label, fn, off) => { const b = el("button", p, label, "link-blue"); b.type = "button"; b.disabled = !!off; b.onclick = fn; return b; };
  renderOrder(wrapBox);
  S.extra.forEach((s, i) => {
    const card = el("div", wrapBox, null, "xr-card");
    const t = el("input", card); t.value = s.titre || ""; t.placeholder = "Titre de la rubrique"; t.setAttribute("aria-label", "Titre de la rubrique"); t.maxLength = 60;
    t.oninput = () => { s.titre = t.value; changed(); };
    const a = el("textarea", card); a.value = s.contenu || ""; a.rows = 4; a.placeholder = "Une information par ligne"; a.setAttribute("aria-label", "Contenu");
    a.oninput = () => { s.contenu = a.value; changed(); };
    const bar = el("div", card, null, "xr-bar");
    const move = d => { [S.extra[i], S.extra[i + d]] = [S.extra[i + d], S.extra[i]]; redo(); };
    btn(bar, "↑ Monter", () => move(-1), !i);
    btn(bar, "↓ Descendre", () => move(1), i === S.extra.length - 1);
    btn(bar, "Supprimer", () => { if (!(s.contenu || "").trim() || confirm("Supprimer cette rubrique ?")) { S.extra.splice(i, 1); redo(); } });
  });
  const add = el("div", wrapBox, null, "xr-bar");
  [...PRESETS.filter(p => !S.extra.some(s => s.titre === p)), "+ Autre rubrique"].forEach(p =>
    btn(add, p, () => { S.extra.push({ titre: p[0] === "+" ? "" : p, contenu: "" }); redo(); }));
}

STEPS.push({ id: "extra", label: "Autres rubriques", desc: "Changez l'ordre des rubriques et ajoutez les vôtres. Une rubrique courte se place sur la première page s'il reste de la place, sinon sur la page suivante." });
document.head.insertAdjacentHTML("beforeend", "<style>.xr{display:grid;gap:12px;min-width:0}.xr-card{display:grid;gap:8px;padding:12px;border:1px solid #8886;border-radius:10px}.xr input,.xr textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;border:1px solid #8888;border-radius:8px}.xr-bar{display:flex;flex-wrap:wrap;gap:8px}.xr-bar button{min-height:40px;padding:6px 12px;border:1px solid #8886;border-radius:8px}.xr-bar button:disabled{opacity:.35}.xr-line{display:flex;align-items:center;gap:8px}.xr-line span{flex:1}.xr-line button{min-width:44px;min-height:40px;border:1px solid #8886;border-radius:8px}.xr-line button:disabled{opacity:.35}</style>");
form(); draw();
