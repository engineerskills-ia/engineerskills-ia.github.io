/* =====================================================================
   ENGINEERSKILLS IA — APPLICATION
   Tout fonctionne dans le navigateur : pas de serveur, pas de compte.
   Le contenu vient de data.js.
   ===================================================================== */

/* Pour recevoir les demandes d'information par email, créez un formulaire
   gratuit sur https://formspree.io puis collez son adresse ici, par exemple :
   const ADRESSE_FORMULAIRE = "https://formspree.io/f/abcdwxyz";
   Tant que c'est vide, les demandes restent enregistrées sur l'appareil. */
const ADRESSE_FORMULAIRE = "";

/* ---------- Outils ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const minus = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const moyenne = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

const secteur = (id) => SECTEURS.find((s) => s.id === id);
const metier = (id) => METIERS.find((m) => m.id === id);
const formation = (id) => FORMATIONS.find((f) => f.id === id);
const axe = (id) => AXES.find((a) => a.id === id);
/* Chaque métier reprend les tâches et le score de son groupe CITP-08 (OIT 2025) */
METIERS.forEach((m) => { m.oit = OIT[m.isco]; m.t = m.oit.t.map((x) => [x[0], x[1], x[2]]); });
const expo = (m) => m.oit.m;
const SOURCE_OIT = "OIT, indice mondial d'exposition des métiers à l'IA générative (Gmyrek et al., 2025, Working Paper 140), licence CC BY 4.0";
const GRADIENTS = {
  G4:  { label: "Exposition la plus forte", cls: "auto", desc: "Exposition élevée et homogène : la plupart des tâches ont un fort potentiel d'automatisation par l'IA générative." },
  G3:  { label: "Exposition significative", cls: "auto", desc: "Exposition au-dessus de la moyenne : même si certaines tâches restent peu exposées, le potentiel d'automatisation progresse." },
  G2:  { label: "Exposition modérée", cls: "aug", desc: "Exposition moyenne avec des tâches contrastées : certaines sont exposées, d'autres non. L'impact est inégal." },
  G1:  { label: "Exposition faible, tâches contrastées", cls: "aug", desc: "Exposition globale faible, mais quelques tâches ont un potentiel d'automatisation élevé." },
  MIN: { label: "Exposition minimale", cls: "hum", desc: "Exposition limitée : quelques tâches présentent un potentiel modéré, mais le métier reste peu exposé." },
  NON: { label: "Non exposé", cls: "hum", desc: "La plupart des tâches restent peu affectées par l'IA générative." }
};
const gradient = (g) => GRADIENTS[g] || GRADIENTS.NON;
const formationsDuSecteur = (sid) => FORMATIONS.filter((f) => f.s.includes("all") || f.s.includes(sid));
const metiersUtilisant = (fid) => METIERS.filter((m) => m.f.includes(fid));

/* Bandes de score des tâches, selon l'OIT : très faible < 25, faible 25-49, moyenne 50-74, élevée ≥ 75 */
function niveau(score) {
  if (score >= 75) return { cls: "auto", barre: "niv-auto", label: "Élevée" };
  if (score >= 50) return { cls: "auto", barre: "niv-auto", label: "Moyenne" };
  if (score >= 25) return { cls: "aug", barre: "niv-aug", label: "Faible" };
  return { cls: "hum", barre: "niv-hum", label: "Très faible" };
}
function niveauMetier(score) {
  if (score >= 50) return { cls: "auto", barre: "niv-auto", label: "Exposition forte" };
  if (score >= 40) return { cls: "aug", barre: "niv-aug", label: "Exposition modérée" };
  return { cls: "hum", barre: "niv-hum", label: "Exposition faible" };
}
/* Chargement à la demande de l'observatoire mondial (427 groupes CITP-08) */
let MONDE = null, chargementMonde = null;
function chargerMonde() {
  if (MONDE) return Promise.resolve(MONDE);
  if (!chargementMonde) chargementMonde = fetch("oit.json?v=1").then((r) => r.json()).then((d) => {
    MONDE = d.map((o) => ({ c: o[0], fr: o[1], en: o[2], m: o[3], sd: o[4], g: o[5], t: o[6] }));
    return MONDE;
  });
  return chargementMonde;
}
const jauge = (v, cls) => `<div class="jauge" role="img" aria-label="${v} sur 100"><i class="${cls}" style="width:${v}%"></i></div>`;

/* Mémoire locale (peut être indisponible : on ne bloque jamais l'appli) */
const memoire = {
  lire(cle, defaut) { try { const v = localStorage.getItem("esk-" + cle); return v ? JSON.parse(v) : defaut; } catch { return defaut; } },
  ecrire(cle, val) { try { localStorage.setItem("esk-" + cle, JSON.stringify(val)); } catch { /* ignoré */ } }
};

/* ---------- Icônes ---------- */
const ICONES = {
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  wrench: '<path d="M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 1-2-2 1-3z"/>',
  crane: '<path d="M3 21h8M7 21V3l12 4H7M17 7v5M15 12h4v3h-4z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9M12 6v2M12 16v2"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12L22 7H6"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l4 4v2h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3M20 4v14h-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  building: '<path d="M4 21V3h10v18M14 9h6v12M8 7h2M8 11h2M8 15h2M2 21h20"/>',
  school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  chart: '<path d="M3 3v18h18M7 15l4-4 3 3 6-6"/>'
};
const ico = (nom) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom] || ICONES.gear}</svg>`;

/* ---------- Fenêtre modale et notifications ---------- */
let dernierFocus = null;
function ouvrirModale(html) {
  dernierFocus = document.activeElement;
  $("#modale-contenu").innerHTML = html;
  $("#modale").hidden = false;
  document.body.style.overflow = "hidden";
  $("#modale .fermer").focus();
}
function fermerModale() {
  $("#modale").hidden = true;
  document.body.style.overflow = "";
  if (dernierFocus) dernierFocus.focus();
}
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ---------- Petits gabarits réutilisés ---------- */
function carteMetier(m) {
  const e = expo(m), n = { barre: gradient(m.oit.g).cls === "auto" ? "niv-auto" : gradient(m.oit.g).cls === "aug" ? "niv-aug" : "niv-hum" };
  const nb = { auto: 0, aug: 0, hum: 0 };
  m.t.forEach((t) => nb[niveau(t[1]).cls]++);
  return `<a class="carte cliquable" href="#/metier/${m.id}" style="text-decoration:none">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <h3>${esc(m.n)}</h3><strong style="font-size:1.4rem;color:var(--encre)">${e}</strong>
    </div>
    <p class="small muted" style="margin:0 0 10px">${esc(secteur(m.s).nom)}</p>
    ${jauge(e, n.barre)}
    <p class="small" style="margin:10px 0 0"><span class="tag ${gradient(m.oit.g).cls}">${gradient(m.oit.g).label}</span>
      <span class="muted">· ${nb.auto} tâche(s) exposée(s) sur ${m.t.length}</span></p>
  </a>`;
}
function carteFormation(f, extra = "") {
  const sect = f.s.includes("all") ? "Tous secteurs" : f.s.map((s) => secteur(s).nom).join(" · ");
  return `<button class="carte cliquable" data-act="formation" data-arg="${f.id}">
    <h3>${esc(f.n)}</h3>
    <p class="small muted" style="margin:0 0 12px">${esc(f.o)}</p>
    <p class="small" style="margin:0"><span class="tag">${f.d} h</span> <span class="tag">${esc(f.l)}</span> ${extra}</p>
    <p class="small muted" style="margin:8px 0 0">${esc(sect)}</p>
  </button>`;
}
function optionsSecteurs(sel, tous = true) {
  return (tous ? `<option value="">Tous les secteurs</option>` : "") +
    SECTEURS.map((s) => `<option value="${s.id}" ${s.id === sel ? "selected" : ""}>${esc(s.nom)}</option>`).join("");
}

/* =====================================================================
   PAGES
   ===================================================================== */

/* ---------- Accueil ---------- */
function pageAccueil() {
  const tries = [...METIERS].sort((a, b) => expo(b) - expo(a));
  const profil = (href, icone, titre, texte, bouton, principal) => `<a class="carte cliquable" href="${href}" style="text-decoration:none">
      <div class="icone">${ico(icone)}</div><h3>${titre}</h3><p class="muted small">${texte}</p>
      <span class="btn ${principal ? "btn-rouge" : "btn-clair"} btn-petit">${bouton}</span></a>`;
  return `<section class="page"><div class="wrap">
    <div class="hero">
      <p class="tag" style="margin-bottom:18px">Référentiel des métiers et des compétences face à l'IA</p>
      <h1>Tous les métiers de France,<br><span>face à l'intelligence artificielle</span></h1>
      <p class="lead">Explorez les 1 923 fiches métiers du répertoire officiel, leur niveau d'accès, leurs secteurs et leur exposition à l'IA générative. Pour s'orienter, se reconvertir, recruter ou adapter une formation.</p>
      <form class="recherche" data-form="recherche" role="search">
        ${ico("search")}<label for="q" class="sr-only">Rechercher</label>
        <input id="q" type="search" placeholder="Un métier, une compétence, un code ROME… ex. soudeur, comptable, BIM" autocomplete="off">
      </form>
      <div class="suggestions">${["Maintenance", "Infirmier", "Comptable", "BIM", "Logistique", "Data"].map((s) => `<button data-act="chercher" data-arg="${s}">${s}</button>`).join("")}</div>
    </div>

    <h2 style="font-size:1.3rem;margin-bottom:14px">Vous êtes…</h2>
    <div class="grille g4" style="margin-bottom:40px">
      ${profil("#/orientation", "school", "Élève ou étudiant", "Trouvez des métiers selon vos centres d'intérêt et votre niveau d'études, en tenant compte de l'IA.", "S'orienter", true)}
      ${profil("#/reconversion", "user", "En reconversion", "Partez de votre métier actuel et découvrez des passerelles réalistes, moins exposées à l'IA.", "Se reconvertir", true)}
      ${profil("#/secteurs", "building", "Entreprise ou branche", "Positionnez votre secteur, mesurez l'exposition de vos métiers et chiffrez vos besoins de formation.", "Voir les secteurs")}
      ${profil("#/ecole", "book", "École ou conseiller", "Orientez vos publics et repérez les compétences à faire évoluer dans vos programmes.", "Espace écoles")}
    </div>

    <div class="grille g4 chiffres" style="margin-bottom:40px">
      <a class="carte cliquable" href="#/metiers" style="text-decoration:none"><strong>1 923</strong><span class="small muted">fiches métiers françaises (ROME 4.0)</span></a>
      <a class="carte cliquable" href="#/secteurs" style="text-decoration:none"><strong>35</strong><span class="small muted">secteurs d'activité</span></a>
      <a class="carte cliquable" href="#/monde" style="text-decoration:none"><strong>427</strong><span class="small muted">groupes de métiers dans le monde (OIT)</span></a>
      <a class="carte cliquable" href="#/observatoire" style="text-decoration:none"><strong>${METIERS.length}</strong><span class="small muted">analyses détaillées tâche par tâche</span></a>
    </div>

    <div class="grille g2" style="margin-bottom:12px">
      <div class="carte"><h3>Analyses détaillées : les plus exposés</h3>
        ${tries.slice(0, 5).map((m) => ligneClassement(m)).join("")}</div>
      <div class="carte"><h3>Analyses détaillées : les moins exposés</h3>
        ${tries.slice(-5).reverse().map((m) => ligneClassement(m)).join("")}</div>
    </div>
    <p class="small muted">Scores de 0 à 100 issus de l'indice mondial de l'OIT (2025). <a href="#/methodologie">Méthodologie et sources</a></p>
  </div></section>`;
}
function ligneClassement(m) {
  const e = expo(m);
  return `<a href="#/metier/${m.id}" style="display:block;text-decoration:none;color:inherit;padding:8px 0;border-bottom:1px solid var(--trait)">
    <div style="display:flex;justify-content:space-between"><span>${esc(m.n)} <span class="muted small">· ${esc(secteur(m.s).nom)}</span></span><strong>${e}</strong></div>
    ${jauge(e, niveauMetier(e).barre)}</a>`;
}

/* ---------- Observatoire ---------- */
function pageObservatoire(sid = "") {
  const tri = memoire.lire("tri", "expo");
  let liste = METIERS.filter((m) => !sid || m.s === sid);
  liste.sort(tri === "nom" ? (a, b) => a.n.localeCompare(b.n) : tri === "asc" ? (a, b) => expo(a) - expo(b) : (a, b) => expo(b) - expo(a));
  const moy = Math.round(moyenne(liste.map(expo)));
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Observatoire des métiers</h2>
      <p class="muted">Pour chaque métier, les tâches sont classées selon ce que l'IA peut automatiser, ce qu'elle peut assister, et ce qui reste humain.</p></div>
    <div class="choix" style="margin-bottom:14px">
      <button class="${!sid ? "on" : ""}" data-act="aller" data-arg="#/observatoire">Tous</button>
      ${SECTEURS.map((s) => `<button class="${s.id === sid ? "on" : ""}" data-act="aller" data-arg="#/observatoire/${s.id}">${esc(s.nom)}</button>`).join("")}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin:22px 0">
      <p style="margin:0"><strong>${liste.length} métiers</strong> <span class="muted">· exposition moyenne ${moy}/100</span></p>
      <label style="display:flex;gap:8px;align-items:center;margin:0">Trier
        <select data-change="tri" style="width:auto">
          <option value="expo" ${tri === "expo" ? "selected" : ""}>Plus exposés d'abord</option>
          <option value="asc" ${tri === "asc" ? "selected" : ""}>Moins exposés d'abord</option>
          <option value="nom" ${tri === "nom" ? "selected" : ""}>Ordre alphabétique</option>
        </select></label>
    </div>
    <div class="grille g3">${liste.map(carteMetier).join("")}</div>
  </div></section>`;
}

/* ---------- Fiche métier ---------- */
const barreDe = (cls) => ({ auto: "niv-auto", aug: "niv-aug", hum: "niv-hum" }[cls]);
function blocTaches(taches, avecOriginal = true) {
  return [...taches].sort((a, b) => b[1] - a[1]).map((t) => {
    const nv = niveau(t[1]);
    const fr = t[0] || t[2];
    return `<div style="padding:10px 0;border-bottom:1px solid var(--trait)">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><span>${esc(fr)}</span><span class="tag ${nv.cls}" style="white-space:nowrap;flex:none">${nv.label} · ${t[1]}</span></div>
      ${avecOriginal && t[0] ? `<p class="small muted" style="margin:4px 0 0;font-style:italic">${esc(t[2])}</p>` : ""}
      ${!t[0] ? `<p class="small muted" style="margin:4px 0 0">Texte original de l'OIT (anglais)</p>` : ""}
      <div style="margin-top:6px">${jauge(t[1], nv.barre)}</div></div>`;
  }).join("");
}
function blocSourceOIT(code) {
  return `<div class="carte-fond small" style="margin-top:24px">
    <strong>Sources.</strong> Scores : ${SOURCE_OIT} — tâches et scores du groupe CITP-08 ${code}.
    Intitulés français des groupes : classification ESCO (Commission européenne).
    Traduction des tâches : adaptation réalisée par ENGINEERSKILLS IA, non revue ni approuvée par l'OIT.
    <a href="#/methodologie">Méthodologie</a></div>`;
}
function blocRome(m) {
  const r = ROME[m.rome];
  if (!r) return "";
  const lien = (txt) => { const c = txt.slice(0, 5), x = METIERS.find((y) => y.rome === c && y.id !== m.id); return x ? `<a href="#/metier/${x.id}">${esc(txt)}</a>` : esc(txt); };
  const tags = [r.tn ? `<span class="tag">Métier de la transition numérique</span>` : "", r.te && r.te !== "Emploi Blanc" ? `<span class="tag hum">${esc(r.te)}</span>` : ""].join(" ");
  return `<div class="carte" style="margin-bottom:32px">
    <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start">
      <div><p class="small muted" style="margin:0 0 4px">Fiche métier française · ROME 4.0 · France Travail</p>
        <h3 style="margin:0 0 6px">${m.rome} — ${esc(r.i)}</h3>${tags}</div>
      <a class="btn btn-clair btn-petit" href="https://candidat.francetravail.fr/offres/recherche?rome=${m.rome}" target="_blank" rel="noopener">Voir les offres d'emploi (France Travail)</a>
    </div>
    <p style="margin-top:14px">${esc(r.d)}</p>
    <div class="grille g2" style="align-items:start">
      <div><h4 class="small" style="text-transform:uppercase;letter-spacing:.04em;color:var(--gris)">Compétences clés (savoir-faire)</h4>
        <ul class="small" style="padding-left:18px;margin:0">${r.sf.map((x) => `<li style="margin-bottom:4px">${esc(x[1])}${x[2] && !r.sf.every((y) => y[2]) ? ` <span class="tag" style="font-size:.7rem">cœur de métier</span>` : ""}</li>`).join("")}</ul>
        ${r.nsf > r.sf.length ? `<p class="small muted">+ ${r.nsf - r.sf.length} autres savoir-faire dans la fiche ROME.</p>` : ""}</div>
      <div>
        ${r.sv.length ? `<h4 class="small" style="text-transform:uppercase;letter-spacing:.04em;color:var(--gris)">Savoirs</h4><p class="small">${r.sv.map(esc).join(" · ")}</p>` : ""}
        ${r.se.length ? `<h4 class="small" style="text-transform:uppercase;letter-spacing:.04em;color:var(--gris)">Savoir-être professionnels</h4><p class="small">${r.se.map(esc).join(" · ")}</p>` : ""}
        ${r.cert.length ? `<h4 class="small" style="text-transform:uppercase;letter-spacing:.04em;color:var(--gris)">Diplômes et certifications cités</h4><ul class="small" style="padding-left:18px;margin:0">${r.cert.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
        ${r.mob.length ? `<h4 class="small" style="text-transform:uppercase;letter-spacing:.04em;color:var(--gris);margin-top:14px">Passerelles vers d'autres métiers</h4><ul class="small" style="padding-left:18px;margin:0">${r.mob.map((x) => `<li>${lien(x)}</li>`).join("")}</ul>` : ""}
      </div>
    </div>
    <p class="small muted" style="margin:14px 0 0">Appellations : ${r.ap.map(esc).join(" · ")}${r.nap > r.ap.length ? ` (+ ${r.nap - r.ap.length})` : ""}. Source : ROME 4.0, France Travail, version 63 (décembre 2026), Licence Ouverte 2.0.</p>
  </div>`;
}
function pageMetier(id) {
  const m = metier(id);
  if (!m) return pageIntrouvable();
  const e = expo(m), gr = gradient(m.oit.g), s = secteur(m.s);
  const groupes = { auto: [], aug: [], hum: [] };
  m.t.forEach((t) => groupes[niveau(t[1]).cls].push(t));
  const part = (k) => Math.round((groupes[k].length / m.t.length) * 100);
  const voisins = METIERS.filter((x) => x.s === m.s && x.id !== m.id);
  const memesGroupe = METIERS.filter((x) => x.isco === m.isco && x.id !== m.id);
  return `<section class="page"><div class="wrap">
    <p class="fil"><a href="#/observatoire">Observatoire</a> › <a href="#/observatoire/${s.id}">${esc(s.nom)}</a></p>
    <div class="carte" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap;margin-bottom:24px">
      <div class="icone" style="width:64px;height:64px;margin:0">${ico(s.icone)}</div>
      <div style="flex:1;min-width:240px"><h2 style="margin-bottom:6px">${esc(m.n)}</h2>
        <span class="tag ${gr.cls}">${gr.label}</span> <span class="muted small">· ${esc(s.nom)}</span>
        <p class="small muted" style="margin:8px 0 0">Fiche française : ROME ${m.rome}${ROME[m.rome] ? " — " + esc(ROME[m.rome].i) : ""}</p>
        <p class="small muted" style="margin:2px 0 0">Groupe international : <a href="#/citp/${m.isco}">CITP-08 ${m.isco} — ${esc(m.oit.fr)}</a>
          · correspondance ${m.map === "ESCO" ? "établie à partir de la classification ESCO" : "établie manuellement"}</p></div>
      <div style="min-width:200px"><p class="small muted" style="margin:0">Exposition à l'IA générative (OIT)</p>
        <div class="score-gros">${e}<span class="small muted">/100</span></div>${jauge(e, barreDe(gr.cls))}</div>
    </div>
    <div class="carte-fond" style="margin-bottom:24px"><p style="margin:0">${gr.desc}</p></div>

    <div class="grille g3" style="margin-bottom:24px">
      <div class="carte-fond"><span class="tag auto">Score ≥ 50</span><div class="score-gros" style="margin-top:10px">${part("auto")} %</div><p class="small muted" style="margin:6px 0 0">des tâches ont un potentiel moyen à élevé d'automatisation par l'IA générative.</p></div>
      <div class="carte-fond"><span class="tag aug">Score 25 à 49</span><div class="score-gros" style="margin-top:10px">${part("aug")} %</div><p class="small muted" style="margin:6px 0 0">des tâches ont un potentiel faible : l'IA peut assister, l'humain reste aux commandes.</p></div>
      <div class="carte-fond"><span class="tag hum">Score &lt; 25</span><div class="score-gros" style="margin-top:10px">${part("hum")} %</div><p class="small muted" style="margin:6px 0 0">des tâches ont un potentiel très faible : geste, relation, responsabilité.</p></div>
    </div>

    <div class="grille g2" style="margin-bottom:32px;align-items:start">
      <div class="carte"><h3>Analyse tâche par tâche</h3>
        <p class="small muted">Tâches de référence du groupe CITP-08 ${m.isco}, avec le texte original de l'OIT en italique.</p>
        ${blocTaches(m.t)}
      </div>
      <div class="carte"><h3>Ce qu'il faut retenir</h3>
        ${groupes.auto.length ? `<p><strong>À réinventer :</strong> ${groupes.auto.map((t) => esc(minus(t[0]))).join(" ; ")}. Ces tâches demanderont moins de temps : il faut apprendre à les confier à l'IA et à contrôler le résultat.</p>` : `<p><strong>Aucune tâche</strong> n'atteint un score de 50 : l'IA générative reste un outil d'appoint pour ce métier.</p>`}
        ${groupes.aug.length ? `<p><strong>À augmenter :</strong> ${groupes.aug.length} tâche(s) où l'IA devient un assistant. La valeur vient de la capacité à bien l'utiliser.</p>` : ""}
        ${groupes.hum.length ? `<p><strong>À valoriser :</strong> ${groupes.hum.map((t) => esc(minus(t[0]))).join(" ; ")}. Ces compétences humaines prennent de la valeur.</p>` : ""}
        <p class="small muted">Écart-type des scores des tâches : ${m.oit.sd} (plus il est élevé, plus l'impact est inégal entre tâches).</p>
        <a class="btn btn-rouge" href="#/diagnostic/${m.id}">Faire mon diagnostic pour ce métier</a>
      </div>
    </div>

    ${blocRome(m)}
    <h3>Formations recommandées</h3>
    <p class="small muted">Catalogue indicatif ENGINEERSKILLS IA, en cours de rattachement aux certifications reconnues.</p>
    <div class="grille g2" style="margin-bottom:32px">${m.f.map((fid) => carteFormation(formation(fid))).join("")}</div>

    ${memesGroupe.length ? `<p class="small muted">Même groupe international : ${memesGroupe.map((x) => `<a href="#/metier/${x.id}">${esc(x.n)}</a>`).join(" · ")}</p>` : ""}
    ${voisins.length ? `<h3>Autres métiers du secteur</h3><div class="grille g3">${voisins.map(carteMetier).join("")}</div>` : ""}
    ${blocSourceOIT(m.isco)}
  </div></section>`;
}

/* ---------- Observatoire mondial (427 groupes CITP-08) ---------- */
let filtresMonde = { q: "", gg: "", tri: "expo" };
function listeMonde() {
  const q = norm(filtresMonde.q);
  let l = MONDE.filter((o) => (!filtresMonde.gg || o.c[0] === filtresMonde.gg) && (!q || norm(o.fr + " " + o.en + " " + o.c).includes(q)));
  l.sort(filtresMonde.tri === "nom" ? (a, b) => a.fr.localeCompare(b.fr) : filtresMonde.tri === "asc" ? (a, b) => a.m - b.m : (a, b) => b.m - a.m);
  return l;
}
function carteCitp(o) {
  const gr = gradient(o.g);
  return `<a class="carte cliquable" href="#/citp/${o.c}" style="text-decoration:none">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <h3 style="font-size:1rem">${esc(o.fr)}</h3><strong style="font-size:1.3rem;color:var(--encre)">${o.m}</strong></div>
    <p class="small muted" style="margin:0 0 10px">CITP-08 ${o.c}</p>
    ${jauge(o.m, barreDe(gr.cls))}
    <p class="small" style="margin:10px 0 0"><span class="tag ${gr.cls}">${gr.label}</span></p></a>`;
}
function pageMonde() {
  if (!MONDE) { chargerMonde().then(() => { if (location.hash.startsWith("#/monde")) rendre(); }).catch(() => toast("Chargement impossible. Vérifiez votre connexion.")); return `<section class="page"><div class="wrap"><p>Chargement de l'observatoire mondial…</p></div></section>`; }
  const l = listeMonde();
  const parG = {}; MONDE.forEach((o) => { parG[o.g] = (parG[o.g] || 0) + 1; });
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Observatoire mondial</h2>
      <p class="muted">Les ${MONDE.length} groupes de métiers de la classification internationale CITP-08 (ISCO-08), avec leur exposition à l'IA générative mesurée par l'Organisation internationale du travail.</p></div>
    <div class="grille g3" style="margin-bottom:22px">
      ${["G4", "G3", "G2", "G1", "MIN", "NON"].map((g) => `<div class="carte-fond"><span class="tag ${gradient(g).cls}">${gradient(g).label}</span><div class="score-gros" style="margin-top:8px">${parG[g] || 0}</div><p class="small muted" style="margin:4px 0 0">groupes de métiers</p></div>`).join("")}
    </div>
    <div class="carte" style="margin-bottom:22px"><div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      <div><label for="m-q">Rechercher</label><input id="m-q" type="search" value="${esc(filtresMonde.q)}" data-input="m-q" placeholder="ex. comptable, ingénieur, infirmier"></div>
      <div><label for="m-gg">Grand groupe</label><select id="m-gg" data-change="m-gg"><option value="">Tous</option>${Object.entries(GRANDS_GROUPES).filter(([k]) => MONDE.some((o) => o.c[0] === k)).map(([k, v]) => `<option value="${k}" ${k === filtresMonde.gg ? "selected" : ""}>${k} — ${esc(v)}</option>`).join("")}</select></div>
      <div><label for="m-tri">Trier</label><select id="m-tri" data-change="m-tri">
        <option value="expo" ${filtresMonde.tri === "expo" ? "selected" : ""}>Plus exposés d'abord</option>
        <option value="asc" ${filtresMonde.tri === "asc" ? "selected" : ""}>Moins exposés d'abord</option>
        <option value="nom" ${filtresMonde.tri === "nom" ? "selected" : ""}>Ordre alphabétique</option></select></div>
    </div></div>
    <p id="m-compte"><strong>${l.length}</strong> groupe(s)</p>
    <div class="grille g3" id="m-liste">${l.slice(0, 60).map(carteCitp).join("")}</div>
    <p class="small muted" id="m-plus">${l.length > 60 ? "60 premiers résultats affichés : affinez la recherche pour voir les autres." : ""}</p>
    ${blocSourceOIT("concerné")}
  </div></section>`;
}
function rafraichirMonde() {
  const l = listeMonde();
  $("#m-compte").innerHTML = `<strong>${l.length}</strong> groupe(s)`;
  $("#m-liste").innerHTML = l.slice(0, 60).map(carteCitp).join("");
  $("#m-plus").textContent = l.length > 60 ? "60 premiers résultats affichés : affinez la recherche pour voir les autres." : "";
}
function pageCitp(code) {
  if (!MONDE) { chargerMonde().then(() => { if (location.hash.startsWith("#/citp")) rendre(); }); return `<section class="page"><div class="wrap"><p>Chargement…</p></div></section>`; }
  const o = MONDE.find((x) => x.c === code);
  if (!o) return pageIntrouvable();
  const gr = gradient(o.g), lies = METIERS.filter((m) => m.isco === code);
  const traduit = o.t.some((t) => t[0]);
  return `<section class="page"><div class="wrap">
    <p class="fil"><a href="#/monde">Observatoire mondial</a> › ${esc(GRANDS_GROUPES[o.c[0]] || "")}</p>
    <div class="carte" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap;margin-bottom:24px">
      <div style="flex:1;min-width:240px"><p class="small muted" style="margin:0 0 4px">CITP-08 ${o.c} · ${esc(o.en)}</p>
        <h2 style="margin-bottom:6px">${esc(o.fr)}</h2><span class="tag ${gr.cls}">${gr.label}</span></div>
      <div style="min-width:200px"><p class="small muted" style="margin:0">Exposition à l'IA générative (OIT)</p>
        <div class="score-gros">${o.m}<span class="small muted">/100</span></div>${jauge(o.m, barreDe(gr.cls))}
        <p class="small muted" style="margin:6px 0 0">Écart-type entre tâches : ${o.sd}</p></div>
    </div>
    <div class="carte-fond" style="margin-bottom:24px"><p style="margin:0">${gr.desc}</p></div>
    ${lies.length ? `<div class="carte" style="margin-bottom:24px"><h3>Métiers détaillés sur ENGINEERSKILLS IA</h3><p style="margin:0">${lies.map((m) => `<a href="#/metier/${m.id}">${esc(m.n)}</a>`).join(" · ")}</p></div>` : ""}
    <div class="carte"><h3>Tâches de référence (${o.t.length})</h3>
      ${traduit ? "" : `<p class="small muted">Ce groupe n'est pas encore traduit : les tâches sont affichées dans leur version originale de l'OIT.</p>`}
      ${blocTaches(o.t)}</div>
    ${blocSourceOIT(o.c)}
  </div></section>`;
}

/* ---------- Diagnostic individuel ---------- */
const POIDS_AXES = { tech: 1, ia: 1.2, data: 1, crit: 1.3, rel: 1.2, adapt: 1.3 };
const DESCR_AXES = {
  tech: "Maîtrise des bases scientifiques et techniques de votre métier",
  ia: "Capacité à utiliser des outils d'IA (assistants, automatisations) dans votre travail",
  data: "Aisance avec les données, les tableurs, les tableaux de bord",
  crit: "Capacité à vérifier, contredire et prendre la responsabilité d'une décision",
  rel: "Communication, négociation, animation d'équipe",
  adapt: "Facilité à apprendre de nouvelles méthodes et à changer de façon de travailler"
};
const TEMPS = ["Jamais", "Un peu", "Souvent", "Beaucoup"];
let diag = memoire.lire("diag", null);
function nouveauDiag(mid) {
  return { etape: mid ? 2 : 1, secteur: mid ? metier(mid).s : "", metier: mid || "", temps: {}, axes: { tech: 3, ia: 2, data: 3, crit: 3, rel: 3, adapt: 3 } };
}

function pageDiagnostic(mid) {
  if (mid && metier(mid) && (!diag || diag.metier !== mid)) diag = nouveauDiag(mid);
  if (!diag) diag = nouveauDiag();
  memoire.ecrire("diag", diag);
  const noms = ["Mon métier", "Mes tâches", "Mes compétences", "Mon résultat"];
  const etapes = `<div class="etapes">${noms.map((n, i) => `<span class="${diag.etape === i + 1 ? "on" : ""}">${i + 1}. ${n}</span>`).join("")}</div>`;
  let corps = "";
  if (diag.etape === 1) corps = diagEtape1();
  else if (diag.etape === 2) corps = diagEtape2();
  else if (diag.etape === 3) corps = diagEtape3();
  else corps = diagResultat();
  return `<section class="page"><div class="wrap" style="max-width:900px">
    <div class="entete-page"><h2>Mon diagnostic d'employabilité</h2>
      <p class="muted">Quatre étapes, environ 3 minutes. Vos réponses restent sur votre appareil.</p></div>
    ${etapes}${corps}</div></section>`;
}
function diagEtape1() {
  const liste = METIERS.filter((m) => !diag.secteur || m.s === diag.secteur);
  return `<div class="carte">
    <div class="champ"><label for="d-sect">Votre secteur</label>
      <select id="d-sect" data-change="diag-secteur">${optionsSecteurs(diag.secteur)}</select></div>
    <label>Votre métier (ou le plus proche)</label>
    <div class="grille g2">${liste.map((m) => `<button class="carte cliquable" style="padding:14px" data-act="diag-metier" data-arg="${m.id}">
      <strong>${esc(m.n)}</strong><br><span class="small muted">${esc(secteur(m.s).nom)}</span></button>`).join("")}</div>
  </div>`;
}
function diagEtape2() {
  const m = metier(diag.metier);
  return `<div class="carte">
    <h3>${esc(m.n)}</h3>
    <p class="muted">Quelle part de votre temps consacrez-vous à chacune de ces tâches ?</p>
    ${m.t.map((t, i) => {
      const v = diag.temps[i] ?? 2;
      return `<div style="padding:12px 0;border-bottom:1px solid var(--trait)"><p style="margin:0 0 8px;font-weight:600">${esc(t[0])}</p>
        <div class="choix">${TEMPS.map((lbl, k) => `<button class="${v === k ? "on" : ""}" data-act="diag-temps" data-arg="${i}:${k}">${lbl}</button>`).join("")}</div></div>`;
    }).join("")}
    <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">
      <button class="btn btn-clair" data-act="diag-etape" data-arg="1">Changer de métier</button>
      <button class="btn btn-rouge" data-act="diag-etape" data-arg="3">Continuer</button></div>
  </div>`;
}
function diagEtape3() {
  return `<div class="carte">
    <p class="muted">Évaluez-vous honnêtement de 1 (débutant) à 5 (expert).</p>
    ${AXES.map((a) => `<div class="champ"><label for="ax-${a.id}">${esc(a.nom)} : <span id="val-${a.id}">${diag.axes[a.id]}</span>/5</label>
      <p class="small muted" style="margin:0 0 6px">${DESCR_AXES[a.id]}</p>
      <input id="ax-${a.id}" type="range" min="1" max="5" step="1" value="${diag.axes[a.id]}" data-input="diag-axe" data-arg="${a.id}"></div>`).join("")}
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-clair" data-act="diag-etape" data-arg="2">Retour</button>
      <button class="btn btn-rouge" data-act="diag-etape" data-arg="4">Voir mon résultat</button></div>
  </div>`;
}
function calculDiag() {
  const m = metier(diag.metier);
  let somme = 0, poids = 0;
  m.t.forEach((t, i) => { const w = diag.temps[i] ?? 2; somme += w * t[1]; poids += w; });
  const exposition = Math.round(poids ? somme / poids : expo(m));
  let r = 0, rp = 0;
  AXES.forEach((a) => { r += POIDS_AXES[a.id] * ((diag.axes[a.id] - 1) / 4) * 100; rp += POIDS_AXES[a.id]; });
  const resilience = Math.round(r / rp);
  const score = Math.round(0.45 * (100 - exposition) + 0.55 * resilience);
  const CIBLE = 4;
  const candidates = formationsDuSecteur(m.s).map((f) => {
    let p = m.f.includes(f.id) ? 3 : 0;
    f.c.forEach((c) => { p += Math.max(0, CIBLE - diag.axes[c]) * 1.5; });
    return { f, p };
  }).filter((x) => x.p > 0).sort((a, b) => b.p - a.p).slice(0, 5).map((x) => x.f);
  return { m, exposition, resilience, score, parcours: candidates, cible: CIBLE };
}
function radar(valeurs, cible) {
  const cx = 210, cy = 190, R = 130, n = AXES.length;
  const pt = (i, v) => { const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + Math.cos(ang) * R * (v / 5), cy + Math.sin(ang) * R * (v / 5)]; };
  const poly = (vals) => vals.map((v, i) => pt(i, v).join(",")).join(" ");
  let g = "";
  for (let k = 1; k <= 5; k++) g += `<polygon points="${poly(Array(n).fill(k))}" fill="none" stroke="#e2e8f0"/>`;
  AXES.forEach((a, i) => {
    const [x, y] = pt(i, 5); const [lx, ly] = pt(i, 6.15);
    g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#e2e8f0"/>`;
    g += `<text x="${lx}" y="${ly}" font-size="12" text-anchor="middle" dominant-baseline="middle" fill="#334155">${esc(a.nom.split(" & ")[0])}</text>`;
  });
  g += `<polygon points="${poly(Array(n).fill(cible))}" fill="none" stroke="#0f172a" stroke-dasharray="5 4" stroke-width="1.5"/>`;
  g += `<polygon points="${poly(AXES.map((a) => valeurs[a.id]))}" fill="rgba(220,38,38,.18)" stroke="#dc2626" stroke-width="2.5"/>`;
  AXES.forEach((a, i) => { const [x, y] = pt(i, valeurs[a.id]); g += `<circle cx="${x}" cy="${y}" r="4" fill="#dc2626"/>`; });
  return `<svg class="radar" viewBox="0 0 420 380" role="img" aria-label="Radar de compétences">${g}</svg>
    <p class="small muted" style="text-align:center"><span style="color:var(--rouge)">■</span> Votre profil &nbsp; <span>- - -</span> Niveau visé</p>`;
}
function diagResultat() {
  const r = calculDiag();
  const ns = r.score >= 70 ? { t: "Profil solide", c: "hum" } : r.score >= 50 ? { t: "Profil à consolider", c: "aug" } : { t: "Profil à renforcer en priorité", c: "auto" };
  const faibles = AXES.filter((a) => diag.axes[a.id] < r.cible).sort((a, b) => diag.axes[a.id] - diag.axes[b.id]).slice(0, 3);
  const heures = r.parcours.reduce((n, f) => n + f.d, 0);
  return `<div class="grille g3" style="margin-bottom:18px">
      <div class="carte"><p class="small muted" style="margin:0">Score d'employabilité</p><div class="score-gros">${r.score}<span class="small muted">/100</span></div>
        <span class="tag ${ns.c}">${ns.t}</span></div>
      <div class="carte"><p class="small muted" style="margin:0">Exposition de vos tâches à l'IA</p><div class="score-gros">${r.exposition}<span class="small muted">/100</span></div>
        ${jauge(r.exposition, niveauMetier(r.exposition).barre)}</div>
      <div class="carte"><p class="small muted" style="margin:0">Compétences de résilience</p><div class="score-gros">${r.resilience}<span class="small muted">/100</span></div>
        ${jauge(r.resilience, "niv-hum")}</div>
    </div>
    <div class="grille g2" style="margin-bottom:18px;align-items:start">
      <div class="carte"><h3>Radar de compétences</h3>${radar(diag.axes, r.cible)}</div>
      <div class="carte"><h3>Lecture de votre profil</h3>
        <p>Métier analysé : <strong>${esc(r.m.n)}</strong>.</p>
        <p>${r.exposition >= 50 ? "Une grande part de votre temps porte sur des tâches que l'IA peut automatiser. C'est le moment de déplacer votre valeur vers le contrôle, l'analyse et la relation." : r.exposition >= 40 ? "Votre activité mélange tâches automatisables et tâches humaines : l'enjeu est d'apprendre à travailler avec l'IA pour gagner du temps." : "Votre activité repose surtout sur des tâches humaines. L'IA peut néanmoins vous faire gagner du temps sur les tâches annexes."}</p>
        ${faibles.length ? `<p><strong>Vos 3 priorités :</strong> ${faibles.map((a) => esc(a.nom)).join(", ")}.</p>` : `<p><strong>Toutes vos compétences atteignent le niveau visé.</strong> Pensez à les entretenir.</p>`}
      </div>
    </div>
    <div class="carte" style="margin-bottom:18px">
      <h3>Votre parcours de formation recommandé</h3>
      <p class="muted small">${r.parcours.length} formations · ${heures} heures au total, classées par priorité.</p>
      <div class="grille g2">${r.parcours.map((f, i) => carteFormation(f, `<span class="tag hum">Priorité ${i + 1}</span>`)).join("")}</div>
    </div>
    <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-clair" data-act="diag-etape" data-arg="3">Modifier mes réponses</button>
      <button class="btn btn-clair" data-act="imprimer">Imprimer / PDF</button>
      <button class="btn btn-clair" data-act="diag-reset">Nouveau diagnostic</button></div>
    <p class="small muted" style="margin-top:16px">Score = 45 % × (100 − exposition) + 55 % × compétences de résilience. Exposition calculée à partir des scores de tâches de l'OIT, pondérés par votre temps. Résultat indicatif : <a href="#/methodologie">voir la méthode</a>.</p>`;
}

/* ---------- Espace entreprise ---------- */
let entreprise = memoire.lire("entreprise", { secteur: "", lignes: [] });
const EXEMPLE_ENTREPRISE = [
  { id: "ind-techmaint", eff: 18 }, { id: "ind-respmaint", eff: 2 }, { id: "ind-tn", eff: 3 },
  { id: "ind-conducteur", eff: 45 }, { id: "ing-methodes", eff: 4 }, { id: "ing-qualite", eff: 3 },
  { id: "rh-assistant", eff: 2 }, { id: "fin-compta", eff: 3 }
];
function analyseEntreprise() {
  const lignes = entreprise.lignes.filter((l) => metier(l.id)).map((l) => {
    const m = metier(l.id), e = expo(m), prio = m.f.slice(0, 2).map(formation);
    return { m, eff: l.eff, e, prio, heures: l.eff * prio.reduce((n, f) => n + f.d, 0) };
  });
  const effTot = lignes.reduce((n, l) => n + l.eff, 0);
  const expoMoy = effTot ? Math.round(lignes.reduce((n, l) => n + l.e * l.eff, 0) / effTot) : 0;
  const effExpose = lignes.filter((l) => l.e >= 50).reduce((n, l) => n + l.eff, 0);
  const heures = lignes.reduce((n, l) => n + l.heures, 0);
  return { lignes, effTot, expoMoy, effExpose, heures };
}
function pageEntreprise() {
  const a = analyseEntreprise();
  const liste = METIERS.filter((m) => !entreprise.secteur || m.s === entreprise.secteur);
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Espace entreprise</h2>
      <p class="muted">Ajoutez vos métiers et leurs effectifs : la plateforme mesure l'exposition de votre organisation à l'IA et construit un premier plan de formation chiffré.</p></div>
    <div class="carte no-print" style="margin-bottom:18px">
      <div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));align-items:end">
        <div><label for="e-sect">Secteur</label><select id="e-sect" data-change="ent-secteur">${optionsSecteurs(entreprise.secteur)}</select></div>
        <div><label for="e-met">Métier</label><select id="e-met">${liste.map((m) => `<option value="${m.id}">${esc(m.n)}</option>`).join("")}</select></div>
        <div><label for="e-eff">Effectif</label><input id="e-eff" type="number" min="1" value="1"></div>
        <div><button class="btn btn-rouge" data-act="ent-ajouter" style="width:100%;justify-content:center">Ajouter</button></div>
      </div>
      <p class="small" style="margin:14px 0 0"><button class="btn btn-clair btn-petit" data-act="ent-exemple">Charger un exemple (site industriel)</button>
        ${a.lignes.length ? `<button class="btn btn-clair btn-petit" data-act="ent-vider">Tout effacer</button>` : ""}</p>
    </div>
    ${a.lignes.length ? `
    <div class="grille g4" style="margin-bottom:18px">
      <div class="carte"><p class="small muted" style="margin:0">Effectif analysé</p><div class="score-gros">${a.effTot}</div></div>
      <div class="carte"><p class="small muted" style="margin:0">Exposition moyenne</p><div class="score-gros">${a.expoMoy}<span class="small muted">/100</span></div>${jauge(a.expoMoy, niveauMetier(a.expoMoy).barre)}</div>
      <div class="carte"><p class="small muted" style="margin:0">Salariés en métier fortement exposé (score OIT ≥ 50)</p><div class="score-gros">${a.effExpose}</div><p class="small muted" style="margin:0">soit ${Math.round((a.effExpose / a.effTot) * 100)} % de l'effectif</p></div>
      <div class="carte"><p class="small muted" style="margin:0">Plan de formation</p><div class="score-gros">${a.heures.toLocaleString("fr-FR")}<span class="small muted"> h</span></div><p class="small muted" style="margin:0">2 formations prioritaires par métier</p></div>
    </div>
    <div class="carte" style="margin-bottom:18px"><h3>Détail par métier</h3><div class="table-scroll"><table>
      <thead><tr><th>Métier</th><th>Effectif</th><th>Exposition</th><th>Formations prioritaires</th><th>Heures</th><th class="no-print"></th></tr></thead>
      <tbody>${a.lignes.sort((x, y) => y.e - x.e).map((l) => `<tr>
        <td><a href="#/metier/${l.m.id}">${esc(l.m.n)}</a></td>
        <td>${l.eff}</td>
        <td><span class="tag ${niveauMetier(l.e).cls}">${l.e}</span></td>
        <td>${l.prio.map((f) => `<a href="#" data-act="formation" data-arg="${f.id}">${esc(f.n)}</a>`).join("<br>")}</td>
        <td>${l.heures.toLocaleString("fr-FR")}</td>
        <td class="no-print"><button class="btn btn-clair btn-petit" data-act="ent-suppr" data-arg="${l.m.id}" aria-label="Retirer ${esc(l.m.n)}">Retirer</button></td></tr>`).join("")}</tbody>
    </table></div></div>
    <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn btn-rouge" data-act="ent-csv">Exporter le plan (tableur)</button>
      <button class="btn btn-clair" data-act="imprimer">Imprimer / PDF</button></div>`
    : `<div class="carte-fond"><p style="margin:0">Aucun métier ajouté pour l'instant. Ajoutez vos métiers ci-dessus, ou chargez l'exemple pour voir le résultat.</p></div>`}
  </div></section>`;
}
function exporterCSV() {
  const a = analyseEntreprise();
  const lignes = [["Métier", "Secteur", "Effectif", "Exposition IA", "Formation prioritaire 1", "Formation prioritaire 2", "Heures de formation"]];
  a.lignes.forEach((l) => lignes.push([l.m.n, secteur(l.m.s).nom, l.eff, l.e, l.prio[0]?.n || "", l.prio[1]?.n || "", l.heures]));
  const csv = "\ufeff" + lignes.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  lien.download = "plan-formation-engineerskills.csv";
  document.body.appendChild(lien); lien.click(); lien.remove();
  toast("Fichier exporté : ouvrez-le avec Excel.");
}

/* ---------- Espace école ---------- */
let ecole = memoire.lire("ecole", { secteur: "ing", metiers: null, taches: [] });
function pageEcole() {
  const ms = METIERS.filter((m) => m.s === ecole.secteur);
  const choisis = ecole.metiers ? ms.filter((m) => ecole.metiers.includes(m.id)) : ms;
  const taches = [];
  choisis.forEach((m) => m.t.forEach((t) => { if (!taches.some((x) => x[0] === t[0])) taches.push(t); }));
  taches.sort((a, b) => b[1] - a[1]);
  const cochees = taches.filter((t) => ecole.taches.includes(t[0]));
  const partAuto = cochees.length ? Math.round((cochees.filter((t) => t[1] >= 50).length / cochees.length) * 100) : 0;
  const humainesManquantes = taches.filter((t) => t[1] < 25 && !ecole.taches.includes(t[0]));
  const comptage = {};
  choisis.forEach((m) => m.f.forEach((f) => { comptage[f] = (comptage[f] || 0) + 1; }));
  ["T1", "T2", "T5"].forEach((f) => { comptage[f] = (comptage[f] || 0) + 0.5; });
  const modules = Object.entries(comptage).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => formation(id));
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Espace écoles et formateurs</h2>
      <p class="muted">Indiquez la filière, les métiers visés et ce que votre programme travaille aujourd'hui. La plateforme repère la part du programme exposée à l'IA et propose des modules à ajouter.</p></div>
    <div class="grille g2" style="align-items:start">
      <div class="carte">
        <div class="champ"><label for="ec-sect">1. Filière</label><select id="ec-sect" data-change="ecole-secteur">${optionsSecteurs(ecole.secteur, false)}</select></div>
        <label>2. Métiers visés par les diplômés</label>
        ${ms.map((m) => `<label class="check"><input type="checkbox" data-change="ecole-metier" value="${m.id}" ${choisis.includes(m) ? "checked" : ""}> ${esc(m.n)}</label>`).join("")}
        <label style="margin-top:16px">3. Tâches auxquelles le programme consacre beaucoup de temps</label>
        ${taches.map((t) => { const nv = niveau(t[1]); return `<label class="check"><input type="checkbox" data-change="ecole-tache" value="${esc(t[0])}" ${ecole.taches.includes(t[0]) ? "checked" : ""}>
          <span style="flex:1">${esc(t[0])}</span><span class="tag ${nv.cls}">${nv.label}</span></label>`; }).join("")}
      </div>
      <div>
        <div class="carte" style="margin-bottom:18px"><h3>Diagnostic du programme</h3>
          ${cochees.length ? `<p class="small muted" style="margin:0">Part du programme centrée sur des tâches exposées (score OIT ≥ 50)</p>
            <div class="score-gros">${partAuto} %</div>${jauge(partAuto, partAuto >= 50 ? "niv-auto" : partAuto >= 25 ? "niv-aug" : "niv-hum")}
            <p style="margin-top:12px">${partAuto >= 50 ? "Le programme forme surtout à des tâches que l'IA prend en charge. Il faut rééquilibrer vers l'analyse critique, la conception et la relation." : partAuto >= 25 ? "Le programme est équilibré mais une partie importante porte sur des tâches automatisables : intégrez l'IA comme outil dans ces enseignements." : "Le programme est centré sur des compétences durables. Ajoutez l'usage maîtrisé de l'IA pour compléter."}</p>`
            : `<p class="muted">Cochez à gauche les tâches que votre programme travaille pour obtenir le diagnostic.</p>`}
          ${humainesManquantes.length ? `<p><strong>Compétences durables peu travaillées :</strong> ${humainesManquantes.slice(0, 6).map((t) => esc(minus(t[0]))).join(", ")}${humainesManquantes.length > 6 ? ` et ${humainesManquantes.length - 6} autre(s)` : ""}.</p>` : ""}
        </div>
        <div class="carte"><h3>Modules à intégrer en priorité</h3>
          <div class="grille">${modules.map((f) => carteFormation(f)).join("")}</div></div>
      </div>
    </div>
  </div></section>`;
}

/* ---------- Catalogue des formations ---------- */
let filtresF = { s: "", l: "", q: "" };
function listeFormations() {
  const q = norm(filtresF.q);
  return FORMATIONS.filter((f) => (!filtresF.s || f.s.includes("all") || f.s.includes(filtresF.s))
    && (!filtresF.l || f.l === filtresF.l)
    && (!q || norm(f.n + " " + f.o + " " + f.p.join(" ")).includes(q)));
}
function pageFormations() {
  const niveaux = [...new Set(FORMATIONS.map((f) => f.l))];
  const liste = listeFormations();
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Catalogue des formations</h2>
      <p class="muted">Des modules courts, centrés sur les compétences que l'IA rend plus précieuses ou plus nécessaires.</p></div>
    <div class="carte" style="margin-bottom:22px"><div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      <div><label for="f-q">Rechercher</label><input id="f-q" type="search" value="${esc(filtresF.q)}" data-input="f-q" placeholder="ex. carbone, Python…"></div>
      <div><label for="f-s">Secteur</label><select id="f-s" data-change="f-s">${optionsSecteurs(filtresF.s)}</select></div>
      <div><label for="f-l">Niveau</label><select id="f-l" data-change="f-l"><option value="">Tous les niveaux</option>${niveaux.map((l) => `<option ${l === filtresF.l ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
    </div></div>
    <p id="f-compte"><strong>${liste.length}</strong> formation(s)</p>
    <div class="grille g3" id="f-liste">${liste.map((f) => carteFormation(f)).join("")}</div>
  </div></section>`;
}
function rafraichirFormations() {
  const liste = listeFormations();
  $("#f-compte").innerHTML = `<strong>${liste.length}</strong> formation(s)`;
  $("#f-liste").innerHTML = liste.map((f) => carteFormation(f)).join("");
}
function ficheFormation(id) {
  const f = formation(id);
  const sect = f.s.includes("all") ? "Tous secteurs" : f.s.map((s) => secteur(s).nom).join(" · ");
  const ms = metiersUtilisant(id);
  ouvrirModale(`<p class="small muted" style="margin:0 0 6px">${esc(sect)}</p>
    <h2 style="padding-right:40px">${esc(f.n)}</h2>
    <p><span class="tag">${f.d} heures</span> <span class="tag">${esc(f.l)}</span> ${f.c.map((c) => `<span class="tag hum">${esc(axe(c).nom)}</span>`).join(" ")}</p>
    <p style="font-size:1.05rem">${esc(f.o)}</p>
    <h3>Programme</h3><ol class="programme">${f.p.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    ${ms.length ? `<h3>Recommandée pour</h3><p class="small">${ms.map((m) => `<a href="#/metier/${m.id}" data-fermer>${esc(m.n)}</a>`).join(" · ")}</p>` : ""}
    <h3 style="margin-top:22px">Demander des informations</h3>
    <form data-form="demande" data-arg="${f.id}">
      <div class="grille g2"><div class="champ"><label for="dm-nom">Nom</label><input id="dm-nom" name="nom" type="text" required autocomplete="name"></div>
      <div class="champ"><label for="dm-mail">Email</label><input id="dm-mail" name="email" type="email" required autocomplete="email"></div></div>
      <div class="champ"><label for="dm-profil">Vous êtes</label><select id="dm-profil" name="profil">
        <option>Étudiant(e)</option><option>Professionnel(le)</option><option>Entreprise</option><option>École ou organisme de formation</option></select></div>
      <label class="check" style="font-size:.85rem"><input type="checkbox" required> J'accepte que mes coordonnées soient utilisées uniquement pour répondre à cette demande.</label>
      <button class="btn btn-rouge" type="submit">Envoyer ma demande</button>
    </form>`);
}
async function envoyerDemande(form) {
  const donnees = Object.fromEntries(new FormData(form));
  donnees.formation = formation(form.dataset.arg).n;
  if (ADRESSE_FORMULAIRE) {
    try {
      const rep = await fetch(ADRESSE_FORMULAIRE, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(donnees) });
      if (!rep.ok) throw new Error();
      fermerModale(); toast("Merci, votre demande a été envoyée.");
    } catch { toast("L'envoi a échoué. Réessayez plus tard."); }
    return;
  }
  const liste = memoire.lire("demandes", []); liste.push({ ...donnees, date: new Date().toISOString() }); memoire.ecrire("demandes", liste);
  fermerModale(); toast("Demande enregistrée (version de démonstration : aucun email n'est envoyé).");
}

/* ---------- Recherche ---------- */
function rechercher(q) {
  const mots = norm(q).split(/\s+/).filter((w) => w.length > 1);
  const ok = (txt) => { const t = norm(txt); return mots.length && mots.every((w) => t.includes(w)); };
  return {
    secteurs: SECTEURS.filter((s) => ok(s.nom)),
    metiers: METIERS.filter((m) => ok(m.n + " " + secteur(m.s).nom + " " + m.rome + " " + (ROME[m.rome] ? ROME[m.rome].i + " " + ROME[m.rome].ap.join(" ") : "") + " " + m.t.map((t) => t[0]).join(" "))),
    formations: FORMATIONS.filter((f) => ok(f.n + " " + f.o + " " + f.p.join(" ")))
  };
}
function resultatsMonde(q) {
  chargerMonde().then((l) => {
    const mots = norm(q).split(/\s+/).filter((w) => w.length > 1);
    const r = l.filter((o) => mots.length && mots.every((w) => norm(o.fr + " " + o.en + " " + o.c).includes(w)));
    const z = $("#r-monde");
    if (z && r.length) z.innerHTML = `<h3 style="margin-top:24px">Groupes de métiers dans le monde (CITP-08)</h3><div class="grille g3">${r.slice(0, 12).map(carteCitp).join("")}</div>`;
  }).catch(() => {});
}
function resultatsRome(q) {
  chargerRep().then(() => {
    const r = rechercherFiches(q, 12), z = $("#r-rome");
    if (z) z.innerHTML = r.length ? `<h3 style="margin-top:24px">Répertoire des métiers (France)</h3><div class="grille g3">${r.map((o) => carteFiche(o)).join("")}</div><p class="small"><a href="#/metiers" data-act="voir-rep" data-arg="${esc(q)}">Voir tous les résultats dans le répertoire</a></p>` : "";
  }).catch(() => {});
}
function pageRecherche(q) {
  setTimeout(() => { resultatsRome(q); resultatsMonde(q); }, 0);
  const r = rechercher(q);
  const total = r.secteurs.length + r.metiers.length + r.formations.length;
  return `<section class="page"><div class="wrap">
    <form class="recherche" data-form="recherche" role="search" style="margin:0 0 28px">
      ${ico("search")}<label for="q" class="sr-only">Rechercher</label>
      <input id="q" type="search" value="${esc(q)}" autocomplete="off"></form>
    <h2>Résultats pour « ${esc(q)} »</h2>
    <div id="r-rome"></div>
    ${r.secteurs.length ? `<h3 style="margin-top:24px">Secteurs</h3><div class="choix">${r.secteurs.map((s) => `<button data-act="aller" data-arg="#/observatoire/${s.id}">${esc(s.nom)}</button>`).join("")}</div>` : ""}
    ${r.metiers.length ? `<h3 style="margin-top:24px">Analyses détaillées</h3><div class="grille g3">${r.metiers.map(carteMetier).join("")}</div>` : ""}
    ${r.formations.length ? `<h3 style="margin-top:24px">Formations</h3><div class="grille g3">${r.formations.map((f) => carteFormation(f)).join("")}</div>` : ""}
    <div id="r-monde"></div>
    ${total ? "" : `<p class="muted small">Aucun résultat parmi les analyses détaillées. Essayez un mot plus simple (ex. « maintenance », « chiffrage », « données ») ou parcourez l'<a href="#/observatoire">observatoire</a>.</p>`}
  </div></section>`;
}

/* ---------- Pages d'information ---------- */
function pageMethodologie() {
  return `<section class="page"><div class="wrap" style="max-width:820px">
    <h2>Méthodologie et sources</h2>
    <p class="muted">Version 3.0 — décembre 2026</p>
    <h3>1. Une analyse par tâche, issue de l'OIT</h3>
    <p>Un métier est rarement remplacé en bloc : ce sont ses tâches qui évoluent. Les scores affichés proviennent de l'<strong>indice mondial d'exposition des métiers à l'IA générative</strong> publié par l'Organisation internationale du travail en 2025. L'OIT y attribue à chaque tâche de la classification internationale des professions (CITP-08, en anglais ISCO-08) un score de 0 (la tâche ne peut pas être réalisée par l'IA générative actuelle) à 1 (elle pourrait l'être entièrement). Ces scores combinent une enquête auprès de travailleurs, l'avis d'experts internationaux et des prédictions de modèles d'IA.</p>
    <p>Sur ce site, les scores sont multipliés par 100. Le score d'un métier est la moyenne des scores de ses tâches, telle que publiée par l'OIT.</p>
    <table style="margin-bottom:20px"><thead><tr><th>Score d'une tâche</th><th>Bande OIT</th></tr></thead><tbody>
      <tr><td>75 à 100</td><td><span class="tag auto">Élevée</span></td></tr>
      <tr><td>50 à 74</td><td><span class="tag auto">Moyenne</span></td></tr>
      <tr><td>25 à 49</td><td><span class="tag aug">Faible</span></td></tr>
      <tr><td>0 à 24</td><td><span class="tag hum">Très faible</span></td></tr></tbody></table>
    <h3>2. Les six niveaux d'exposition des métiers</h3>
    <p>L'OIT classe chaque métier selon la moyenne (μ) et la dispersion (σ) des scores de ses tâches :</p>
    <table style="margin-bottom:20px"><tbody>
      ${["G4", "G3", "G2", "G1", "MIN", "NON"].map((g) => `<tr><td style="white-space:nowrap"><span class="tag ${gradient(g).cls}">${gradient(g).label}</span></td><td>${gradient(g).desc}</td></tr>`).join("")}
    </tbody></table>
    <h3>3. Des métiers français aux groupes internationaux</h3>
    <p>Chaque métier détaillé sur le site est rattaché à un groupe CITP-08. La correspondance est établie à partir de la classification européenne <strong>ESCO</strong>, qui associe chaque profession à un groupe CITP-08. Lorsque ESCO ne proposait pas de correspondance pertinente, le rattachement a été fait manuellement ; c'est indiqué sur la fiche du métier. Les intitulés français des 427 groupes proviennent d'ESCO.</p>
    <p><strong>Limite :</strong> un groupe CITP-08 rassemble plusieurs métiers proches. Ses tâches de référence décrivent le groupe et peuvent ne pas toutes correspondre à un poste précis.</p>
    <h3>4. Le répertoire complet des métiers de France</h3>
    <p>Le répertoire reprend les <strong>1 923 fiches du ROME 4.0</strong> (version 63), organisées en 14 grands domaines et 110 domaines professionnels, avec les 35 secteurs d'activité et les 30 centres d'intérêt définis par France Travail.</p>
    <ul>
      <li><strong>Niveau d'accès :</strong> le ROME ne fournit pas de niveau d'études structuré. Le niveau affiché est déduit automatiquement du texte « accès au métier » de chaque fiche (CAP, Bac, BTS, licence, master, doctorat…), en retenant le plus bas niveau mentionné. Il est indicatif : le texte complet est toujours affiché sur la fiche.</li>
      <li><strong>Exposition à l'IA :</strong> chaque fiche est rattachée à un groupe CITP-08 de l'OIT. Pour les 54 métiers des analyses détaillées, le rattachement est vérifié manuellement. Pour les autres, il est automatique : l'intitulé de la fiche est recherché dans la classification européenne ESCO, qui donne le groupe CITP-08 correspondant. Quand ESCO ne propose rien d'exploitable, le groupe le plus fréquent du même domaine professionnel est utilisé (rattachement « approché », signalé sur la fiche).</li>
      <li><strong>Passerelles :</strong> les mobilités professionnelles proposées par France Travail, complétées par les métiers qui partagent le plus de compétences et de savoirs (indice de similarité entre les listes de compétences des fiches).</li>
    </ul>
    <h3>5. Les fiches métiers françaises (ROME 4.0)</h3>
    <p>Chaque métier détaillé est aussi rattaché à une fiche du <strong>Répertoire opérationnel des métiers et des emplois (ROME 4.0)</strong> de France Travail : définition, compétences, savoirs, diplômes cités, passerelles vers d'autres métiers, et repérage des métiers de la transition numérique et écologique. Le rattachement à une fiche ROME a été fait manuellement, en cherchant l'appellation la plus proche.</p>
    <h3>6. Diagnostic et score d'employabilité</h3>
    <p>Dans le diagnostic, l'exposition est la moyenne des scores OIT des tâches, pondérée par le temps que la personne y consacre. Score d'employabilité = 45 % × (100 − exposition) + 55 % × compétences de résilience. Les compétences de résilience sont la moyenne pondérée de six axes auto-évalués. Cette formule est propre à ENGINEERSKILLS IA ; elle ne provient pas de l'OIT.</p>
    <h3>7. Formations</h3>
    <p>Le catalogue de formations est indicatif. Les diplômes et certifications cités par les fiches ROME sont affichés sur chaque fiche métier ; le rattachement du catalogue aux certifications enregistrées (RNCP, Répertoire spécifique) est en cours.</p>
    <h3>8. Ce que les scores ne disent pas</h3>
    <p>Les scores mesurent un <strong>potentiel technique</strong>, pas une prévision de pertes d'emplois. L'adoption réelle dépend des coûts, de la réglementation, de l'organisation du travail et des choix des entreprises. Selon l'OIT, la plupart des emplois exposés seront transformés plutôt que supprimés.</p>
    <h3>9. Sources et licences</h3>
    <ul>
      <li>Gmyrek, P., Berg, J., Kamiński, K., Konopczyński, F., Ładna, A., Nafradi, B., Rosłaniec, K., Troszyński, M. (2025). <em>Generative AI and Jobs: A Refined Global Index of Occupational Exposure</em>. ILO Working Paper 140. Genève : Bureau international du Travail. © OIT. <a href="https://doi.org/10.54394/HETP0387" target="_blank" rel="noopener">doi.org/10.54394/HETP0387</a> — licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>. Données : <a href="https://github.com/pgmyrek/2025_GenAI_scores_ISCO08" target="_blank" rel="noopener">dépôt des auteurs</a>.</li>
      <li>France Travail — Répertoire opérationnel des métiers et des emplois (ROME 4.0), version 63, décembre 2026, Licence Ouverte 2.0. <a href="https://www.data.gouv.fr/datasets/repertoire-operationnel-des-metiers-et-des-emplois-rome" target="_blank" rel="noopener">data.gouv.fr</a></li>
      <li>ESCO — classification européenne des aptitudes, compétences, certifications et professions, Commission européenne. <a href="https://esco.ec.europa.eu/fr" target="_blank" rel="noopener">esco.ec.europa.eu</a></li>
    </ul>
    <div class="alerte"><strong>Avertissement (adaptation).</strong> Ce site est une adaptation d'une œuvre protégée par le droit d'auteur de l'Organisation internationale du Travail (OIT). Cette adaptation n'a pas été préparée, revue ni approuvée par l'OIT et ne doit pas être considérée comme une adaptation officielle de l'OIT. L'OIT décline toute responsabilité quant à son contenu et à son exactitude. La responsabilité en incombe uniquement à l'auteur de l'adaptation. Les tâches en français sont une traduction non officielle ; le texte original anglais est affiché sous chaque tâche.</div>
  </div></section>`;
}
function pageMentions() {
  return `<section class="page"><div class="wrap" style="max-width:820px">
    <h2>Mentions légales et données personnelles</h2>
    <h3>Éditeur et directeur de la publication</h3>
    <p>Chadrack NGOMA — site personnel édité à titre non professionnel.<br>
      Contact : <a href="mailto:chadrack.ngoma@viacesi.fr">chadrack.ngoma@viacesi.fr</a></p>
    <p>Pour signaler une erreur ou proposer une amélioration, vous pouvez aussi utiliser le <a href="https://github.com/engineerskills-ia/engineerskills-ia.github.io/issues" target="_blank" rel="noopener">formulaire de signalement sur GitHub</a>.</p>
    <h3>Hébergement</h3>
    <p>GitHub Pages — GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
    <h3>Données personnelles</h3>
    <p>Le diagnostic, l'espace entreprise et l'espace école fonctionnent entièrement dans votre navigateur : vos réponses sont conservées uniquement sur votre appareil et ne sont transmises à personne. Aucun cookie publicitaire ni outil de mesure d'audience n'est utilisé.</p>
    <p>Les demandes d'information saisies depuis une fiche formation restent pour l'instant enregistrées sur votre seul appareil (version de démonstration). Conformément au RGPD, vous pouvez exercer vos droits d'accès, de rectification et de suppression en écrivant à l'adresse de contact ci-dessus.</p>
    <p><button class="btn btn-clair" data-act="effacer-tout">Effacer toutes mes données de cet appareil</button></p>
    <h3>Contenus</h3>
    <p>Les scores et recommandations sont fournis à titre indicatif et ne constituent pas un conseil d'orientation ou de recrutement. Les sources et la méthode sont décrites sur la page <a href="#/methodologie">Méthodologie</a>.</p>
  </div></section>`;
}
function pageIntrouvable() {
  return `<section class="page"><div class="wrap"><h2>Page introuvable</h2><p><a href="#/">Retour à l'accueil</a></p></div></section>`;
}

/* =====================================================================
   NAVIGATION
   ===================================================================== */
let dernierePage = "";
function routeur() {
  if (location.hash !== dernierePage) filtreSecteurNv = "";
  dernierePage = location.hash;
  const brut = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [page, arg] = [brut.split("/")[0], brut.split("/").slice(1).join("/")];
  const pages = {
    "": () => pageAccueil(), observatoire: () => pageObservatoire(arg), metier: () => pageMetier(arg),
    diagnostic: () => pageDiagnostic(arg), entreprise: pageEntreprise, ecole: pageEcole,
    formations: pageFormations, recherche: () => pageRecherche(arg), monde: pageMonde, citp: () => pageCitp(arg),
    metiers: pageMetiers, fiche: () => pageFiche(arg), secteurs: pageSecteurs, secteur: () => pageSecteur(arg),
    orientation: pageOrientation, reconversion: () => pageReconversion(arg), methodologie: pageMethodologie, mentions: pageMentions
  };
  $("#contenu").innerHTML = (pages[page] || pageIntrouvable)();
  const actif = { metier: "metiers", observatoire: "metiers", fiche: "metiers", citp: "metiers", monde: "metiers", secteur: "secteurs" }[page] || page;
  $$("#menu a").forEach((a) => a.classList.toggle("actif", a.dataset.r === actif));
  $("#menu").classList.remove("ouvert"); $("#burger").setAttribute("aria-expanded", "false");
  const titres = { observatoire: "Observatoire", metier: metier(arg)?.n, diagnostic: "Mon diagnostic", entreprise: "Entreprises", ecole: "Écoles", formations: "Formations", recherche: "Recherche", monde: "Observatoire mondial", citp: "Groupe " + arg, metiers: "Répertoire des métiers", fiche: (REP && REP.par[arg] ? REP.par[arg].court : "Fiche " + arg), secteurs: "Secteurs d'activité", secteur: "Secteur", orientation: "S'orienter", reconversion: "Se reconvertir", methodologie: "Méthodologie", mentions: "Mentions légales" };
  document.title = (titres[page] ? titres[page] + " — " : "") + "ENGINEERSKILLS IA";
}
function rendre() { const y = window.scrollY; routeur(); window.scrollTo(0, y); }
function aller(h) { if (location.hash === h) { routeur(); } else { location.hash = h; } window.scrollTo(0, 0); }

/* ---------- Gestion des clics et saisies ---------- */
document.addEventListener("click", (ev) => {
  if (ev.target.closest("[data-fermer]")) { if (ev.target.closest("a")) { fermerModale(); return; } fermerModale(); return; }
  const el = ev.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act, arg = el.dataset.arg;
  if (el.tagName === "A") ev.preventDefault();
  switch (act) {
    case "aller": aller(arg); break;
    case "chercher": aller("#/recherche/" + encodeURIComponent(arg)); break;
    case "formation": ficheFormation(arg); break;
    case "imprimer": window.print(); break;
    case "r-plus": filtresRep.n += 30; rafraichirRep(); break;
    case "r-reset": filtresRep = { q: "", gd: "", sec: "", nv: "", ex: "", tr: "", n: 30 }; rendre(); break;
    case "voir-rep": filtresRep = { q: arg, gd: "", sec: "", nv: "", ex: "", tr: "", n: 30 }; aller("#/metiers"); break;
    case "o-nv": orient.nv = arg; orient.n = 30; memoire.ecrire("orient", orient); rendre(); break;
    case "o-int": { const i = Number(arg); orient.ints = orient.ints.includes(i) ? orient.ints.filter((x) => x !== i) : [...orient.ints, i]; orient.n = 30; memoire.ecrire("orient", orient); rendre(); break; }
    case "o-plus": orient.n += 30; rendre(); break;
    case "o-reset": orient = { nv: "", ints: [], sec: "", pref: "expo", n: 30 }; memoire.ecrire("orient", orient); rendre(); break;
    case "diag-metier": diag.metier = arg; diag.secteur = metier(arg).s; diag.temps = {}; diag.etape = 2; memoire.ecrire("diag", diag); aller("#/diagnostic"); break;
    case "diag-temps": { const [i, k] = arg.split(":").map(Number); diag.temps[i] = k; memoire.ecrire("diag", diag); rendre(); break; }
    case "diag-etape": diag.etape = Number(arg); memoire.ecrire("diag", diag); aller("#/diagnostic"); break;
    case "diag-reset": diag = nouveauDiag(); memoire.ecrire("diag", diag); aller("#/diagnostic"); break;
    case "ent-ajouter": {
      const id = $("#e-met").value, eff = Math.max(1, parseInt($("#e-eff").value, 10) || 1);
      const l = entreprise.lignes.find((x) => x.id === id);
      if (l) l.eff += eff; else entreprise.lignes.push({ id, eff });
      memoire.ecrire("entreprise", entreprise); rendre(); toast("Métier ajouté."); break;
    }
    case "ent-suppr": entreprise.lignes = entreprise.lignes.filter((x) => x.id !== arg); memoire.ecrire("entreprise", entreprise); rendre(); break;
    case "ent-exemple": entreprise = { secteur: "", lignes: EXEMPLE_ENTREPRISE.map((x) => ({ ...x })) }; memoire.ecrire("entreprise", entreprise); rendre(); break;
    case "ent-vider": entreprise = { secteur: "", lignes: [] }; memoire.ecrire("entreprise", entreprise); rendre(); break;
    case "ent-csv": exporterCSV(); break;
    case "effacer-tout":
      try { Object.keys(localStorage).filter((k) => k.startsWith("esk-")).forEach((k) => localStorage.removeItem(k)); } catch { /* ignoré */ }
      diag = null; entreprise = { secteur: "", lignes: [] }; ecole = { secteur: "ing", metiers: null, taches: [] };
      toast("Toutes vos données ont été effacées de cet appareil."); break;
  }
});
document.addEventListener("change", (ev) => {
  const el = ev.target, c = el.dataset.change;
  if (!c) return;
  if (c === "tri") { memoire.ecrire("tri", el.value); rendre(); }
  if (c === "diag-secteur") { diag.secteur = el.value; memoire.ecrire("diag", diag); rendre(); }
  if (c === "ent-secteur") { entreprise.secteur = el.value; memoire.ecrire("entreprise", entreprise); rendre(); }
  if (c === "ecole-secteur") { ecole = { secteur: el.value, metiers: null, taches: [] }; memoire.ecrire("ecole", ecole); rendre(); }
  if (c === "ecole-metier") {
    ecole.metiers = $$('[data-change="ecole-metier"]').filter((x) => x.checked).map((x) => x.value);
    memoire.ecrire("ecole", ecole); rendre();
  }
  if (c === "ecole-tache") {
    ecole.taches = $$('[data-change="ecole-tache"]').filter((x) => x.checked).map((x) => x.value);
    memoire.ecrire("ecole", ecole); rendre();
  }
  if (c === "f-s") { filtresF.s = el.value; rafraichirFormations(); }
  if (c === "m-gg") { filtresMonde.gg = el.value; rafraichirMonde(); }
  if (["r-gd", "r-sec", "r-nv", "r-ex", "r-tr"].includes(c)) { filtresRep[c.slice(2)] = el.value; filtresRep.n = 30; rafraichirRep(); }
  if (c === "s-nv") { filtreSecteurNv = el.value; rendre(); }
  if (c === "o-sec") { orient.sec = el.value; orient.n = 30; memoire.ecrire("orient", orient); rendre(); }
  if (c === "o-pref") { orient.pref = el.value; memoire.ecrire("orient", orient); rendre(); }
  if (c === "rc-moins") { reconv.seulMoins = el.checked; rendre(); }
  if (c === "rc-niveau") { reconv.niveau = el.checked; rendre(); }
  if (c === "m-tri") { filtresMonde.tri = el.value; rafraichirMonde(); }
  if (c === "f-l") { filtresF.l = el.value; rafraichirFormations(); }
});
document.addEventListener("input", (ev) => {
  const el = ev.target, c = el.dataset.input;
  if (c === "diag-axe") { diag.axes[el.dataset.arg] = Number(el.value); $("#val-" + el.dataset.arg).textContent = el.value; memoire.ecrire("diag", diag); }
  if (c === "f-q") { filtresF.q = el.value; rafraichirFormations(); }
  if (c === "m-q") { filtresMonde.q = el.value; rafraichirMonde(); }
  if (c === "r-q") { filtresRep.q = el.value; filtresRep.n = 30; rafraichirRep(); }
  if (c === "rc-q") { reconv.q = el.value; $("#rc-res").innerHTML = listeChoixReconv(rechercherFiches(el.value, 12)); }
});
document.addEventListener("submit", (ev) => {
  const f = ev.target.closest("[data-form]");
  if (!f) return;
  ev.preventDefault();
  if (f.dataset.form === "recherche") { const q = $("input", f).value.trim(); if (q) aller("#/recherche/" + encodeURIComponent(q)); }
  if (f.dataset.form === "demande") envoyerDemande(f);
});
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !$("#modale").hidden) fermerModale(); });
$("#burger").addEventListener("click", () => {
  const ouvert = $("#menu").classList.toggle("ouvert");
  $("#burger").setAttribute("aria-expanded", String(ouvert));
});
window.addEventListener("hashchange", () => { routeur(); window.scrollTo(0, 0); });
routeur();
