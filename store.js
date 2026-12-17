/* ==========================================================================
   Atlas Admin — données, session, rôles et utilitaires
   Persistance : localStorage (aucun serveur). Voir README pour la portée réelle.
   ========================================================================== */

const DB_KEY = "atlas.admin.v1";
const SESSION_KEY = "atlas.session";
const IDLE_LIMIT_MS = 30 * 60 * 1000; // déconnexion après 30 min d'inactivité

/* ------------------------------------------------------------------ rôles */
const ROLES = {
  admin: {
    label: "Administrateur",
    desc: "Accès complet, y compris les comptes et les paramètres",
    modules: "*",
    write: "*"
  },
  rh: {
    label: "Responsable RH",
    desc: "Personnel, contrats, congés, pointage, paie, recrutement, formations",
    modules: ["dashboard", "rapports", "notifications", "employes", "contrats", "conges", "pointage", "paie", "recrutement", "formations", "annuaire", "departements", "documents", "demandes", "journal"],
    write: ["employes", "contrats", "conges", "pointage", "paie", "recrutement", "formations", "documents", "demandes"]
  },
  magasinier: {
    label: "Gestionnaire de stock",
    desc: "Stock, achats, fournisseurs, factures et parc matériel",
    modules: ["dashboard", "rapports", "notifications", "articles", "mouvements", "fournisseurs", "commandes", "factures", "actifs", "annuaire", "journal"],
    write: ["articles", "mouvements", "fournisseurs", "commandes", "factures", "actifs"]
  },
  lecteur: {
    label: "Lecteur",
    desc: "Consultation seule : tableau de bord, annuaire, stock, documents",
    modules: ["dashboard", "notifications", "annuaire", "articles", "documents"],
    write: []
  }
};

/* ---------------------------------------------------------------- modules */
const MODULES = [
  { key: "dashboard", label: "Tableau de bord", icon: "grid", group: "Pilotage", route: "#/tableau-de-bord" },
  { key: "rapports", label: "Rapports & exports", icon: "chart", group: "Pilotage", route: "#/rapports" },
  { key: "notifications", label: "Alertes", icon: "bell", group: "Pilotage", route: "#/alertes" },

  { key: "employes", label: "Employés", icon: "users", group: "Ressources humaines", route: "#/employes" },
  { key: "contrats", label: "Contrats", icon: "file", group: "Ressources humaines", route: "#/contrats" },
  { key: "conges", label: "Congés & absences", icon: "calendar", group: "Ressources humaines", route: "#/conges" },
  { key: "pointage", label: "Pointage", icon: "clock", group: "Ressources humaines", route: "#/pointage" },
  { key: "paie", label: "Paie & bulletins", icon: "wallet", group: "Ressources humaines", route: "#/paie" },
  { key: "recrutement", label: "Recrutement", icon: "target", group: "Ressources humaines", route: "#/recrutement" },
  { key: "formations", label: "Formations", icon: "cap", group: "Ressources humaines", route: "#/formations" },

  { key: "annuaire", label: "Annuaire", icon: "book", group: "Organisation", route: "#/annuaire" },
  { key: "departements", label: "Départements", icon: "sitemap", group: "Organisation", route: "#/departements" },
  { key: "documents", label: "Documents", icon: "folder", group: "Organisation", route: "#/documents" },
  { key: "demandes", label: "Demandes & validations", icon: "check-square", group: "Organisation", route: "#/demandes" },

  { key: "articles", label: "Articles", icon: "box", group: "Stock & achats", route: "#/articles" },
  { key: "mouvements", label: "Mouvements", icon: "swap", group: "Stock & achats", route: "#/mouvements" },
  { key: "fournisseurs", label: "Fournisseurs", icon: "truck", group: "Stock & achats", route: "#/fournisseurs" },
  { key: "commandes", label: "Commandes d'achat", icon: "cart", group: "Stock & achats", route: "#/commandes" },
  { key: "factures", label: "Factures", icon: "receipt", group: "Stock & achats", route: "#/factures" },
  { key: "actifs", label: "Parc & équipements", icon: "laptop", group: "Stock & achats", route: "#/actifs" },

  { key: "utilisateurs", label: "Utilisateurs & rôles", icon: "shield", group: "Système", route: "#/utilisateurs" },
  { key: "journal", label: "Journal d'activité", icon: "activity", group: "Système", route: "#/journal" },
  { key: "parametres", label: "Paramètres", icon: "settings", group: "Système", route: "#/parametres" }
];

const COLLECTIONS = [
  "users", "employees", "contracts", "leaves", "attendance", "payslips", "jobs", "candidates",
  "trainings", "enrollments", "documents", "requests", "suppliers", "items", "movements",
  "purchaseOrders", "invoices", "assets", "notifications", "activity"
];

/* ------------------------------------------------------------ utilitaires */
function esc(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hashPassword(password, salt) {
  // Hachage de démonstration uniquement : ceci n'est pas une protection.
  // Une vraie authentification se fait côté serveur, avec un algorithme lent (bcrypt, argon2).
  const input = String(salt) + "::" + String(password);
  let h1 = 0x811c9dc5, h2 = 0x1000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = (h1 ^ c) >>> 0;
    h1 = Math.imul(h1, 16777619) >>> 0;
    h2 = (h2 + Math.imul(c + i, 2654435761)) >>> 0;
    h2 = ((h2 << 5) | (h2 >>> 27)) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

function makeSalt() {
  return Math.random().toString(36).slice(2, 10);
}

function uid(prefix) {
  return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

function pad(num, size) {
  return String(num).padStart(size, "0");
}

function nextId(collection, prefix) {
  const list = Store.data[collection] || [];
  let max = 0;
  list.forEach(function (row) {
    const match = String(row.id || "").match(/(\d+)$/);
    if (match) max = Math.max(max, parseInt(match[1], 10));
  });
  return prefix + "-" + pad(max + 1, 2);
}

function debounce(fn, wait) {
  let timer = null;
  return function () {
    const args = arguments, self = this;
    clearTimeout(timer);
    timer = setTimeout(function () { fn.apply(self, args); }, wait || 180);
  };
}

/* --------------------------------------------------------------- formats */
const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const DAYS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const str = String(value);
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(str);
  const d = new Date(dateOnly ? str + "T00:00:00" : str);
  return isNaN(d.getTime()) ? null : d;
}

function fmtDate(value) {
  const d = parseDate(value);
  if (!d) return "—";
  return pad(d.getDate(), 2) + "/" + pad(d.getMonth() + 1, 2) + "/" + d.getFullYear();
}

function fmtDateLong(value) {
  const d = parseDate(value);
  if (!d) return "—";
  return d.getDate() + " " + MONTHS_FR[d.getMonth()] + " " + d.getFullYear();
}

function fmtDateTime(value) {
  const d = parseDate(value);
  if (!d) return "—";
  return fmtDate(d) + " · " + pad(d.getHours(), 2) + ":" + pad(d.getMinutes(), 2);
}

function fmtMoney(value) {
  const n = Number(value || 0);
  const currency = (Store.data && Store.data.settings && Store.data.settings.currency) || "MAD";
  const formatted = n.toLocaleString("fr-FR", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
  return formatted + " " + currency;
}

function fmtNumber(value) {
  return Number(value || 0).toLocaleString("fr-FR");
}

function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1, 2) + "-" + pad(d.getDate(), 2);
}

function daysBetween(from, to) {
  const a = parseDate(from), b = parseDate(to);
  if (!a || !b) return 0;
  return Math.round((b - a) / 86400000);
}

function daysUntil(value) {
  if (!value) return null;
  return daysBetween(todayISO(), value);
}

function relativeTime(value) {
  const d = parseDate(value);
  if (!d) return "—";
  const diff = Date.now() - d.getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return "il y a " + min + " min";
  const hours = Math.round(min / 60);
  if (hours < 24) return "il y a " + hours + " h";
  const days = Math.round(hours / 24);
  if (days === 1) return "hier";
  if (days < 30) return "il y a " + days + " jours";
  return fmtDate(d);
}

function initials(first, last) {
  const a = String(first || "").trim().charAt(0);
  const b = String(last || "").trim().charAt(0);
  return (a + b).toUpperCase() || "?";
}

function avatarClass(seed) {
  const str = String(seed || "");
  let sum = 0;
  for (let i = 0; i < str.length; i++) sum += str.charCodeAt(i);
  return "c" + ((sum % 6) + 1);
}

function fullName(employee) {
  if (!employee) return "—";
  return (employee.firstName + " " + employee.lastName).trim();
}

function plural(count, singular, pluralForm) {
  return count + " " + (count > 1 ? (pluralForm || singular + "s") : singular);
}

/* ------------------------------------------------------------ libellés */
const STATUS_LABELS = {
  active: { label: "Actif", cls: "tag-green" },
  inactive: { label: "Inactif", cls: "tag-gray" },
  on_leave: { label: "En congé", cls: "tag-amber" },
  terminated: { label: "Sorti", cls: "tag-red" },
  expired: { label: "Échu", cls: "tag-red" },
  pending: { label: "En attente", cls: "tag-amber" },
  approved: { label: "Approuvé", cls: "tag-green" },
  rejected: { label: "Refusé", cls: "tag-red" },
  discontinued: { label: "Abandonné", cls: "tag-gray" }
};

const CONTRACT_LABELS = { cdi: "CDI", cdd: "CDD", stage: "Stage", alternance: "Alternance" };
const LEAVE_LABELS = { vacation: "Congé annuel", sick: "Maladie", personal: "Personnel", unpaid: "Sans solde" };
const MOVEMENT_LABELS = { entree: "Entrée", sortie: "Sortie" };

function statusTag(status) {
  const meta = STATUS_LABELS[status] || { label: status || "—", cls: "tag-gray" };
  return '<span class="tag ' + meta.cls + '">' + esc(meta.label) + "</span>";
}

/* ----------------------------------------------------------------- store */
const Store = {
  data: null,
  user: null,

  init: function () {
    this.load();
    if (!this.data) {
      this.seed();
    }
    this.restoreSession();
    return this;
  },

  seed: function () {
    const raw = window.SEED;
    const more = window.SEED_MORE || {};
    const data = {
      version: 1,
      createdAt: new Date().toISOString(),
      settings: JSON.parse(JSON.stringify(raw.settings)),
      users: raw.users.map(function (u) {
        const salt = makeSalt();
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          department: u.department,
          active: u.active,
          salt: salt,
          passwordHash: hashPassword(u.password, salt)
        };
      }),
      employees: JSON.parse(JSON.stringify(raw.employees)),
      contracts: JSON.parse(JSON.stringify(raw.contracts)),
      leaves: JSON.parse(JSON.stringify(raw.leaves)),
      suppliers: JSON.parse(JSON.stringify(raw.suppliers)),
      items: JSON.parse(JSON.stringify(raw.items)),
      movements: JSON.parse(JSON.stringify(raw.movements)),
      departments: JSON.parse(JSON.stringify(more.departments || [])),
      attendance: JSON.parse(JSON.stringify(more.attendance || [])),
      payslips: JSON.parse(JSON.stringify(more.payslips || [])),
      jobs: JSON.parse(JSON.stringify(more.jobs || [])),
      candidates: JSON.parse(JSON.stringify(more.candidates || [])),
      trainings: JSON.parse(JSON.stringify(more.trainings || [])),
      enrollments: JSON.parse(JSON.stringify(more.enrollments || [])),
      documents: JSON.parse(JSON.stringify(more.documents || [])),
      requests: JSON.parse(JSON.stringify(more.requests || [])),
      purchaseOrders: JSON.parse(JSON.stringify(more.purchaseOrders || [])),
      invoices: JSON.parse(JSON.stringify(more.invoices || [])),
      assets: JSON.parse(JSON.stringify(more.assets || [])),
      notifications: [],
      activity: JSON.parse(JSON.stringify(raw.activity))
    };
    this.data = data;
    this.save();
    return data;
  },

  reset: function () {
    try { localStorage.removeItem(DB_KEY); } catch (e) { /* stockage indisponible */ }
    this.data = null;
    this.seed();
  },

  load: function () {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.employees) return null;
      COLLECTIONS.forEach(function (key) {
        if (!Array.isArray(parsed[key])) parsed[key] = [];
      });
      if (!parsed.settings) parsed.settings = JSON.parse(JSON.stringify(window.SEED.settings));
      this.data = parsed;
      return parsed;
    } catch (e) {
      return null;
    }
  },

  save: function () {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(this.data));
      return true;
    } catch (e) {
      if (window.toast) toast("Stockage du navigateur indisponible : les modifications ne sont pas conservées.", "err");
      return false;
    }
  },

  /* ------------------------------------------------------------- session */
  restoreSession: function () {
    let raw = null;
    try { raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY); } catch (e) { raw = null; }
    if (!raw) return null;
    try {
      const session = JSON.parse(raw);
      const user = this.data.users.find(function (u) { return u.id === session.userId; });
      if (!user || !user.active) return null;
      this.user = user;
      return user;
    } catch (e) {
      return null;
    }
  },

  login: function (email, password, remember) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const user = this.data.users.find(function (u) { return String(u.email).toLowerCase() === cleanEmail; });
    if (!user) return { ok: false, error: "Aucun compte ne correspond à cette adresse e-mail." };
    if (!user.active) return { ok: false, error: "Ce compte est désactivé. Contactez un administrateur." };
    if (hashPassword(password, user.salt) !== user.passwordHash) {
      return { ok: false, error: "Mot de passe incorrect." };
    }
    this.user = user;
    const payload = JSON.stringify({ userId: user.id, at: Date.now() });
    try {
      if (remember) {
        localStorage.setItem(SESSION_KEY, payload);
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, payload);
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (e) { /* stockage indisponible */ }
    this.log("auth", "login", user.id, "Connexion réussie");
    return { ok: true, user: user };
  },

  logout: function (reason) {
    if (this.user) this.log("auth", "logout", this.user.id, reason || "Déconnexion");
    this.user = null;
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* stockage indisponible */ }
  },

  touchSession: function () {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const payload = JSON.parse(raw);
      payload.at = Date.now();
      const updated = JSON.stringify(payload);
      if (sessionStorage.getItem(SESSION_KEY)) sessionStorage.setItem(SESSION_KEY, updated);
      else localStorage.setItem(SESSION_KEY, updated);
    } catch (e) { /* stockage indisponible */ }
  },

  sessionAge: function () {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return 0;
      return Date.now() - (JSON.parse(raw).at || Date.now());
    } catch (e) {
      return 0;
    }
  },

  /* --------------------------------------------------------- permissions */
  canSee: function (moduleKey) {
    if (!this.user) return false;
    const role = ROLES[this.user.role];
    if (!role) return false;
    if (role.modules === "*") return true;
    return role.modules.indexOf(moduleKey) !== -1;
  },

  canWrite: function (moduleKey) {
    if (!this.user) return false;
    const role = ROLES[this.user.role];
    if (!role) return false;
    if (role.write === "*") return true;
    return role.write.indexOf(moduleKey) !== -1;
  },

  visibleModules: function () {
    const self = this;
    return MODULES.filter(function (m) { return self.canSee(m.key); });
  },

  /* ------------------------------------------------------------- lecture */
  all: function (collection) {
    return (this.data[collection] || []).slice();
  },

  find: function (collection, id) {
    return (this.data[collection] || []).find(function (row) { return row.id === id; }) || null;
  },

  employee: function (id) {
    return this.find("employees", id);
  },

  supplier: function (id) {
    return this.find("suppliers", id);
  },

  contractsOf: function (employeeId) {
    return this.data.contracts.filter(function (c) { return c.employeeId === employeeId; });
  },

  leavesOf: function (employeeId) {
    return this.data.leaves.filter(function (l) { return l.employeeId === employeeId; });
  },

  movementsOf: function (itemId) {
    return this.data.movements
      .filter(function (m) { return m.itemId === itemId; })
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  },

  /* ------------------------------------------------------------ écriture */
  insert: function (collection, row) {
    this.data[collection].unshift(row);
    this.save();
    return row;
  },

  update: function (collection, id, patch) {
    const row = this.find(collection, id);
    if (!row) return null;
    Object.assign(row, patch);
    this.save();
    return row;
  },

  remove: function (collection, id) {
    const index = this.data[collection].findIndex(function (row) { return row.id === id; });
    if (index === -1) return false;
    this.data[collection].splice(index, 1);
    this.save();
    return true;
  },

  log: function (moduleKey, action, target, label) {
    const entry = {
      id: uid("ACT"),
      ts: new Date().toISOString(),
      userName: this.user ? this.user.name : "Système",
      userRole: this.user ? this.user.role : null,
      module: moduleKey,
      action: action,
      target: target || null,
      label: label || ""
    };
    this.data.activity.unshift(entry);
    if (this.data.activity.length > 400) this.data.activity.length = 400;
    this.save();
    return entry;
  },

  /* ---------------------------------------------------------- indicateurs */
  activeEmployees: function () {
    return this.data.employees.filter(function (e) { return e.status === "active" || e.status === "on_leave"; });
  },

  expiringContracts: function (days) {
    const limit = typeof days === "number" ? days : (this.data.settings.contractAlertDays || 60);
    return this.data.contracts
      .filter(function (c) {
        if (!c.endDate || c.status === "expired") return false;
        const left = daysUntil(c.endDate);
        return left !== null && left >= 0 && left <= limit;
      })
      .sort(function (a, b) { return String(a.endDate).localeCompare(String(b.endDate)); });
  },

  expiredContracts: function () {
    return this.data.contracts.filter(function (c) {
      const left = c.endDate ? daysUntil(c.endDate) : null;
      return left !== null && left < 0;
    });
  },

  pendingLeaves: function () {
    return this.data.leaves.filter(function (l) { return l.status === "pending"; });
  },

  lowStockItems: function () {
    return this.data.items
      .filter(function (i) { return i.status !== "discontinued" && Number(i.quantity) <= Number(i.minQuantity); })
      .sort(function (a, b) { return (a.quantity - a.minQuantity) - (b.quantity - b.minQuantity); });
  },

  stockValue: function () {
    return this.data.items.reduce(function (sum, item) {
      return sum + Number(item.quantity || 0) * Number(item.unitPrice || 0);
    }, 0);
  },

  stockUnits: function () {
    return this.data.items.reduce(function (sum, item) { return sum + Number(item.quantity || 0); }, 0);
  },

  headcountByDepartment: function () {
    const counts = {};
    this.activeEmployees().forEach(function (e) {
      counts[e.department] = (counts[e.department] || 0) + 1;
    });
    return Object.keys(counts)
      .map(function (key) { return { label: key, value: counts[key] }; })
      .sort(function (a, b) { return b.value - a.value; });
  },

  stockByCategory: function () {
    const counts = {};
    this.data.items.forEach(function (item) {
      const value = Number(item.quantity || 0) * Number(item.unitPrice || 0);
      counts[item.category] = (counts[item.category] || 0) + value;
    });
    return Object.keys(counts)
      .map(function (key) { return { label: key, value: Math.round(counts[key]) }; })
      .sort(function (a, b) { return b.value - a.value; });
  },

  monthlyMovements: function (months) {
    const count = months || 6;
    const buckets = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: d.getFullYear() + "-" + pad(d.getMonth() + 1, 2),
        label: MONTHS_FR[d.getMonth()].slice(0, 4),
        in: 0,
        out: 0
      });
    }
    this.data.movements.forEach(function (m) {
      const bucket = buckets.find(function (b) { return String(m.date).slice(0, 7) === b.key; });
      if (!bucket) return;
      if (m.type === "entree") bucket.in += Number(m.quantity || 0);
      else bucket.out += Number(m.quantity || 0);
    });
    return buckets;
  },

  leaveBalance: function (employeeId) {
    const total = (this.data.settings.annualLeaveDays || 18) + 12; // congés annuels + récupération
    const used = this.data.leaves
      .filter(function (l) { return l.employeeId === employeeId && l.status === "approved" && l.type === "vacation"; })
      .reduce(function (sum, l) { return sum + Number(l.days || 0); }, 0);
    return { total: total, used: used, left: Math.max(0, total - used) };
  },

  /* ---------------------------------------------------- recherche globale */
  search: function (term) {
    const q = String(term || "").trim().toLowerCase();
    if (q.length < 2) return [];
    const results = [];
    const matches = function (value) { return String(value || "").toLowerCase().indexOf(q) !== -1; };

    this.data.employees.forEach(function (e) {
      if (matches(e.firstName + " " + e.lastName) || matches(e.email) || matches(e.position) || matches(e.department) || matches(e.id)) {
        results.push({ group: "Employés", title: fullName(e), sub: e.position + " · " + e.department, route: "#/employe/" + e.id, avatar: initials(e.firstName, e.lastName), color: avatarClass(e.id) });
      }
    });
    this.data.items.forEach(function (item) {
      if (matches(item.name) || matches(item.code) || matches(item.category) || matches(item.location)) {
        results.push({ group: "Articles", title: item.name, sub: item.code + " · " + fmtNumber(item.quantity) + " " + item.unit, route: "#/article/" + item.id, icon: "box" });
      }
    });
    this.data.suppliers.forEach(function (s) {
      if (matches(s.name) || matches(s.contact) || matches(s.city) || matches(s.category)) {
        results.push({ group: "Fournisseurs", title: s.name, sub: s.contact + " · " + s.city, route: "#/fournisseur/" + s.id, icon: "truck" });
      }
    });
    this.data.contracts.forEach(function (c) {
      const employee = Store.employee(c.employeeId);
      if (!employee) return;
      if (matches(c.id) || matches(CONTRACT_LABELS[c.type]) || matches(fullName(employee))) {
        results.push({ group: "Contrats", title: CONTRACT_LABELS[c.type] + " — " + fullName(employee), sub: c.id + " · depuis le " + fmtDate(c.startDate), route: "#/contrat/" + c.id, icon: "file" });
      }
    });
    return results.slice(0, 18);
  },


  /* ------------------------------------------------ helpers métier divers */
  departmentOf: function (name) {
    return this.data.departments.find(function (d) { return d.name === name; }) || null;
  },

  employeesIn: function (departmentName) {
    return this.data.employees.filter(function (e) { return e.department === departmentName; });
  },

  assetsOf: function (employeeId) {
    return this.data.assets.filter(function (a) { return a.employeeId === employeeId; });
  },

  enrollmentsOf: function (employeeId) {
    return this.data.enrollments.filter(function (i) { return i.employeeId === employeeId; });
  },

  payslipsOf: function (employeeId) {
    return this.data.payslips
      .filter(function (p) { return p.employeeId === employeeId; })
      .sort(function (a, b) { return String(b.period).localeCompare(String(a.period)); });
  },

  documentsOf: function (ownerId) {
    return this.data.documents.filter(function (d) { return d.owner === ownerId; });
  },

  requestsOf: function (employeeId) {
    return this.data.requests.filter(function (r) { return r.employeeId === employeeId; });
  },

  orderTotal: function (order) {
    return (order.lines || []).reduce(function (sum, line) {
      return sum + Number(line.quantity || 0) * Number(line.unitPrice || 0);
    }, 0);
  },

  invoiceTotals: function () {
    const totals = { a_payer: 0, en_retard: 0, payee: 0, count: 0 };
    this.data.invoices.forEach(function (inv) {
      totals.count++;
      const amount = Number(inv.amount || 0);
      if (inv.status === "payee") totals.payee += amount;
      else if (inv.status === "en_retard") totals.en_retard += amount;
      else totals.a_payer += amount;
    });
    return totals;
  },

  payslipTotals: function (period) {
    const rows = this.data.payslips.filter(function (p) { return !period || p.period === period; });
    return rows.reduce(function (acc, p) {
      acc.gross += Number(p.gross || 0);
      acc.net += Number(p.net || 0);
      acc.count++;
      return acc;
    }, { gross: 0, net: 0, count: 0 });
  },

  periods: function () {
    const set = {};
    this.data.payslips.forEach(function (p) { set[p.period] = true; });
    return Object.keys(set).sort().reverse();
  },

  attendanceFor: function (date) {
    return this.data.attendance.filter(function (a) { return a.date === date; });
  },

  attendanceDays: function () {
    const set = {};
    this.data.attendance.forEach(function (a) { set[a.date] = true; });
    return Object.keys(set).sort().reverse();
  },

  attendanceRate: function () {
    const rows = this.data.attendance;
    if (!rows.length) return 0;
    const present = rows.filter(function (a) { return a.status === "present" || a.status === "teletravail" || a.status === "retard"; }).length;
    return Math.round((present / rows.length) * 100);
  },

  /* Alertes dérivées des données : aucune saisie manuelle nécessaire. */
  notifications: function () {
    const alerts = [];
    const self = this;
    this.expiringContracts(this.data.settings.contractAlertDays || 60).forEach(function (c) {
      const employee = self.employee(c.employeeId);
      alerts.push({
        id: "ALR-CT-" + c.id,
        kind: "contrat",
        severity: "warn",
        title: "Contrat à échéance — " + fullName(employee),
        detail: CONTRACT_LABELS[c.type] + " se termine le " + fmtDate(c.endDate) + " (dans " + daysUntil(c.endDate) + " jours).",
        route: "#/contrat/" + c.id,
        ts: c.endDate
      });
    });
    this.expiredContracts().forEach(function (c) {
      const employee = self.employee(c.employeeId);
      alerts.push({
        id: "ALR-CTX-" + c.id,
        kind: "contrat",
        severity: "danger",
        title: "Contrat échu — " + fullName(employee),
        detail: "Échéance dépassée le " + fmtDate(c.endDate) + ".",
        route: "#/contrat/" + c.id,
        ts: c.endDate
      });
    });
    this.lowStockItems().forEach(function (item) {
      alerts.push({
        id: "ALR-ST-" + item.id,
        kind: "stock",
        severity: Number(item.quantity) === 0 ? "danger" : "warn",
        title: "Stock bas — " + item.name,
        detail: fmtNumber(item.quantity) + " " + item.unit + " en stock pour un seuil de " + fmtNumber(item.minQuantity) + ".",
        route: "#/article/" + item.id,
        ts: item.code
      });
    });
    this.pendingLeaves().forEach(function (leave) {
      const employee = self.employee(leave.employeeId);
      alerts.push({
        id: "ALR-CG-" + leave.id,
        kind: "conge",
        severity: "info",
        title: "Congé à valider — " + fullName(employee),
        detail: LEAVE_LABELS[leave.type] + " du " + fmtDate(leave.startDate) + " au " + fmtDate(leave.endDate) + ".",
        route: "#/conge/" + leave.id,
        ts: leave.requestedAt
      });
    });
    this.data.requests.filter(function (r) { return r.status === "en_attente"; }).forEach(function (request) {
      const employee = self.employee(request.employeeId);
      alerts.push({
        id: "ALR-DM-" + request.id,
        kind: "demande",
        severity: request.priority === "haute" ? "warn" : "info",
        title: "Demande en attente — " + fullName(employee),
        detail: request.subject,
        route: "#/demande/" + request.id,
        ts: request.createdAt
      });
    });
    this.data.invoices.filter(function (i) { return i.status === "en_retard"; }).forEach(function (inv) {
      const supplier = self.supplier(inv.supplierId);
      alerts.push({
        id: "ALR-FC-" + inv.id,
        kind: "facture",
        severity: "danger",
        title: "Facture en retard — " + (supplier ? supplier.name : inv.number),
        detail: inv.number + " · " + fmtMoney(inv.amount) + " échue le " + fmtDate(inv.dueDate) + ".",
        route: "#/facture/" + inv.id,
        ts: inv.dueDate
      });
    });
    this.data.documents.filter(function (d) {
      if (!d.expiry) return false;
      const left = daysUntil(d.expiry);
      return left !== null && left <= 45;
    }).forEach(function (doc) {
      alerts.push({
        id: "ALR-DOC-" + doc.id,
        kind: "document",
        severity: daysUntil(doc.expiry) < 0 ? "danger" : "warn",
        title: "Document à renouveler — " + doc.name,
        detail: "Échéance le " + fmtDate(doc.expiry) + ".",
        route: "#/document/" + doc.id,
        ts: doc.expiry
      });
    });
    const order = { danger: 0, warn: 1, info: 2 };
    return alerts.sort(function (a, b) {
      if (order[a.severity] !== order[b.severity]) return order[a.severity] - order[b.severity];
      return String(a.ts).localeCompare(String(b.ts));
    });
  },

  /* --------------------------------------------------------------- export */
  exportJSON: function () {
    const copy = JSON.parse(JSON.stringify(this.data));
    copy.users = copy.users.map(function (u) {
      return { id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, active: u.active };
    });
    return JSON.stringify({ app: "atlas-admin", exportedAt: new Date().toISOString(), data: copy }, null, 2);
  }
};
