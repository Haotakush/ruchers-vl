/* ============================================================
   demo.js — Mode démo : essayer Apicarnet sans compte
   ------------------------------------------------------------
   Activé quand l'adresse contient ?demo  (ex. /beta/?demo)
   - Aucun compte, aucune connexion à Firebase.
   - Une exploitation fictive est chargée (ruchers, visites,
     traitements, mouvements).
   - Tout ce que le visiteur ajoute reste dans l'onglet :
     rien n'est envoyé, rien n'est gardé après fermeture.
   - Le stockage local (localStorage) d'un vrai utilisateur
     sur le même téléphone n'est jamais touché.

   Ce fichier doit être chargé AVANT firebase-init.js.
   ============================================================ */

const DEMO_MODE = (() => {
  try { return new URLSearchParams(location.search).has('demo'); }
  catch (e) { return false; }
})();

/* ------------------------------------------------------------
   1. Stockage local isolé : en démo, localStorage est remplacé
      par une mémoire temporaire (vidée à la fermeture).
   ------------------------------------------------------------ */
if (DEMO_MODE) {
  try {
    const mem = {};
    const memStorage = {
      getItem:    k => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
      setItem:    (k, v) => { mem[k] = String(v); },
      removeItem: k => { delete mem[k]; },
      clear:      () => { Object.keys(mem).forEach(k => delete mem[k]); },
      key:        i => Object.keys(mem)[i] ?? null,
      get length() { return Object.keys(mem).length; },
    };
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => memStorage });
  } catch (e) {
    console.warn('[Démo] Impossible d\'isoler le stockage local :', e);
  }
  document.documentElement.classList.add('is-demo');
}

/* ------------------------------------------------------------
   2. Données de l'exploitation fictive
      Les dates sont calculées à partir d'aujourd'hui pour que
      la démo ait toujours l'air « vivante ».
   ------------------------------------------------------------ */
function _demoDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

function buildDemoSeed() {
  const D = _demoDate;

  const params = {
    nom:      'Les Ruchers du Gol',
    napi:     'A9740000',
    siret:    '',
    adresse:  'Saint-Louis, La Réunion',
    email:    '',
    dateDecl: '',
    refDecl:  '',
    colonies: '95',
  };

  const ruchers = [
    { id: 'GOL', lieu: 'Gol les Hauts',        cp: '97450 Saint-Louis',   alt: 180,  zone: 'Bas',       nb: 24, nbRuchettes: 4, lat: -21.258, lng: 55.418 },
    { id: 'EDX', lieu: 'Entre-Deux, la ravine', cp: '97414 Entre-Deux',    alt: 450,  zone: 'Mi-pentes', nb: 18, nbRuchettes: 2, lat: -21.236, lng: 55.470 },
    { id: 'MAK', lieu: 'Les Makes',             cp: '97421 Saint-Louis',   alt: 950,  zone: 'Hauts',     nb: 20, nbRuchettes: 3, lat: -21.196, lng: 55.408 },
    { id: 'CIL', lieu: 'Cilaos, Îlet à Cordes', cp: '97413 Cilaos',        alt: 1100, zone: 'Hauts',     nb: 12, nbRuchettes: 0, lat: -21.118, lng: 55.430 },
    { id: 'ETS', lieu: 'Étang-Salé, les letchis', cp: '97427 Étang-Salé', alt: 60,   zone: 'Bas',       nb: 16, nbRuchettes: 0, lat: -21.268, lng: 55.362 },
  ];

  const v = (o) => ({
    force: '—', marquage: [], nbRuchettes: 0, interventions: [], obs: '', duree: null, rappel: null, ...o,
    intervention: (o.interventions && o.interventions.length) ? o.interventions.join(', ') : 'Visite contrôle',
  });
  const rappel = (texte, visitDaysAgo, jours) => {
    const ech = _demoDate(visitDaysAgo - jours);
    return { texte, jours, echeance: ech, fait: false };
  };

  const journal = [
    v({ date: D(2),   rucher: 'GOL', force: 'Forte',   nbRuches: 24, nbRuchettes: 4, interventions: ['Pose hausse', 'Visite contrôle'],
        marquage: ['Pierre seule (reine à vérifier)'], duree: 75,
        obs: 'Belle miellée de letchis. Hausses posées sur 10 ruches. Ruche 7 : pas vu la reine, couvain irrégulier — pierre posée dessus.',
        rappel: rappel('Revoir la ruche 7 (reine)', 2, 7) }),
    v({ date: D(5),   rucher: 'ETS', force: 'Forte',   nbRuches: 16, interventions: ['Pose hausse'], duree: 50,
        obs: 'Letchis en pleine fleur, les ruches rentrent bien. 8 hausses posées.',
        rappel: rappel('Récolter les hausses des letchis', 5, 21) }),
    v({ date: D(9),   rucher: 'EDX', force: 'Moyenne', nbRuches: 18, nbRuchettes: 2, saisie: 'grille',
        marquage: ['À surveiller : ruches 3, 11', 'Nourrie : ruches 14, 15', 'RAS : 14 ruches'],
        ruchesMarques: { '3': 'surveiller', '11': 'surveiller', '14': 'nourrie', '15': 'nourrie',
          ...Object.fromEntries([1,2,4,5,6,7,8,9,10,12,13,16,17,18].map(n => [String(n), 'ras'])) },
        interventions: ['Nourrissement'], obs: 'Tour rapide avec la grille. Deux ruches légères nourries au sirop.' }),
    v({ date: D(16),  rucher: 'MAK', force: 'Moyenne', nbRuches: 20, nbRuchettes: 3, interventions: ['Division', 'Visite contrôle'],
        marquage: ['Bois seul (division)'], duree: 90,
        obs: 'Trois divisions faites à partir des ruches les plus fortes. Bout de bois sur les ruches mères.',
        rappel: rappel('Vérifier la ponte des 3 ruchettes', 16, 14) }),
    v({ date: D(23),  rucher: 'CIL', force: 'Faible',  nbRuches: 12, interventions: ['Nourrissement'], duree: 60,
        obs: 'Peu de fleurs en ce moment dans les Hauts. Nourrissement léger sur tout le rucher.' }),
    v({ date: D(30),  rucher: 'GOL', force: 'Forte',   nbRuches: 24, nbRuchettes: 4, interventions: ['Retrait traitement', 'Visite contrôle'], duree: 45,
        obs: 'Lanières retirées. Colonies populeuses, beaucoup de mâles.' }),
    v({ date: D(37),  rucher: 'ETS', force: 'Moyenne', nbRuches: 16, interventions: ['Visite contrôle'], duree: 40,
        obs: 'Début de floraison des letchis. Rien à signaler.' }),
    v({ date: D(44),  rucher: 'EDX', force: 'Moyenne', nbRuches: 18, nbRuchettes: 2, interventions: ['Changement reine'],
        marquage: ['Pierre + Bois (reine introduite)'], duree: 55,
        obs: 'Nouvelle reine introduite en ruche 11. Cage posée.' }),
    v({ date: D(58),  rucher: 'MAK', force: 'Forte',   nbRuches: 20, interventions: ['Récolte hausse'], duree: 120,
        obs: 'Récolte de miel de forêt : 14 hausses descendues.' }),
    v({ date: D(66),  rucher: 'GOL', force: 'Moyenne', nbRuches: 24, nbRuchettes: 4, interventions: ['Pose traitement'], duree: 70,
        obs: 'Traitement varroa posé sur toutes les ruches (voir sanitaire).' }),
    v({ date: D(80),  rucher: 'CIL', force: 'Moyenne', nbRuches: 12, interventions: ['Visite contrôle', 'Nettoyage rucher'], duree: 80,
        obs: 'Débroussaillage autour des ruches. Une ruche orpheline réunie à sa voisine.' }),
    v({ date: D(95),  rucher: 'ETS', force: 'Moyenne', nbRuches: 16, interventions: ['Visite contrôle'], duree: 35, obs: '' }),
    v({ date: D(110), rucher: 'EDX', force: 'Forte',   nbRuches: 18, interventions: ['Récolte hausse'], duree: 100,
        obs: 'Récolte miel de baies roses. Très bon rendement cette année.' }),
    v({ date: D(128), rucher: 'MAK', force: 'Moyenne', nbRuches: 20, interventions: ['Pose hausse'], duree: 60, obs: '' }),
    v({ date: D(150), rucher: 'GOL', force: 'Moyenne', nbRuches: 22, interventions: ['Visite contrôle'], duree: 50,
        obs: 'Deux essaims récupérés et mis en ruche.' }),
  ];

  const sanitaire = [
    { date: D(12), rucher: 'EDX', type: 'Varroa', produit: '—', dose: '—', duree: '—',
      gdsa: 'Non', motif: 'Comptage varroa (lavage au sucre glace)', obs: '2 varroas / 100 abeilles sur 3 ruches testées. Pas de traitement pour l\'instant.' },
    { date: D(66), rucher: 'GOL', type: 'Varroa', produit: 'Apivar®', dose: '2 lanières / ruche', duree: '10 semaines',
      gdsa: 'Oui', motif: 'Traitement de fin de miellée · GDSA', obs: 'Comptage avant traitement : 4 varroas / 100 abeilles.' },
    { date: D(72), rucher: 'EDX', type: 'Varroa', produit: 'Apivar®', dose: '2 lanières / ruche', duree: '10 semaines',
      gdsa: 'Oui', motif: 'Traitement de fin de miellée · GDSA', obs: '' },
    { date: D(86), rucher: 'MAK', type: 'Varroa', produit: 'Oxybee®', dose: '5 ml / inter-cadre', duree: '1 passage',
      gdsa: 'Non', motif: 'Traitement hors couvain', obs: 'Fait après la division, période sans couvain.' },
  ];

  const mouvements = [
    { date: D(40), origine: 'MAK', destination: 'ETS — Étang-Salé, les letchis (miellée de letchis)', destRucherId: 'ETS',
      nbColonies: 6, motif: 'Miellée', obs: 'Transhumance de nuit, ruches fermées la veille.', ddppDeclaree: true },
  ];

  /* Déclaration annuelle de l'année en cours (page Réglementation) */
  const now = new Date();
  let decl = new Date(now.getFullYear(), Math.min(now.getMonth(), 8), 20);
  if (decl > now) decl = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 1));
  const TS = window.firebase && firebase.firestore && firebase.firestore.Timestamp;
  const conformite = {
    annee:             now.getFullYear(),
    coloniesDeclarees: 95,
    dateDeclaration:   TS ? TS.fromDate(decl) : decl,
    napi:              params.napi,
  };

  return { params, ruchers, journal, sanitaire, mouvements, conformite };
}

/* ------------------------------------------------------------
   3. Faux Firebase : même interface que le SDK « compat »
      (auth, Firestore, Storage), mais tout reste en mémoire.
   ------------------------------------------------------------ */
function createDemoFirebase() {
  const DEMO_UID = 'demo';

  /* --- Petites aides --- */
  const clone = (x) => {
    if (Array.isArray(x)) return x.map(clone);
    if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) {
      const o = {};
      for (const k of Object.keys(x)) if (x[k] !== undefined) o[k] = clone(x[k]);
      return o;
    }
    return x; // nombres, textes, Timestamp, Date… gardés tels quels
  };
  let _autoId = 0;
  const newId = () => 'demo' + Date.now().toString(36) + (++_autoId).toString(36);
  const cmp = (a, b) => {
    if (a === b) return 0;
    if (a === undefined || a === null) return -1;
    if (b === undefined || b === null) return 1;
    if (typeof a === 'object' && typeof a.toMillis === 'function') a = a.toMillis();
    if (typeof b === 'object' && typeof b.toMillis === 'function') b = b.toMillis();
    return a < b ? -1 : a > b ? 1 : 0;
  };

  /* --- Base en mémoire : chemin de collection → Map(id → données) --- */
  const store = new Map();
  const listeners = new Set();
  const col = (path) => { if (!store.has(path)) store.set(path, new Map()); return store.get(path); };

  let _notifyPending = new Set();
  const notify = (colPath) => {
    _notifyPending.add(colPath);
    setTimeout(() => {
      const paths = _notifyPending; _notifyPending = new Set();
      listeners.forEach(l => { if (paths.has(l.query._col)) l.fire(); });
    }, 0);
  };

  class DocSnap {
    constructor(ref, data) { this.ref = ref; this.id = ref.id; this._d = data; this.exists = data !== undefined; }
    data() { return this._d === undefined ? undefined : clone(this._d); }
  }

  class DocRef {
    constructor(colPath, id) { this._col = colPath; this.id = id; this.path = `${colPath}/${id}`; }
    collection(name) { return new CollectionRef(`${this.path}/${name}`); }
    async get() { return new DocSnap(this, col(this._col).get(this.id)); }
    async set(data, opts) {
      const prev = col(this._col).get(this.id);
      col(this._col).set(this.id, opts && opts.merge && prev ? { ...prev, ...clone(data) } : clone(data));
      notify(this._col);
    }
    async update(data) {
      const prev = col(this._col).get(this.id);
      if (!prev) throw new Error('Document introuvable (démo)');
      col(this._col).set(this.id, { ...prev, ...clone(data) });
      notify(this._col);
    }
    async delete() { col(this._col).delete(this.id); notify(this._col); }
  }

  class Query {
    constructor(colPath, filters = [], orders = [], lim = null) {
      this._col = colPath; this._filters = filters; this._orders = orders; this._limit = lim;
    }
    where(field, op, value) { return new Query(this._col, [...this._filters, { field, op, value }], this._orders, this._limit); }
    orderBy(field, dir = 'asc') { return new Query(this._col, this._filters, [...this._orders, { field, dir }], this._limit); }
    limit(n) { return new Query(this._col, this._filters, this._orders, n); }
    _run() {
      let rows = [...col(this._col).entries()].map(([id, d]) => ({ id, d }));
      this._filters.forEach(({ field, op, value }) => {
        rows = rows.filter(({ d }) => {
          const x = d[field];
          switch (op) {
            case '==': return x === value;
            case '!=': return x !== value;
            case '<':  return cmp(x, value) < 0;
            case '<=': return cmp(x, value) <= 0;
            case '>':  return cmp(x, value) > 0;
            case '>=': return cmp(x, value) >= 0;
            case 'in': return Array.isArray(value) && value.includes(x);
            case 'array-contains': return Array.isArray(x) && x.includes(value);
            default:   return true;
          }
        });
      });
      if (this._orders.length) {
        rows.sort((a, b) => {
          for (const { field, dir } of this._orders) {
            const c = cmp(a.d[field], b.d[field]);
            if (c) return dir === 'desc' ? -c : c;
          }
          return 0;
        });
      }
      if (this._limit) rows = rows.slice(0, this._limit);
      const docs = rows.map(({ id, d }) => new DocSnap(new DocRef(this._col, id), d));
      return {
        docs, size: docs.length, empty: docs.length === 0,
        forEach: (fn) => docs.forEach(fn),
        metadata: { hasPendingWrites: false, fromCache: false },
      };
    }
    async get() { return this._run(); }
    onSnapshot(next) {
      const l = { query: this, fire: () => { try { next(this._run()); } catch (e) { console.error(e); } } };
      listeners.add(l);
      setTimeout(l.fire, 0);
      return () => listeners.delete(l);
    }
  }

  class CollectionRef extends Query {
    constructor(path) { super(path); this.path = path; }
    doc(id) { return new DocRef(this._col, id || newId()); }
    async add(data) { const ref = this.doc(); await ref.set(data); return ref; }
  }

  const db = {
    collection: (name) => new CollectionRef(name),
    enablePersistence: () => Promise.resolve(),
    batch: () => {
      const ops = [];
      return {
        set:    (ref, d, o) => { ops.push(() => ref.set(d, o)); },
        update: (ref, d)    => { ops.push(() => ref.update(d)); },
        delete: (ref)       => { ops.push(() => ref.delete()); },
        commit: async ()    => { for (const op of ops) await op(); },
      };
    },
  };

  /* --- Stockage de fichiers (photos, mémos, documents) : URL locales --- */
  const files = new Map();
  const storage = {
    ref: (path) => ({
      fullPath: path,
      put: async (blob) => { files.set(path, URL.createObjectURL(blob)); },
      getDownloadURL: async () => files.get(path) || '',
      delete: async () => { const u = files.get(path); if (u) URL.revokeObjectURL(u); files.delete(path); },
      listAll: async () => ({ items: [], prefixes: [] }),
    }),
  };

  /* --- Compte fictif --- */
  const user = {
    uid: DEMO_UID, email: '', isAnonymous: true, isDemo: true,
    delete: async () => { exitDemo(); },
  };
  const auth = {
    currentUser: user,
    onAuthStateChanged(cb) {
      const fire = () => setTimeout(() => cb(user), 60);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fire);
      else fire();
      return () => {};
    },
    signOut: async () => { exitDemo(); },
    signInWithEmailAndPassword: async () => { exitDemo(); },
    createUserWithEmailAndPassword: async () => { exitDemo(); },
    sendPasswordResetEmail: async () => {},
  };

  /* --- Remplissage avec l'exploitation fictive --- */
  const seed = buildDemoSeed();
  const base = `users/${DEMO_UID}`;
  col(`${base}/config`).set('params', clone(seed.params));
  col(`${base}/config`).set('conformite', clone(seed.conformite));
  seed.ruchers.forEach(r => col(`${base}/ruchers`).set(r.id, clone(r)));
  seed.journal.forEach(v => col(`${base}/journal`).set(newId(), clone(v)));
  seed.sanitaire.forEach(s => col(`${base}/sanitaire`).set(newId(), clone(s)));
  seed.mouvements.forEach(m => col(`${base}/mouvements`).set(newId(), clone(m)));

  return { auth, db, storage };
}

/* Si le SDK Firebase n'est pas chargé (hors ligne), on fournit le strict minimum */
if (DEMO_MODE && typeof window.firebase === 'undefined') {
  window.firebase = {
    firestore: {
      Timestamp: {
        now: () => { const ms = Date.now(); return { toMillis: () => ms, toDate: () => new Date(ms), seconds: Math.floor(ms / 1000) }; },
        fromDate: (d) => { const ms = d.getTime(); return { toMillis: () => ms, toDate: () => new Date(ms), seconds: Math.floor(ms / 1000) }; },
      },
    },
  };
}

/* ------------------------------------------------------------
   4. Sortir de la démo / créer un vrai compte
   ------------------------------------------------------------ */
function exitDemo(toCreate) {
  const url = location.pathname + (toCreate ? '#creer-un-compte' : '');
  location.href = url;
}

/* Sur la page normale : ouvrir directement « Créer un compte » si demandé */
if (!DEMO_MODE && location.hash === '#creer-un-compte') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      if (typeof toggleCreateAccount === 'function' && !showingCreate) toggleCreateAccount();
      history.replaceState(null, '', location.pathname);
    }, 0);
  });
}

/* ------------------------------------------------------------
   5. Interface propre à la démo
   ------------------------------------------------------------ */
if (DEMO_MODE) {
  document.addEventListener('DOMContentLoaded', () => {

    /* Bandeau permanent en haut de l'appli */
    const bar = document.createElement('div');
    bar.className = 'demo-bar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = `
      <span class="demo-bar-text"><b>Démo</b> · exploitation fictive, rien n'est enregistré</span>
      <button class="demo-bar-btn" onclick="exitDemo(true)">Créer mon compte</button>`;
    const topbar = document.querySelector('#app-container .topbar');
    if (topbar) topbar.after(bar);

    /* Fiche d'accueil (à la place de « Quoi de neuf ») */
    const welcome = document.createElement('div');
    welcome.className = 'modal-overlay demo-welcome';
    welcome.id = 'modal-demo-welcome';
    welcome.innerHTML = `
      <div class="modal demo-welcome-card" role="dialog" aria-labelledby="demo-welcome-title">
        <div class="modal-handle"></div>
        <div class="demo-welcome-body">
          <span class="demo-welcome-mark" data-brand data-size="52"></span>
          <h2 id="demo-welcome-title">Bienvenue dans la démo</h2>
          <p>Voici le carnet d'une exploitation fictive : <b>5 ruchers, 90 ruches</b>, des visites, des traitements et un registre prêt à exporter.</p>
          <ul class="demo-welcome-list">
            <li><b>Ajoutez une visite</b> avec le bouton +, ou passez vite en revue un rucher avec la grille des ruches.</li>
            <li><b>Regardez vos ruchers</b> sur la carte et leur dernière visite.</li>
            <li><b>Générez le registre d'élevage</b> depuis le Menu.</li>
          </ul>
          <p class="demo-welcome-note">Touchez à tout : rien n'est envoyé, et tout repart de zéro quand vous fermez la page.</p>
          <button class="btn-save demo-welcome-go" onclick="closeDemoWelcome()">Découvrir l'appli</button>
        </div>
      </div>`;
    welcome.addEventListener('click', e => { if (e.target === welcome) closeDemoWelcome(); });
    document.body.appendChild(welcome);

    window._checkWhatsNew = function () {
      if (typeof hydrateIcons === 'function') hydrateIcons(welcome);
      welcome.style.display = 'flex';
    };

    /* Menu Plus : « Quitter la démo » au lieu de « Se déconnecter » */
    window.updateLogoutButton = function () {
      const wrap = document.getElementById('logout-wrap');
      if (wrap) {
        wrap.innerHTML = `
          <button class="menu-row" onclick="exitDemo(true)">
            <span class="menu-ico ico-honey">${icon('user', 18)}</span>
            <span class="menu-label">Créer mon compte</span>
            <span class="menu-hint">gratuit</span>
          </button>
          <button class="menu-row menu-danger" onclick="exitDemo(false)">
            <span class="menu-ico ico-red">${icon('logout', 18)}</span>
            <span class="menu-label">Quitter la démo</span>
          </button>`;
      }
      if (typeof updateProfileCard === 'function') updateProfileCard();
    };

    const _profile = window.updateProfileCard;
    window.updateProfileCard = function () {
      if (typeof _profile === 'function') _profile();
      const meta = document.getElementById('profile-meta');
      if (meta) meta.textContent = `NAPI ${PARAMS.napi || '—'} · démo`;
    };

    /* Pas d'indicateur « Synchronisé » : le bandeau dit déjà que rien n'est envoyé */
    window.updateSyncIndicator = function () {
      const el = document.getElementById('sync-indicator');
      if (el) el.textContent = '';
    };

    /* Actions sans objet en démo */
    window.confirmDeleteAccount = () => toast('En démo, il n\'y a pas de compte à supprimer.');
    window.forceSyncFromFirestore = () => toast('En démo, rien n\'est envoyé : tout reste sur cette page.');
    window.requestNotifPermission = () => toast('Les rappels par notification marchent avec un vrai compte.');
  });

  window.closeDemoWelcome = function () {
    const el = document.getElementById('modal-demo-welcome');
    if (el) el.style.display = 'none';
  };
}
