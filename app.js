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
const expo = (m) => Math.round(moyenne(m.t.map((t) => t[1])));
const formationsDuSecteur = (sid) => FORMATIONS.filter((f) => f.s.includes("all") || f.s.includes(sid));
const metiersUtilisant = (fid) => METIERS.filter((m) => m.f.includes(fid));

function niveau(score) {
  if (score >= 65) return { cls: "auto", barre: "niv-auto", label: "Automatisable" };
  if (score >= 35) return { cls: "aug", barre: "niv-aug", label: "Augmentée" };
  return { cls: "hum", barre: "niv-hum", label: "Humaine" };
}
function niveauMetier(score) {
  if (score >= 55) return { cls: "auto", barre: "niv-auto", label: "Exposition forte" };
  if (score >= 40) return { cls: "aug", barre: "niv-aug", label: "Exposition moyenne" };
  return { cls: "hum", barre: "niv-hum", label: "Exposition faible" };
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
  const e = expo(m), n = niveauMetier(e);
  const nb = { auto: 0, aug: 0, hum: 0 };
  m.t.forEach((t) => nb[niveau(t[1]).cls]++);
  return `<a class="carte cliquable" href="#/metier/${m.id}" style="text-decoration:none">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <h3>${esc(m.n)}</h3><strong style="font-size:1.4rem;color:var(--encre)">${e}</strong>
    </div>
    <p class="small muted" style="margin:0 0 10px">${esc(secteur(m.s).nom)}</p>
    ${jauge(e, n.barre)}
    <p class="small" style="margin:10px 0 0"><span class="tag ${n.cls}">${n.label}</span>
      <span class="muted">· ${nb.auto} tâche(s) automatisable(s), ${nb.hum} humaine(s)</span></p>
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
  return `<section class="page"><div class="wrap">
    <div class="hero">
      <p class="tag" style="margin-bottom:18px">Observatoire des compétences face à l'IA</p>
      <h1>Quels métiers l'IA transforme-t-elle,<br><span>et comment s'y préparer ?</span></h1>
      <p class="lead">Mesurez l'exposition de chaque métier à l'automatisation, tâche par tâche, et trouvez les formations adaptées à votre secteur. Pour les étudiants, les professionnels, les entreprises et les écoles.</p>
      <form class="recherche" data-form="recherche" role="search">
        ${ico("search")}
        <label for="q" class="sr-only">Rechercher</label>
        <input id="q" type="search" placeholder="Un métier, une tâche, une compétence… ex. maintenance, comptable, BIM" autocomplete="off">
      </form>
      <div class="suggestions">
        ${["Maintenance", "Comptable", "BIM", "Recrutement", "Bilan carbone", "Développeur"].map((s) => `<button data-act="chercher" data-arg="${s}">${s}</button>`).join("")}
      </div>
    </div>

    <div class="grille g3" style="margin-bottom:48px">
      <a class="carte cliquable" href="#/diagnostic" style="text-decoration:none">
        <div class="icone">${ico("user")}</div><h3>Étudiants et professionnels</h3>
        <p class="muted small">Évaluez votre exposition, obtenez votre score d'employabilité et un parcours de formation personnalisé.</p>
        <span class="btn btn-rouge btn-petit">Faire mon diagnostic</span></a>
      <a class="carte cliquable" href="#/entreprise" style="text-decoration:none">
        <div class="icone">${ico("building")}</div><h3>Entreprises</h3>
        <p class="muted small">Cartographiez l'exposition de vos métiers et chiffrez votre plan de formation.</p>
        <span class="btn btn-clair btn-petit">Analyser mes métiers</span></a>
      <a class="carte cliquable" href="#/ecole" style="text-decoration:none">
        <div class="icone">${ico("school")}</div><h3>Écoles et formateurs</h3>
        <p class="muted small">Repérez les parties d'un programme à faire évoluer et les modules à ajouter.</p>
        <span class="btn btn-clair btn-petit">Auditer un programme</span></a>
    </div>

    <div class="grille g4 chiffres" style="margin-bottom:48px">
      <div class="carte"><strong>${SECTEURS.length}</strong><span class="small muted">secteurs d'activité</span></div>
      <div class="carte"><strong>${METIERS.length}</strong><span class="small muted">métiers analysés</span></div>
      <div class="carte"><strong>${METIERS.reduce((n, m) => n + m.t.length, 0)}</strong><span class="small muted">tâches évaluées</span></div>
      <div class="carte"><strong>${FORMATIONS.length}</strong><span class="small muted">formations au catalogue</span></div>
    </div>

    <div class="grille g2">
      <div class="carte"><h3>Métiers les plus exposés</h3>
        ${tries.slice(0, 5).map((m) => ligneClassement(m)).join("")}</div>
      <div class="carte"><h3>Métiers les moins exposés</h3>
        ${tries.slice(-5).reverse().map((m) => ligneClassement(m)).join("")}</div>
    </div>
    <p class="small muted" style="margin-top:14px">Scores indicatifs de 0 à 100. <a href="#/methodologie">Comment sont-ils calculés ?</a></p>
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
function pageMetier(id) {
  const m = metier(id);
  if (!m) return pageIntrouvable();
  const e = expo(m), n = niveauMetier(e), s = secteur(m.s);
  const groupes = { auto: [], aug: [], hum: [] };
  m.t.forEach((t) => groupes[niveau(t[1]).cls].push(t));
  const part = (k) => Math.round((groupes[k].length / m.t.length) * 100);
  const voisins = METIERS.filter((x) => x.s === m.s && x.id !== m.id);
  return `<section class="page"><div class="wrap">
    <p class="fil"><a href="#/observatoire">Observatoire</a> › <a href="#/observatoire/${s.id}">${esc(s.nom)}</a></p>
    <div class="carte" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap;margin-bottom:24px">
      <div class="icone" style="width:64px;height:64px;margin:0">${ico(s.icone)}</div>
      <div style="flex:1;min-width:240px"><h2 style="margin-bottom:6px">${esc(m.n)}</h2>
        <span class="tag ${n.cls}">${n.label}</span> <span class="muted small">· ${esc(s.nom)}</span></div>
      <div style="min-width:200px"><p class="small muted" style="margin:0">Exposition à l'IA</p>
        <div class="score-gros">${e}<span class="small muted">/100</span></div>${jauge(e, n.barre)}</div>
    </div>

    <div class="grille g3" style="margin-bottom:24px">
      <div class="carte-fond"><span class="tag auto">Automatisable</span><div class="score-gros" style="margin-top:10px">${part("auto")} %</div><p class="small muted" style="margin:6px 0 0">des tâches peuvent être largement prises en charge par l'IA.</p></div>
      <div class="carte-fond"><span class="tag aug">Augmentée</span><div class="score-gros" style="margin-top:10px">${part("aug")} %</div><p class="small muted" style="margin:6px 0 0">des tâches restent humaines mais sont accélérées par l'IA.</p></div>
      <div class="carte-fond"><span class="tag hum">Humaine</span><div class="score-gros" style="margin-top:10px">${part("hum")} %</div><p class="small muted" style="margin:6px 0 0">des tâches reposent sur le jugement, la relation ou le geste.</p></div>
    </div>

    <div class="grille g2" style="margin-bottom:32px;align-items:start">
      <div class="carte"><h3>Analyse tâche par tâche</h3>
        ${[...m.t].sort((a, b) => b[1] - a[1]).map((t) => {
          const nv = niveau(t[1]);
          return `<div style="padding:10px 0;border-bottom:1px solid var(--trait)">
            <div style="display:flex;justify-content:space-between;gap:10px"><span>${esc(t[0])}</span><span class="tag ${nv.cls}">${nv.label} · ${t[1]}</span></div>
            <div style="margin-top:6px">${jauge(t[1], nv.barre)}</div></div>`;
        }).join("")}
      </div>
      <div class="carte"><h3>Ce qu'il faut retenir</h3>
        ${groupes.auto.length ? `<p><strong>À réinventer :</strong> ${groupes.auto.map((t) => esc(minus(t[0]))).join(", ")}. Ces tâches vont demander moins de temps : il faut apprendre à les confier à l'IA et à contrôler le résultat.</p>` : ""}
        ${groupes.aug.length ? `<p><strong>À augmenter :</strong> ${groupes.aug.map((t) => esc(minus(t[0]))).join(", ")}. L'IA devient un assistant : la valeur vient de la capacité à bien l'utiliser.</p>` : ""}
        ${groupes.hum.length ? `<p><strong>À valoriser :</strong> ${groupes.hum.map((t) => esc(minus(t[0]))).join(", ")}. Ces compétences humaines prennent de la valeur et différencient le professionnel.</p>` : ""}
        <a class="btn btn-rouge" href="#/diagnostic/${m.id}">Faire mon diagnostic pour ce métier</a>
      </div>
    </div>

    <h3>Formations recommandées</h3>
    <div class="grille g2" style="margin-bottom:32px">${m.f.map((fid) => carteFormation(formation(fid))).join("")}</div>

    ${voisins.length ? `<h3>Autres métiers du secteur</h3><div class="grille g3">${voisins.map(carteMetier).join("")}</div>` : ""}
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
        <p>${r.exposition >= 55 ? "Une grande part de votre temps porte sur des tâches que l'IA peut automatiser. C'est le moment de déplacer votre valeur vers le contrôle, l'analyse et la relation." : r.exposition >= 40 ? "Votre activité mélange tâches automatisables et tâches humaines : l'enjeu est d'apprendre à travailler avec l'IA pour gagner du temps." : "Votre activité repose surtout sur des tâches humaines. L'IA peut néanmoins vous faire gagner du temps sur les tâches annexes."}</p>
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
    <p class="small muted" style="margin-top:16px">Score = 45 % × (100 − exposition) + 55 % × compétences de résilience. Résultat indicatif : <a href="#/methodologie">voir la méthode</a>.</p>`;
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
  const effExpose = lignes.filter((l) => l.e >= 55).reduce((n, l) => n + l.eff, 0);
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
      <div class="carte"><p class="small muted" style="margin:0">Salariés en métier fortement exposé</p><div class="score-gros">${a.effExpose}</div><p class="small muted" style="margin:0">soit ${Math.round((a.effExpose / a.effTot) * 100)} % de l'effectif</p></div>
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
  const partAuto = cochees.length ? Math.round((cochees.filter((t) => t[1] >= 65).length / cochees.length) * 100) : 0;
  const humainesManquantes = taches.filter((t) => t[1] < 35 && !ecole.taches.includes(t[0]));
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
          ${cochees.length ? `<p class="small muted" style="margin:0">Part du programme centrée sur des tâches automatisables</p>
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
    metiers: METIERS.filter((m) => ok(m.n + " " + secteur(m.s).nom + " " + m.t.map((t) => t[0]).join(" "))),
    formations: FORMATIONS.filter((f) => ok(f.n + " " + f.o + " " + f.p.join(" ")))
  };
}
function pageRecherche(q) {
  const r = rechercher(q);
  const total = r.secteurs.length + r.metiers.length + r.formations.length;
  return `<section class="page"><div class="wrap">
    <form class="recherche" data-form="recherche" role="search" style="margin:0 0 28px">
      ${ico("search")}<label for="q" class="sr-only">Rechercher</label>
      <input id="q" type="search" value="${esc(q)}" autocomplete="off"></form>
    <h2>${total} résultat(s) pour « ${esc(q)} »</h2>
    ${r.secteurs.length ? `<h3 style="margin-top:24px">Secteurs</h3><div class="choix">${r.secteurs.map((s) => `<button data-act="aller" data-arg="#/observatoire/${s.id}">${esc(s.nom)}</button>`).join("")}</div>` : ""}
    ${r.metiers.length ? `<h3 style="margin-top:24px">Métiers</h3><div class="grille g3">${r.metiers.map(carteMetier).join("")}</div>` : ""}
    ${r.formations.length ? `<h3 style="margin-top:24px">Formations</h3><div class="grille g3">${r.formations.map((f) => carteFormation(f)).join("")}</div>` : ""}
    ${total ? "" : `<p class="muted">Aucun résultat. Essayez un mot plus simple (ex. « maintenance », « chiffrage », « données ») ou parcourez l'<a href="#/observatoire">observatoire</a>.</p>`}
  </div></section>`;
}

/* ---------- Pages d'information ---------- */
function pageMethodologie() {
  return `<section class="page"><div class="wrap" style="max-width:820px">
    <h2>Méthodologie et sources</h2>
    <div class="alerte" style="margin-bottom:22px">Version de démonstration : les scores d'exposition ont été estimés pour illustrer la méthode. Ils doivent être validés avec les sources ci-dessous avant tout usage réel.</div>
    <h3>1. Une analyse par tâche, pas par métier</h3>
    <p>Un métier n'est presque jamais remplacé en bloc : ce sont ses tâches qui évoluent. Chaque métier est donc décomposé en tâches principales, et chaque tâche reçoit un score d'exposition à l'IA de 0 à 100.</p>
    <table style="margin-bottom:20px"><thead><tr><th>Score</th><th>Catégorie</th><th>Signification</th></tr></thead><tbody>
      <tr><td>65 à 100</td><td><span class="tag auto">Automatisable</span></td><td>L'IA peut réaliser l'essentiel de la tâche ; l'humain contrôle.</td></tr>
      <tr><td>35 à 64</td><td><span class="tag aug">Augmentée</span></td><td>L'humain reste aux commandes, l'IA accélère ou assiste.</td></tr>
      <tr><td>0 à 34</td><td><span class="tag hum">Humaine</span></td><td>Jugement, responsabilité, relation ou geste technique.</td></tr></tbody></table>
    <h3>2. Exposition d'un métier</h3>
    <p>C'est la moyenne des scores de ses tâches. Dans le diagnostic individuel, cette moyenne est pondérée par le temps que la personne consacre réellement à chaque tâche.</p>
    <h3>3. Score d'employabilité</h3>
    <p>Score = 45 % × (100 − exposition des tâches) + 55 % × compétences de résilience. Les compétences de résilience sont la moyenne pondérée des six axes auto-évalués, avec un poids plus fort pour l'esprit critique, l'adaptabilité, la maîtrise de l'IA et le relationnel.</p>
    <h3>4. Recommandations de formation</h3>
    <p>Chaque formation est rattachée aux métiers pour lesquels elle est pertinente et aux axes de compétences qu'elle développe. Le parcours proposé combine les formations du métier et celles qui comblent les écarts entre le niveau déclaré et le niveau visé (4/5).</p>
    <h3>5. Sources à mobiliser pour la version réelle</h3>
    <ul>
      <li>Fiches métiers ROME de France Travail, pour la liste des activités de chaque métier.</li>
      <li>Études de l'OPIIEC sur l'impact de l'IA dans les métiers du numérique, de l'ingénierie et du conseil.</li>
      <li>Travaux de l'OCDE et de l'Organisation internationale du travail sur l'exposition des professions à l'IA générative.</li>
      <li>Référentiels de la CTI et des écoles pour les compétences d'ingénieur.</li>
      <li>Retours d'entreprises partenaires et d'experts métier pour ajuster les scores.</li>
    </ul>
    <h3>6. Limites</h3>
    <p>Les scores décrivent un potentiel technique, pas une prévision d'emploi : l'adoption réelle dépend des coûts, de la réglementation, de l'organisation et de l'acceptation par les équipes.</p>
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
function routeur() {
  const brut = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [page, arg] = [brut.split("/")[0], brut.split("/").slice(1).join("/")];
  const pages = {
    "": () => pageAccueil(), observatoire: () => pageObservatoire(arg), metier: () => pageMetier(arg),
    diagnostic: () => pageDiagnostic(arg), entreprise: pageEntreprise, ecole: pageEcole,
    formations: pageFormations, recherche: () => pageRecherche(arg), methodologie: pageMethodologie, mentions: pageMentions
  };
  $("#contenu").innerHTML = (pages[page] || pageIntrouvable)();
  const actif = page === "metier" ? "observatoire" : page;
  $$("#menu a").forEach((a) => a.classList.toggle("actif", a.dataset.r === actif));
  $("#menu").classList.remove("ouvert"); $("#burger").setAttribute("aria-expanded", "false");
  const titres = { observatoire: "Observatoire", metier: metier(arg)?.n, diagnostic: "Mon diagnostic", entreprise: "Entreprises", ecole: "Écoles", formations: "Formations", recherche: "Recherche", methodologie: "Méthodologie", mentions: "Mentions légales" };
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
  if (c === "f-l") { filtresF.l = el.value; rafraichirFormations(); }
});
document.addEventListener("input", (ev) => {
  const el = ev.target, c = el.dataset.input;
  if (c === "diag-axe") { diag.axes[el.dataset.arg] = Number(el.value); $("#val-" + el.dataset.arg).textContent = el.value; memoire.ecrire("diag", diag); }
  if (c === "f-q") { filtresF.q = el.value; rafraichirFormations(); }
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
