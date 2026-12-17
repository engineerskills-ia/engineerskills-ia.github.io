/* =====================================================================
   ENGINEERSKILLS IA — RÉPERTOIRE DES MÉTIERS DE FRANCE
   Répertoire complet (ROME 4.0, France Travail), orientation,
   reconversion et secteurs d'activité.
   Données : repertoire.json (index) et fiches/<lettre>.json (détails),
   générés à partir du ROME 4.0 et de l'indice OIT 2025.
   ===================================================================== */

const NIVEAUX = {
  "-1": "Non précisé", 0: "Sans diplôme exigé", 3: "CAP / BEP", 4: "Bac", 5: "Bac+2",
  6: "Bac+3 / Bac+4", 7: "Bac+5", 8: "Doctorat"
};
const NIVEAUX_ORDRE = [0, 3, 4, 5, 6, 7, 8];
const TRANSITION_ECO = { 1: "Emploi stratégique pour la transition écologique", 2: "Emploi vert", 3: "Emploi brun" };
const EXPO_FILTRES = {
  fort: { label: "Exposition forte ou significative", g: ["G4", "G3"] },
  modere: { label: "Exposition modérée ou contrastée", g: ["G2", "G1"] },
  faible: { label: "Exposition minimale ou nulle", g: ["MIN", "NON"] }
};

let REP = null, chargementRep = null;
const DETAILS = {};

function chargerRep() {
  if (REP) return Promise.resolve(REP);
  if (!chargementRep) chargementRep = fetch("repertoire.json?v=1").then((r) => r.json()).then((d) => {
    const liste = d.f.map((x) => ({
      c: x[0], i: x[1], dom: x[2], nv: x[3], isco: x[4], m: x[5], g: x[6], tn: !!x[7], te: x[8],
      sec: x[9], int: x[10], ap: x[11], mob: x[12], sim: x[13], esco: x[14]
    }));
    liste.forEach((o) => { o.court = o.i.replace(/\s*\/\s*[^ ]+/g, ""); o.cherche = norm(o.i + " " + o.ap + " " + o.c); });
    REP = { ...d, liste, par: Object.fromEntries(liste.map((o) => [o.c, o])) };
    REP.secParId = Object.fromEntries(d.secteurs.map((s) => [s.id, s]));
    return REP;
  });
  return chargementRep;
}
function chargerDetail(code) {
  const g = code[0];
  if (DETAILS[g]) return Promise.resolve(DETAILS[g][code]);
  return fetch(`fiches/${g}.json?v=1`).then((r) => r.json()).then((d) => { DETAILS[g] = d; return d[code]; });
}
/* Affiche « chargement » puis relance l'affichage une fois les données prêtes */
function attendre(promesse, prefixe) {
  promesse.then(() => { if (location.hash.startsWith(prefixe)) rendre(); })
    .catch(() => toast("Chargement impossible. Vérifiez votre connexion."));
  return `<section class="page"><div class="wrap"><p class="muted">Chargement des données…</p></div></section>`;
}
const metier54 = (code) => METIERS.find((m) => m.rome === code);
const nomCourt = (code) => (REP && REP.par[code] ? REP.par[code].court : code);

function tagNiveau(nv) { return `<span class="tag">${esc(NIVEAUX[nv] ?? NIVEAUX[-1])}</span>`; }
function tagsTransition(o) {
  return [o.tn ? `<span class="tag">Transition numérique</span>` : "", o.te ? `<span class="tag hum">${o.te === 3 ? "Emploi brun" : o.te === 2 ? "Emploi vert" : "Transition écologique"}</span>` : ""].join(" ");
}
function carteFiche(o, extra = "") {
  const gr = gradient(o.g);
  return `<a class="carte cliquable" href="#/fiche/${o.c}" style="text-decoration:none">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <h3 style="font-size:1rem;margin:0">${esc(o.court)}</h3>
      <strong style="font-size:1.25rem;color:var(--encre)" title="Exposition à l'IA générative (OIT)">${o.m ?? "–"}</strong></div>
    <p class="small muted" style="margin:4px 0 10px">${o.c} · ${esc(REP.domaines[o.dom] || "")}</p>
    ${o.m != null ? jauge(o.m, barreDe(gr.cls)) : ""}
    <p class="small" style="margin:10px 0 0;display:flex;flex-wrap:wrap;gap:4px">${tagNiveau(o.nv)} ${o.m != null ? `<span class="tag ${gr.cls}">${gr.label}</span>` : ""} ${tagsTransition(o)}</p>
    ${extra}</a>`;
}
function rechercherFiches(q, limite = 12) {
  const mots = norm(q).split(/\s+/).filter((w) => w.length > 1);
  if (!mots.length) return [];
  const r = REP.liste.filter((o) => mots.every((w) => o.cherche.includes(w)));
  const nq = norm(q);
  r.sort((a, b) => (norm(b.court).startsWith(nq) - norm(a.court).startsWith(nq)) || (norm(b.court).includes(nq) - norm(a.court).includes(nq)) || a.court.localeCompare(b.court));
  return r.slice(0, limite);
}

/* ---------- Répertoire des métiers ---------- */
let filtresRep = { q: "", gd: "", sec: "", nv: "", ex: "", tr: "", n: 30 };
function listeRep() {
  const f = filtresRep, mots = norm(f.q).split(/\s+/).filter((w) => w.length > 1);
  return REP.liste.filter((o) =>
    (!f.gd || o.c[0] === f.gd) &&
    (!f.sec || o.sec.includes(Number(f.sec))) &&
    (f.nv === "" || String(o.nv) === f.nv) &&
    (!f.ex || EXPO_FILTRES[f.ex].g.includes(o.g)) &&
    (!f.tr || (f.tr === "num" ? o.tn : o.te === 1 || o.te === 2)) &&
    (!mots.length || mots.every((w) => o.cherche.includes(w)))
  ).sort((a, b) => a.court.localeCompare(b.court));
}
function pageMetiers() {
  if (!REP) return attendre(chargerRep(), "#/metiers");
  const l = listeRep(), f = filtresRep;
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Répertoire des métiers</h2>
      <p class="muted">Les ${REP.liste.length.toLocaleString("fr-FR")} fiches métiers du répertoire officiel français (ROME 4.0, France Travail), avec le niveau d'accès, les secteurs d'activité et l'exposition à l'IA générative mesurée par l'OIT.</p></div>
    <div class="carte" style="margin-bottom:20px"><div class="grille" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
      <div style="grid-column:1/-1"><label for="r-q">Rechercher un métier</label><input id="r-q" type="search" value="${esc(f.q)}" data-input="r-q" placeholder="ex. soudeur, data, infirmier, conducteur de travaux…"></div>
      <div><label for="r-gd">Domaine</label><select id="r-gd" data-change="r-gd"><option value="">Tous les domaines</option>${Object.entries(REP.grands).map(([k, v]) => `<option value="${k}" ${k === f.gd ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></div>
      <div><label for="r-sec">Secteur d'activité</label><select id="r-sec" data-change="r-sec"><option value="">Tous les secteurs</option>${REP.secteurs.map((s) => `<option value="${s.id}" ${String(s.id) === f.sec ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select></div>
      <div><label for="r-nv">Niveau d'accès</label><select id="r-nv" data-change="r-nv"><option value="">Tous les niveaux</option>${[...NIVEAUX_ORDRE, -1].map((n) => `<option value="${n}" ${String(n) === f.nv ? "selected" : ""}>${NIVEAUX[n]}</option>`).join("")}</select></div>
      <div><label for="r-ex">Exposition à l'IA</label><select id="r-ex" data-change="r-ex"><option value="">Toutes</option>${Object.entries(EXPO_FILTRES).map(([k, v]) => `<option value="${k}" ${k === f.ex ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
      <div><label for="r-tr">Transitions</label><select id="r-tr" data-change="r-tr"><option value="">Tous les métiers</option><option value="num" ${f.tr === "num" ? "selected" : ""}>Transition numérique</option><option value="eco" ${f.tr === "eco" ? "selected" : ""}>Transition écologique</option></select></div>
    </div>
    <p class="small" style="margin:12px 0 0"><button class="btn btn-clair btn-petit" data-act="r-reset">Effacer les filtres</button></p></div>
    <p id="r-compte"><strong>${l.length.toLocaleString("fr-FR")}</strong> métier(s)</p>
    <div class="grille g3" id="r-liste">${l.slice(0, f.n).map((o) => carteFiche(o)).join("")}</div>
    <p style="text-align:center;margin-top:20px" id="r-plus">${l.length > f.n ? `<button class="btn btn-clair" data-act="r-plus">Afficher plus (${(l.length - f.n).toLocaleString("fr-FR")} restants)</button>` : ""}</p>
    ${sourcesRepertoire()}
  </div></section>`;
}
function rafraichirRep() {
  const l = listeRep(), f = filtresRep;
  $("#r-compte").innerHTML = `<strong>${l.length.toLocaleString("fr-FR")}</strong> métier(s)`;
  $("#r-liste").innerHTML = l.slice(0, f.n).map((o) => carteFiche(o)).join("");
  $("#r-plus").innerHTML = l.length > f.n ? `<button class="btn btn-clair" data-act="r-plus">Afficher plus (${(l.length - f.n).toLocaleString("fr-FR")} restants)</button>` : "";
}
function sourcesRepertoire() {
  return `<div class="carte-fond small" style="margin-top:28px"><strong>Sources.</strong> Fiches métiers : ROME 4.0, France Travail, version 63 (décembre 2026), Licence Ouverte 2.0. Exposition à l'IA : ${SOURCE_OIT}, au niveau du groupe international CITP-08 rattaché à chaque fiche. Niveau d'accès déduit automatiquement du texte « accès au métier » de la fiche ROME. <a href="#/methodologie">Méthodologie</a></div>`;
}

/* ---------- Fiche métier complète ---------- */
function pageFiche(code) {
  if (!REP) return attendre(chargerRep(), "#/fiche");
  const o = REP.par[code];
  if (!o) return pageIntrouvable();
  const g = code[0];
  if (!DETAILS[g]) return attendre(chargerDetail(code), "#/fiche");
  if (!MONDE) return attendre(chargerMonde(), "#/fiche");
  const d = DETAILS[g][code], gr = gradient(o.g), occ = MONDE.find((x) => x.c === o.isco), m54 = metier54(code);
  const passerelles = [...new Set([...o.mob, ...o.sim.map((s) => s[0])])].filter((c) => REP.par[c]).slice(0, 9);
  const formations = m54 ? m54.f : (o.m >= 50 ? ["T1", "T4", "T2", "T3"] : o.m >= 40 ? ["T1", "T2", "T8"] : ["T1", "T8", "T9"]);
  const titreBloc = (t) => `<h4 class="small" style="text-transform:uppercase;letter-spacing:.04em;color:var(--gris);margin:18px 0 8px">${t}</h4>`;
  return `<section class="page"><div class="wrap">
    <p class="fil"><a href="#/metiers">Répertoire des métiers</a> › ${esc(REP.grands[g] || "")} › ${esc(REP.domaines[o.dom] || "")}</p>
    <div class="carte" style="margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;align-items:flex-start">
        <div style="flex:1;min-width:260px"><p class="small muted" style="margin:0 0 4px">Fiche ROME ${o.c}</p>
          <h2 style="margin-bottom:8px">${esc(o.i)}</h2>
          <p style="margin:0;display:flex;flex-wrap:wrap;gap:4px">${tagNiveau(o.nv)} ${tagsTransition(o)} ${d.reg ? `<span class="tag">Métier réglementé</span>` : ""} ${d.cad ? `<span class="tag">Statut cadre</span>` : ""}</p></div>
        <div style="min-width:220px"><p class="small muted" style="margin:0">Exposition à l'IA générative (OIT)</p>
          <div class="score-gros">${o.m ?? "–"}<span class="small muted">/100</span></div>${o.m != null ? jauge(o.m, barreDe(gr.cls)) : ""}
          <p class="small" style="margin:8px 0 0"><span class="tag ${gr.cls}">${gr.label}</span></p></div>
      </div>
      <p style="margin:16px 0 0">${esc(d.d)}</p>
      <p class="small" style="margin:14px 0 0;display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-clair btn-petit" href="https://candidat.francetravail.fr/offres/recherche?rome=${o.c}" target="_blank" rel="noopener">Offres d'emploi (France Travail)</a>
        <a class="btn btn-clair btn-petit" href="#/reconversion/${o.c}">Explorer les reconversions depuis ce métier</a>
        ${m54 ? `<a class="btn btn-rouge btn-petit" href="#/metier/${m54.id}">Analyse détaillée et diagnostic</a>` : ""}</p>
    </div>

    <div class="grille g2" style="align-items:start;margin-bottom:20px">
      <div class="carte"><h3>Accès au métier</h3>
        <p><strong>Niveau d'accès indicatif :</strong> ${esc(NIVEAUX[o.nv] ?? NIVEAUX[-1])}</p>
        <p class="small">${esc(d.acc || "Non renseigné.")}</p>
        ${d.cert.length ? titreBloc("Diplômes et certifications cités") + `<ul class="small" style="padding-left:18px;margin:0">${d.cert.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
        ${titreBloc("Secteurs d'activité")}<p class="small" style="margin:0">${o.sec.map((s) => `<a href="#/secteur/${s}">${esc(REP.secParId[s] ? REP.secParId[s].n : s)}</a>`).join(" · ") || "—"}</p>
        ${o.int.length ? titreBloc("Centres d'intérêt") + `<p class="small" style="margin:0">${o.int.map((i) => esc(REP.interets[i].n)).join(" · ")}</p>` : ""}
      </div>
      <div class="carte"><h3>Compétences</h3>
        ${titreBloc("Savoir-faire principaux")}<ul class="small" style="padding-left:18px;margin:0">${d.sf.map((x) => `<li style="margin-bottom:3px">${esc(x)}</li>`).join("")}</ul>
        ${d.nsf > d.sf.length ? `<p class="small muted">+ ${d.nsf - d.sf.length} autres savoir-faire dans la fiche ROME.</p>` : ""}
        ${d.sv.length ? titreBloc("Savoirs") + `<p class="small" style="margin:0">${d.sv.map(esc).join(" · ")}</p>` : ""}
        ${d.se.length ? titreBloc("Savoir-être professionnels") + `<p class="small" style="margin:0">${d.se.map(esc).join(" · ")}</p>` : ""}
        ${d.ctx.length ? titreBloc("Contexte de travail") + `<p class="small" style="margin:0">${d.ctx.map(esc).join(" · ")}</p>` : ""}
      </div>
    </div>

    ${occ ? `<div class="carte" style="margin-bottom:20px"><h3>L'IA générative et ce métier</h3>
      <p class="small muted">Groupe international rattaché : <a href="#/citp/${occ.c}">CITP-08 ${occ.c} — ${esc(occ.fr)}</a> · correspondance ${m54 ? "vérifiée manuellement" : o.esco ? "automatique, à partir de la classification européenne ESCO" : "approchée, à partir des métiers du même domaine"}.</p>
      <p>${gr.desc}</p>
      ${blocTaches(occ.t.slice().sort((a, b) => b[1] - a[1]).slice(0, 6), false)}
      <p class="small" style="margin:12px 0 0"><a href="#/citp/${occ.c}">Voir les ${occ.t.length} tâches du groupe</a></p></div>` : ""}

    ${passerelles.length ? `<h3>Passerelles et métiers proches</h3>
      <p class="small muted">Mobilités proposées par France Travail et métiers partageant des compétences.</p>
      <div class="grille g3" style="margin-bottom:24px">${passerelles.map((c) => carteFiche(REP.par[c], o.mob.includes(c) ? `<p class="small" style="margin:8px 0 0"><span class="tag">Passerelle France Travail</span></p>` : "")).join("")}</div>` : ""}

    <h3>Formations pour s'adapter à l'IA</h3>
    <p class="small muted">${m54 ? "Sélection adaptée à ce métier." : "Formations transversales recommandées selon le niveau d'exposition du métier."} Catalogue indicatif ENGINEERSKILLS IA.</p>
    <div class="grille g2">${formations.map((f) => carteFormation(formation(f))).join("")}</div>
    ${sourcesRepertoire()}
  </div></section>`;
}

/* ---------- Secteurs d'activité ---------- */
function statsSecteur(id) {
  const l = REP.liste.filter((o) => o.sec.includes(id));
  const avec = l.filter((o) => o.m != null);
  return { l, n: l.length, moy: avec.length ? Math.round(moyenne(avec.map((o) => o.m))) : 0, expo: avec.filter((o) => o.m >= 50).length };
}
function pageSecteurs() {
  if (!REP) return attendre(chargerRep(), "#/secteurs");
  const cartes = REP.secteurs.map((s) => ({ s, st: statsSecteur(s.id) })).sort((a, b) => b.st.moy - a.st.moy);
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>Secteurs d'activité</h2>
      <p class="muted">Pour chaque secteur, les métiers qui le composent et leur exposition moyenne à l'IA générative. Un point d'entrée pour les entreprises, les branches professionnelles et les conseillers.</p></div>
    <div class="grille g3">${cartes.map(({ s, st }) => `<a class="carte cliquable" href="#/secteur/${s.id}" style="text-decoration:none">
      <div style="display:flex;justify-content:space-between;gap:10px"><h3 style="font-size:1rem">${esc(s.n)}</h3><strong style="font-size:1.25rem;color:var(--encre)">${st.moy}</strong></div>
      <p class="small muted" style="margin:0 0 10px">${st.n} métiers · exposition moyenne</p>
      ${jauge(st.moy, barreDe(niveauMetier(st.moy).cls))}
      <p class="small muted" style="margin:10px 0 0">${st.expo} métier(s) avec un score ≥ 50</p></a>`).join("")}</div>
    ${sourcesRepertoire()}
  </div></section>`;
}
let filtreSecteurNv = "";
function pageSecteur(id) {
  if (!REP) return attendre(chargerRep(), "#/secteur");
  const s = REP.secParId[Number(id)];
  if (!s) return pageIntrouvable();
  const st = statsSecteur(s.id);
  const parNiveau = [...NIVEAUX_ORDRE, -1].map((n) => ({ n, c: st.l.filter((o) => o.nv === n).length })).filter((x) => x.c);
  const parExpo = Object.entries(EXPO_FILTRES).map(([k, v]) => ({ k, v, c: st.l.filter((o) => v.g.includes(o.g)).length }));
  const liste = st.l.filter((o) => filtreSecteurNv === "" || String(o.nv) === filtreSecteurNv).sort((a, b) => (b.m ?? -1) - (a.m ?? -1));
  const max = Math.max(...parNiveau.map((x) => x.c));
  return `<section class="page"><div class="wrap">
    <p class="fil"><a href="#/secteurs">Secteurs d'activité</a></p>
    <div class="entete-page"><h2>${esc(s.n)}</h2><p class="muted">${esc(s.d)}</p></div>
    <div class="grille g3" style="margin-bottom:20px">
      <div class="carte"><p class="small muted" style="margin:0">Métiers du secteur</p><div class="score-gros">${st.n}</div></div>
      <div class="carte"><p class="small muted" style="margin:0">Exposition moyenne à l'IA</p><div class="score-gros">${st.moy}<span class="small muted">/100</span></div>${jauge(st.moy, barreDe(niveauMetier(st.moy).cls))}</div>
      <div class="carte"><p class="small muted" style="margin:0">Métiers avec un score ≥ 50</p><div class="score-gros">${st.expo}</div><p class="small muted" style="margin:0">soit ${st.n ? Math.round((st.expo / st.n) * 100) : 0} % des métiers</p></div>
    </div>
    <div class="grille g2" style="margin-bottom:24px;align-items:start">
      <div class="carte"><h3>Niveau d'accès des métiers</h3>
        ${parNiveau.map((x) => `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><span class="small" style="width:130px">${NIVEAUX[x.n]}</span><div style="flex:1">${jauge(Math.round((x.c / max) * 100), "niv-hum")}</div><span class="small" style="width:30px;text-align:right">${x.c}</span></div>`).join("")}</div>
      <div class="carte"><h3>Exposition à l'IA générative</h3>
        ${parExpo.map((x) => `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><span class="small" style="width:210px">${x.v.label}</span><div style="flex:1">${jauge(st.n ? Math.round((x.c / st.n) * 100) : 0, x.k === "fort" ? "niv-auto" : x.k === "modere" ? "niv-aug" : "niv-hum")}</div><span class="small" style="width:30px;text-align:right">${x.c}</span></div>`).join("")}
        <p class="small" style="margin-top:14px"><a href="#/entreprise">Évaluer les effectifs de mon entreprise</a></p></div>
    </div>
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:end;margin-bottom:14px">
      <h3 style="margin:0">Les métiers, du plus au moins exposé</h3>
      <label style="margin:0;display:flex;gap:8px;align-items:center">Niveau <select data-change="s-nv" style="width:auto"><option value="">Tous</option>${parNiveau.map((x) => `<option value="${x.n}" ${String(x.n) === filtreSecteurNv ? "selected" : ""}>${NIVEAUX[x.n]}</option>`).join("")}</select></label>
    </div>
    <div class="grille g3">${liste.map((o) => carteFiche(o)).join("")}</div>
    ${sourcesRepertoire()}
  </div></section>`;
}

/* ---------- S'orienter (élèves, étudiants, écoles) ---------- */
let orient = null;
function resultatsOrientation() {
  if (!orient) orient = memoire.lire("orient", { nv: "", ints: [], sec: "", pref: "expo", n: 30 });
  const o = orient;
  let l = REP.liste.filter((x) =>
    (o.nv === "" || String(x.nv) === o.nv) &&
    (!o.sec || x.sec.includes(Number(o.sec))) &&
    (!o.ints.length || x.int.some((i) => o.ints.includes(i))));
  const pertinence = (x) => x.int.filter((i) => o.ints.includes(i)).length;
  const cle = o.pref === "eco" ? (x) => -(x.te === 1 || x.te === 2 ? 1 : 0) : o.pref === "num" ? (x) => -(x.tn ? 1 : 0) : (x) => x.m ?? 100;
  l.sort((a, b) => (pertinence(b) - pertinence(a)) || (cle(a) - cle(b)) || ((a.m ?? 100) - (b.m ?? 100)));
  return l;
}
function pageOrientation() {
  if (!REP) return attendre(chargerRep(), "#/orientation");
  const l = resultatsOrientation(), o = orient;
  return `<section class="page"><div class="wrap">
    <div class="entete-page"><h2>S'orienter</h2>
      <p class="muted">Pour les élèves, les étudiants et celles et ceux qui les accompagnent : trouvez les métiers qui correspondent à vos centres d'intérêt et à votre niveau d'études, en tenant compte de leur évolution face à l'IA.</p></div>
    <div class="carte" style="margin-bottom:20px">
      <label>1. Niveau d'études visé</label>
      <div class="choix" style="margin-bottom:18px"><button class="${o.nv === "" ? "on" : ""}" data-act="o-nv" data-arg="">Tous</button>${NIVEAUX_ORDRE.map((n) => `<button class="${String(n) === o.nv ? "on" : ""}" data-act="o-nv" data-arg="${n}">${NIVEAUX[n]}</button>`).join("")}</div>
      <label>2. Ce qui vous attire (plusieurs choix possibles)</label>
      <div class="choix" style="margin-bottom:18px">${REP.interets.map((i) => `<button class="${o.ints.includes(i.id) ? "on" : ""}" data-act="o-int" data-arg="${i.id}" title="${esc(i.d)}">${esc(i.n.replace(/^J'ai envie de |^Je veux |^J'aime /, ""))}</button>`).join("")}</div>
      <div class="grille g2">
        <div><label for="o-sec">3. Un secteur en particulier ? (facultatif)</label><select id="o-sec" data-change="o-sec"><option value="">Tous les secteurs</option>${REP.secteurs.map((s) => `<option value="${s.id}" ${String(s.id) === o.sec ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select></div>
        <div><label for="o-pref">4. Mettre en avant</label><select id="o-pref" data-change="o-pref">
          <option value="expo" ${o.pref === "expo" ? "selected" : ""}>Les métiers les moins exposés à l'IA</option>
          <option value="eco" ${o.pref === "eco" ? "selected" : ""}>Les métiers de la transition écologique</option>
          <option value="num" ${o.pref === "num" ? "selected" : ""}>Les métiers de la transition numérique</option></select></div>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap" class="no-print">
      <p style="margin:0"><strong>${l.length.toLocaleString("fr-FR")}</strong> métier(s) correspondent</p>
      <span><button class="btn btn-clair btn-petit" data-act="imprimer">Imprimer la sélection</button> <button class="btn btn-clair btn-petit" data-act="o-reset">Recommencer</button></span>
    </div>
    <div class="grille g3" style="margin-top:14px">${l.slice(0, o.n).map((x) => carteFiche(x)).join("")}</div>
    <p style="text-align:center;margin-top:20px" class="no-print">${l.length > o.n ? `<button class="btn btn-clair" data-act="o-plus">Afficher plus (${(l.length - o.n).toLocaleString("fr-FR")} restants)</button>` : ""}</p>
    <div class="carte-fond" style="margin-top:24px"><p style="margin:0"><strong>Pour les enseignants et conseillers :</strong> la sélection s'imprime ou s'enregistre en PDF. Pour aller plus loin, l'<a href="#/ecole">espace écoles</a> aide à repérer les parties d'un programme à faire évoluer.</p></div>
    ${sourcesRepertoire()}
  </div></section>`;
}

/* ---------- Se reconvertir ---------- */
let reconv = { q: "", seulMoins: true, niveau: false };
function pageReconversion(code) {
  if (!REP) return attendre(chargerRep(), "#/reconversion");
  const cur = code ? REP.par[code] : null;
  if (!cur) {
    const r = reconv.q ? rechercherFiches(reconv.q, 12) : [];
    return `<section class="page"><div class="wrap" style="max-width:900px">
      <div class="entete-page"><h2>Se reconvertir</h2>
        <p class="muted">Indiquez votre métier actuel : la plateforme propose des passerelles réalistes, en s'appuyant sur les mobilités recommandées par France Travail et sur les compétences que vous possédez déjà, et compare leur exposition à l'IA.</p></div>
      <div class="carte"><label for="rc-q">Votre métier actuel</label>
        <input id="rc-q" type="search" value="${esc(reconv.q)}" data-input="rc-q" placeholder="ex. comptable, secrétaire, technicien de maintenance…" autocomplete="off">
        <div id="rc-res" style="margin-top:12px">${listeChoixReconv(r)}</div></div>
      ${sourcesRepertoire()}
    </div></section>`;
  }
  const cand = [...new Set([...cur.mob, ...cur.sim.map((s) => s[0])])].filter((c) => REP.par[c]).map((c) => {
    const o = REP.par[c], s = cur.sim.find((x) => x[0] === c);
    return { o, ft: cur.mob.includes(c), proche: s ? Math.round(s[1] * 100) : null, delta: (o.m ?? 0) - (cur.m ?? 0) };
  });
  /* Élargir avec les passerelles des passerelles si la liste est courte */
  if (cand.length < 10) {
    cur.mob.forEach((c) => (REP.par[c] ? REP.par[c].mob : []).forEach((c2) => {
      if (c2 !== cur.c && REP.par[c2] && !cand.some((x) => x.o.c === c2)) cand.push({ o: REP.par[c2], ft: false, second: true, proche: null, delta: (REP.par[c2].m ?? 0) - (cur.m ?? 0) });
    }));
  }
  let l = cand.filter((x) => (!reconv.seulMoins || x.delta <= 0) && (!reconv.niveau || cur.nv < 0 || x.o.nv <= cur.nv));
  l.sort((a, b) => (b.ft - a.ft) || (a.delta - b.delta) || ((b.proche || 0) - (a.proche || 0)));
  const gr = gradient(cur.g);
  return `<section class="page"><div class="wrap">
    <p class="fil"><a href="#/reconversion" data-act="rc-change">Se reconvertir</a></p>
    <div class="carte" style="margin-bottom:20px;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;align-items:center">
      <div><p class="small muted" style="margin:0">Votre métier actuel · ROME ${cur.c}</p><h2 style="margin:4px 0 8px">${esc(cur.court)}</h2>
        <p style="margin:0">${tagNiveau(cur.nv)} <span class="tag ${gr.cls}">${gr.label}</span></p></div>
      <div style="min-width:200px"><p class="small muted" style="margin:0">Exposition à l'IA générative</p><div class="score-gros">${cur.m ?? "–"}<span class="small muted">/100</span></div>${cur.m != null ? jauge(cur.m, barreDe(gr.cls)) : ""}
        <p class="small" style="margin:8px 0 0"><a href="#/fiche/${cur.c}">Voir la fiche</a> · <a href="#/reconversion">Changer de métier</a></p></div>
    </div>
    <div class="carte no-print" style="margin-bottom:18px;display:flex;gap:20px;flex-wrap:wrap">
      <label class="check" style="margin:0"><input type="checkbox" data-change="rc-moins" ${reconv.seulMoins ? "checked" : ""}> Seulement les métiers aussi ou moins exposés à l'IA</label>
      <label class="check" style="margin:0"><input type="checkbox" data-change="rc-niveau" ${reconv.niveau ? "checked" : ""}> Sans niveau d'études plus élevé que mon métier actuel</label>
    </div>
    <p><strong>${l.length}</strong> passerelle(s) proposée(s)</p>
    <div class="grille g3">${l.map((x) => carteFiche(x.o, `<p class="small" style="margin:8px 0 0;display:flex;flex-wrap:wrap;gap:4px">
      ${x.ft ? `<span class="tag">Passerelle France Travail</span>` : x.second ? `<span class="tag">Passerelle indirecte</span>` : ""}
      ${x.proche != null ? `<span class="tag">Compétences proches : ${x.proche} %</span>` : ""}
      ${cur.m != null && x.o.m != null ? `<span class="tag ${x.delta < 0 ? "hum" : x.delta > 0 ? "auto" : ""}">${x.delta < 0 ? "▼ " + Math.abs(x.delta) + " pts d'exposition" : x.delta > 0 ? "▲ " + x.delta + " pts" : "Exposition identique"}</span>` : ""}</p>`)).join("") || `<p class="muted">Aucune passerelle avec ces critères. Décochez un filtre pour élargir.</p>`}</div>
    <div class="carte-fond" style="margin-top:24px"><p style="margin:0"><strong>Et ensuite ?</strong> Un conseiller en évolution professionnelle (dispositif gratuit en France) peut vous aider à construire le projet et son financement (CPF, Transitions Pro). Le <a href="#/diagnostic">diagnostic d'employabilité</a> aide à repérer les compétences à renforcer.</p></div>
    ${sourcesRepertoire()}
  </div></section>`;
}
function listeChoixReconv(r) {
  if (!reconv.q) return `<p class="small muted" style="margin:0">Tapez au moins deux lettres.</p>`;
  if (!r.length) return `<p class="small muted" style="margin:0">Aucun métier trouvé. Essayez un autre mot.</p>`;
  return r.map((o) => `<a class="check" href="#/reconversion/${o.c}" style="text-decoration:none;color:inherit"><span style="flex:1">${esc(o.court)}</span><span class="small muted">${o.c}</span></a>`).join("");
}
