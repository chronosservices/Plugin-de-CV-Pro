/* Accueil → choix du modèle → choix de la méthode de remplissage */
"use strict";
(() => {
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = { hand: svg('<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13 7l4 4"/>'), file: svg('<path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/>'), text: svg('<path d="M8 4H5v17h14V4h-3"/><path d="M8 2h8v4H8zM8 11h8M8 15h5"/>'), go: svg('<path d="M5 12h14M13 6l6 6-6 6"/>') };
  const opt = (m, t, p) => `<button type="button" class="ac-opt" data-m="${m}"><i>${I[m]}</i><span><b>${t}</b><small>${p}</small></span></button>`;
  const ico = d => `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#122b0d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6h25l11 11v41H14z"/><path d="M39 6v11h11"/>${d}</svg>`;
  const step = (n, d, p) => `<li><div class="ac-ic">${ico(d)}<em>${n}</em></div><p>${p}</p></li>`;
  document.head.insertAdjacentHTML("beforeend", `<style>
#ac,#acm{position:fixed;inset:0;z-index:9999;color:#122b0d;line-height:1.5}
#ac{display:flex;flex-direction:column;background:#fff;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#acm{background:#081f03cc;display:grid;place-items:center;padding:16px}#ac[hidden],#acm[hidden],#ac [hidden]{display:none!important}
*:where(#ac *,#acm *){box-sizing:border-box;margin:0;padding:0}
#ac button,#acm button{font:inherit;cursor:pointer;color:inherit}
#ac button:focus-visible,#acm button:focus-visible{outline:3px solid #e85a0c;outline-offset:3px}
.ac-bar{flex:none;width:100%;max-width:1240px;margin:0 auto!important;padding:clamp(14px,2.5vh,26px) clamp(20px,5vw,48px) 0!important}
.ac-bar img{display:block;height:clamp(30px,5vh,42px)}
.ac-stage{flex:1;min-height:0;position:relative}
.ac-s{position:absolute;inset:0;overflow:auto;display:flex;padding:clamp(16px,3vh,32px) clamp(20px,5vw,48px);animation:acin .35s ease}
@keyframes acin{from{opacity:0;transform:translateY(10px)}}
.ac-in{margin:auto!important;width:100%;max-width:1144px;text-align:center}
.ac-one{display:grid;grid-template-columns:1.15fr 1fr;gap:48px;align-items:center;text-align:left}
#ac h1{font-size:clamp(1.9rem,min(4vw,7.4vh),3.5rem);line-height:1.12;letter-spacing:-.02em}
#ac h2{font-size:clamp(1.5rem,min(3vw,6vh),2.5rem);line-height:1.2}
#ac h1 span,#ac h2 span{color:#e85a0c}
.ac-lead{margin-top:2vh!important;color:#55624f;font-size:clamp(.95rem,1.25vw,1.12rem);max-width:33em}
.ac-acts{display:flex;flex-wrap:wrap;gap:14px;margin-top:3.5vh!important}
#ac .ac-btn{min-height:52px;padding:0 30px;border-radius:40px;border:2px solid #122b0d;background:#fff;font-weight:700;white-space:nowrap}
#ac .ac-btn.p{background:#e85a0c;border-color:#e85a0c;color:#fff;box-shadow:0 8px 20px #e85a0c40}
#ac .ac-btn:hover{filter:brightness(.95)}
.ac-checks{display:flex;flex-wrap:wrap;gap:8px 24px;list-style:none;margin-top:3vh!important;color:#55624f;font-size:.93rem}
.ac-checks li::before{content:"✓";display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#0c3a05;color:#fff;font-size:.7rem;margin-right:8px}
#ac .ac-link{border:0;background:none;font-weight:700;min-height:44px;padding:0 8px;text-decoration:underline;text-underline-offset:4px}
.ac-more{margin-top:1.5vh!important;margin-left:-8px!important}
.ac-art{--w:min(330px,45vh,30vw);position:relative;justify-self:center;width:var(--w);font-size:calc(var(--w)/25)}
.ac-art::before{content:"";position:absolute;inset:-7% -20%;border-radius:50%;background:#f1f5ea}
.ac-art::after{content:"";position:absolute;right:-18%;bottom:4%;width:30%;height:34%;background:radial-gradient(#ff9a4d 22%,transparent 26%) 0 0/1.6em 1.6em}
.ac-cv{position:relative;z-index:1;background:#fff;border:.35em solid #ffc69b;border-radius:.6em;overflow:hidden;box-shadow:0 1.2em 2.5em #0c3a0526}
.ac-cv svg,.ac-mini svg{display:block;width:100%;height:auto}
.ac-w{position:absolute;z-index:2;background:#fff;border-radius:.9em;box-shadow:0 .6em 1.8em #0c3a0533;font-size:max(.9em,10px)}
.ac-pal{right:-12%;top:30%;display:grid;gap:.7em;padding:.7em!important}.ac-pal i{width:1.8em;height:1.8em;border-radius:50%}
.ac-dl{left:-16%;bottom:10%;display:flex;gap:.5em;padding:.6em!important}.ac-dl b{padding:.6em .8em!important;border-radius:.6em;background:#0c3a05;color:#fff}.ac-dl b+b{background:#55624f}
.ac-ai{left:-14%;top:16%;padding:.8em 1em!important;font-weight:700}.ac-ai::before{content:"✦ ";color:#e85a0c}
#ac .ac-steps{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);margin:5vh 0!important}
.ac-steps li{position:relative;display:flex;flex-direction:column;align-items:center;gap:2.5vh;padding:0 16px!important}
.ac-steps li+li::before{content:"";position:absolute;top:calc(min(190px,24vh,22vw)/2);left:-22%;width:44%;border-top:5px dotted #9aab90}
.ac-ic{position:relative;width:min(190px,24vh,22vw);aspect-ratio:1;border-radius:18px;background:#f1f5ea;display:grid;place-items:center}
.ac-ic svg{width:58%;height:58%}
.ac-ic em{position:absolute;left:-16px;top:calc(50% - 19px);width:38px;height:38px;border-radius:50%;background:#0c3a05;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}
.ac-steps p{font-size:clamp(.95rem,1.3vw,1.15rem);max-width:16em}
.ac-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px 24px}
#ac video{display:block;margin:3vh auto!important;width:min(100%,900px,90vh);aspect-ratio:16/10;border-radius:14px;border:1px solid #dfe3d3;box-shadow:0 16px 40px #0c3a0526}
.ac-dots{flex:none;display:flex;justify-content:center;gap:4px;padding:0 0 clamp(8px,2vh,20px)!important}
#ac .ac-dots button{width:32px;height:28px;border:0;background:none;display:grid;place-items:center}
.ac-dots button::after{content:"";width:9px;height:9px;border-radius:9px;background:#cfd5c3}.ac-dots button[aria-current=true]::after{width:26px;background:#e85a0c}
.ac-box{background:#fff;border-radius:24px;padding:clamp(20px,4vw,32px)!important;width:100%;max-width:560px;max-height:100%;overflow:auto;display:grid;gap:12px}
#acm h2{font-size:1.35rem;margin-bottom:6px}
#acm .ac-opt{display:flex;gap:16px;align-items:center;text-align:left;background:#fff;border:2px solid #dfe3d3;border-radius:16px;padding:14px}
#acm .ac-opt:hover{border-color:#e85a0c}
.ac-opt i{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:14px;background:#f1f5ea}.ac-opt svg{width:26px;height:26px}
.ac-opt b,.ac-opt small{display:block}.ac-opt small{color:#55624f;font-size:.9rem}
#acm [data-m=back]{border:0;background:none;text-decoration:underline;font-weight:600;min-height:44px}
@media(max-width:820px){
.ac-one{display:flex;flex-direction:column;gap:4vh;text-align:center}
.ac-art{order:-1;--w:min(230px,27vh,52vw)}.ac-lead{margin-inline:auto!important}
.ac-acts{flex-direction:column;align-items:stretch;max-width:340px;margin-inline:auto!important;gap:10px}
.ac-checks{display:none}.ac-more{margin-left:0!important}
#ac .ac-steps{grid-template-columns:1fr;gap:3vh;max-width:420px;margin:3vh auto!important;text-align:left}
.ac-steps li{flex-direction:row;gap:18px;padding:0 0 0 16px!important}
.ac-steps li+li::before{top:-3vh;left:58px;width:0;height:3vh;border:0;border-left:4px dotted #9aab90}
.ac-ic{flex:none;width:84px}}
@media(max-height:520px) and (orientation:landscape){
.ac-one{display:grid;grid-template-columns:1.6fr 1fr;text-align:left}.ac-art{order:0;--w:min(190px,56vh)}
.ac-acts{flex-direction:row;max-width:none;margin-inline:0!important}.ac-checks,.ac-lead{display:none}
#ac .ac-steps{grid-template-columns:repeat(3,1fr);max-width:none;text-align:center}.ac-steps li{flex-direction:column}.ac-steps li+li::before{display:none}
#ac video{width:min(100%,80vh)}}
@media(max-width:820px) and (max-height:720px) and (orientation:portrait){.ac-one{gap:2vh}.ac-art{--w:min(150px,24vh)}.ac-lead{display:none}#ac h1{font-size:1.6rem}#ac .ac-btn{min-height:46px}.ac-acts{margin-top:1vh!important}.ac-ai,.ac-pal{display:none!important}}
@media(max-height:520px) and (orientation:landscape){.ac-bar{padding-top:6px!important}.ac-bar img{height:26px}.ac-s{padding-top:6px;padding-bottom:2px}.ac-dots{padding-bottom:0!important}#ac video{width:min(100%,68vh);margin:1vh auto!important}#ac .ac-steps{margin:2vh 0!important}.ac-more{margin-top:0!important}#ac .ac-btn{min-height:42px}}
@media(prefers-reduced-motion:reduce){.ac-s{animation:none}}
.ac-pal button,.ac-sw button{width:28px;height:28px;border-radius:50%;border:3px solid #fff!important;cursor:pointer;transition:transform .2s}
#ac .ac-pal button[aria-pressed=true],#ac .ac-sw button[aria-pressed=true]{box-shadow:0 0 0 2px #122b0d;transform:scale(1.15)}
.ac-cv svg{animation:acfade .5s}@keyframes acfade{from{opacity:.2}}
@keyframes acfloat{50%{translate:0 -8px}}
.ac-cv,.ac-w,.ac-f{animation:acfloat 5s ease-in-out infinite}.ac-ai,.f2{animation-delay:-1.6s}.ac-dl,.f3{animation-delay:-3.2s}
#ac .ac-3{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,3vw,40px);margin:4vh 0!important}
.ac-3 h3{font-size:clamp(1rem,1.5vw,1.3rem);margin:2vh 0 6px!important}.ac-3 p{color:#55624f;font-size:.95rem}
.ac-pic{--w:min(150px,20vh,14vw);position:relative;height:calc(var(--w)*1.55);display:flex;align-items:center;justify-content:center}
.ac-pic svg{display:block;width:100%;height:auto}
.ac-fan,.ac-one-cv{display:block;width:var(--w);position:relative}.ac-fan{height:calc(var(--w)*1.41)}
.ac-fan i,.ac-one-cv{background:#fff;box-shadow:0 8px 22px #0c3a0530;border-radius:4px;overflow:hidden}
.ac-fan i{position:absolute;inset:0;transition:transform .35s}
.ac-fan i:nth-child(1){transform:translateX(-42%) rotate(-7deg) scale(.88)}.ac-fan i:nth-child(3){transform:translateX(42%) rotate(7deg) scale(.88)}.ac-fan i:nth-child(2){z-index:1}
li:hover .ac-fan i:nth-child(1){transform:translateX(-58%) rotate(-12deg) scale(.9)}li:hover .ac-fan i:nth-child(3){transform:translateX(58%) rotate(12deg) scale(.9)}
.ac-tilt{rotate:8deg;transition:rotate .3s}li:hover .ac-tilt{rotate:0deg}
.ac-sw{position:absolute;left:calc(50% + var(--w)/2 - 10px);display:grid;gap:8px;padding:8px!important;background:#fff;border-radius:30px;box-shadow:0 6px 18px #0c3a0533}
.ac-f{position:absolute;color:#fff;background:#0c3a05;border-radius:8px;padding:5px 12px!important;font-size:.85rem}
.f1{background:#c63d12;right:calc(50% - var(--w)*.85);bottom:24%}.f2{left:calc(50% - var(--w)*.95);top:45%}.f3{background:#1b5f9e;right:calc(50% - var(--w)*.8);top:18%}
@media(max-width:820px){#ac .ac-3{grid-template-columns:1fr;max-width:460px;margin:1vh auto!important;gap:10px;text-align:left}
.ac-3 li{display:grid;grid-template-columns:130px 1fr;column-gap:14px;align-content:center;align-items:center}
.ac-pic{--w:72px;grid-row:span 2}.ac-3 h3{margin:0 0 4px!important;align-self:end}.ac-3 p{align-self:start}.ac-f{font-size:.65rem;padding:3px 7px!important}}
@media(max-height:520px) and (orientation:landscape){#ac .ac-3{grid-template-columns:repeat(3,minmax(0,1fr));max-width:none;margin:1vh 0!important;text-align:center}.ac-3 li{display:block}.ac-pic{--w:min(70px,20vh)}.ac-3 p{display:none}}
@media(prefers-reduced-motion:reduce){#ac *{animation:none!important;transition:none!important}}
</style>`);
  document.body.insertAdjacentHTML("beforeend", `
<div id="ac">
<header class="ac-bar"><img src="assets/logo-chronos-color.png" alt="Chronos, accueil" data-go="0" style="cursor:pointer"></header>
<div class="ac-stage">
<section class="ac-s"><div class="ac-in ac-one"><div><h1>Créez un <span>CV professionnel</span> en quelques minutes</h1>
<p class="ac-lead">Choisissez un modèle, ajoutez vos informations à la main ou avec l'IA, puis téléchargez votre CV.</p>
<div class="ac-acts"><button type="button" class="ac-btn p" data-a="new">Créer mon CV</button><button type="button" class="ac-btn" data-a="old">Importer un ancien CV</button></div>
<ul class="ac-checks"><li>Aperçu en direct</li><li>Aide de l'IA</li><li>PDF, Word et PowerPoint</li></ul>
<div class="ac-more"><button type="button" class="ac-link" data-go="1">Comment ça marche ?</button><button type="button" class="ac-link" data-a="resume" hidden>Reprendre mon CV</button></div></div>
<div class="ac-art"><div class="ac-cv"></div><span class="ac-w ac-ai">Aide IA</span><div class="ac-w ac-pal"><button type="button" data-k="0" style="background:#e85a0c" aria-label="Aperçu 1"></button><button type="button" data-k="1" style="background:#46702f" aria-label="Aperçu 2"></button><button type="button" data-k="2" style="background:#1b6fb0" aria-label="Aperçu 3"></button></div><div class="ac-w ac-dl"><b>PDF</b><b>PowerPoint</b></div></div></div></section>
<section class="ac-s" hidden><div class="ac-in"><h2>Créez votre CV <span>en trois étapes</span></h2><ol class="ac-3">
<li><div class="ac-pic" aria-hidden="true"><span class="ac-fan"><i></i><i></i><i></i></span></div><h3>Choisissez un modèle</h3><p>Prenez celui qui correspond à votre profil.</p></li>
<li><div class="ac-pic"><span class="ac-one-cv"></span><span class="ac-sw"><button type="button" data-k="0" style="background:#e85a0c" aria-label="Aperçu 1"></button><button type="button" data-k="1" style="background:#46702f" aria-label="Aperçu 2"></button><button type="button" data-k="2" style="background:#1b6fb0" aria-label="Aperçu 3"></button></span></div><h3>Personnalisez votre CV</h3><p>Remplissez, joignez un ancien CV ou collez vos informations.</p></li>
<li><div class="ac-pic" aria-hidden="true"><span class="ac-one-cv ac-tilt"></span><b class="ac-f f1">PDF</b><b class="ac-f f2">PowerPoint</b><b class="ac-f f3">Word</b></div><h3>Téléchargez-le</h3><p>Récupérez votre CV et commencez à postuler.</p></li>
</ol><div class="ac-row"><button type="button" class="ac-btn" data-go="2">Voir la démonstration</button><button type="button" class="ac-btn p" data-a="new">Suivant</button></div></div></section>
<section class="ac-s" hidden><div class="ac-in"><h2>Voyez <span>comment ça marche</span></h2><video src="assets/demo.mp4" poster="assets/demo.jpg" muted loop playsinline controls preload="metadata" aria-label="Démonstration muette de l'application"></video>
<div class="ac-row"><button type="button" class="ac-btn p" data-a="new">Commencer maintenant</button><button type="button" class="ac-link" data-go="1">Retour</button></div></div></section>
</div>
<nav class="ac-dots"><button type="button" data-go="0" aria-label="Présentation"></button><button type="button" data-go="1" aria-label="Trois étapes"></button><button type="button" data-go="2" aria-label="Démonstration"></button></nav>
</div>
<div id="acm" hidden role="dialog" aria-modal="true" aria-label="Méthode de remplissage"><div class="ac-box"><h2>Comment remplir votre CV ?</h2>
${opt("hand", "Remplir le formulaire", "Vous saisissez chaque rubrique, étape par étape.")}
${opt("file", "Joindre un ancien CV", "PDF, Word, PowerPoint ou photo : l'IA préremplit les champs.")}
${opt("text", "Coller mes informations", "Collez tout votre texte : l'IA le répartit dans les rubriques.")}
<button type="button" data-m="back">Changer de modèle</button></div></div>`);

  const ac = $("ac"), acm = $("acm"), video = ac.querySelector("video");
  const slides = [...ac.querySelectorAll(".ac-s")];
  let at = 0;
  const show = n => {
    at = Math.max(0, Math.min(2, n));
    slides.forEach((s, i) => s.hidden = i !== at);
    ac.querySelectorAll(".ac-dots button").forEach((t, i) => t.setAttribute("aria-current", i === at));
    if (at === 2 && !matchMedia("(prefers-reduced-motion: reduce)").matches) video.play().catch(() => {}); else video.pause();
  };
  let x0 = null;
  ac.addEventListener("touchstart", e => x0 = e.target.closest("video") ? null : [e.touches[0].clientX, e.touches[0].clientY], { passive: true });
  ac.addEventListener("touchend", e => { if (!x0) return; const dx = e.changedTouches[0].clientX - x0[0], dy = e.changedTouches[0].clientY - x0[1]; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) show(at + (dx < 0 ? 1 : -1)); }, { passive: true });
  document.addEventListener("keydown", e => { if (!ac.hidden && (e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target !== video) show(at + (e.key === "ArrowRight" ? 1 : -1)); });
  let guided = false, fromOld = false;
  const go = goTo;
  goTo = (st, sp) => {
    go(st, sp);
    if (guided && st === 2 && sp === 1) {
      guided = false;
      if (fromOld) method("file"); else acm.hidden = false;
    }
  };
  const method = m => {
    acm.hidden = true;
    if (m === "back") { guided = true; return go(1); }
    if (m === "hand") return go(2, 1);
    go(2, 0);
    const t = document.querySelector(m === "file" ? '#fields input[type="file"]' : "#fields textarea");
    if (t) { t.scrollIntoView({ block: "center" }); t.focus(); }
  };
  const MODELS = ["m034", "m005", "m011"];
  let cur = 0, auto = true;
  // identifiants SVG rendus uniques pour afficher plusieurs copies
  let uid = 0;
  const cv = id => { const k = "ac" + (++uid) + "-"; return renderTemplatePreviewSvg(id).replace(/\bid="/g, 'id="' + k).replace(/url\(#/g, "url(#" + k).replace(/href="#/g, 'href="#' + k); };
  const pick = n => {
    cur = n;
    ac.querySelectorAll(".ac-cv, .ac-one-cv:not(.ac-tilt)").forEach(el => el.innerHTML = cv(MODELS[n]));
    ac.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === n));
  };
  const paint = () => {
    ac.querySelectorAll(".ac-fan i").forEach((el, i) => el.innerHTML = cv(["m002", "m034", "olive"][i]));
    ac.querySelector(".ac-tilt").innerHTML = cv("m007");
    // chaque pastille prend la couleur dominante de son modèle
    MODELS.forEach((id, n) => {
      const c = {};
      (renderTemplatePreviewSvg(id).match(/fill="#[0-9a-f]{6}"/gi) || []).forEach(m => {
        const h = m.slice(6, 13), v = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
        if (Math.max(...v) - Math.min(...v) > 50) c[h] = (c[h] || 0) + 1;
      });
      const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
      if (top) ac.querySelectorAll(`[data-k="${n}"]`).forEach(b => b.style.background = top);
    });
    pick(cur);
  };
  setInterval(() => { if (auto && !ac.hidden && at < 2 && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) pick((cur + 1) % MODELS.length); }, 3500);
  const home = () => {
    ac.hidden = false; acm.hidden = true; guided = false;
    ac.querySelector('[data-a="resume"]').hidden = !hasData();
    paint();
    show(0);
  };
  ac.onclick = e => {
    const k = e.target.closest("[data-k]");
    if (k) { auto = false; return pick(+k.dataset.k); }
    const g = e.target.closest("[data-go]");
    if (g) return show(+g.dataset.go);
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a) return;
    ac.hidden = true; video.pause();
    if (a === "resume") return go(2, 1);
    guided = true; fromOld = a === "old"; go(1);
  };
  acm.onclick = e => { const m = e.target.closest("[data-m]")?.dataset.m; if (m) method(m); };
  document.querySelectorAll('img[src*="logo-chronos"]').forEach(i => { if (!ac.contains(i)) { i.style.cursor = "pointer"; i.title = "Accueil"; i.addEventListener("click", home); } });
  window.addEventListener("load", home);
  if (document.readyState === "complete") home();
})();
