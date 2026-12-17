/* ==========================================================================
   Atlas Admin — registre des modules
   --------------------------------------------------------------------------
   POUR AJOUTER UN MODULE :
   1. ajouter une entrée dans MODULES (store.js) pour la navigation et la route ;
   2. ajouter une entrée dans REGISTRY ci-dessous (collection + colonnes + champs) ;
   3. si la page a besoin d'une vue sur mesure, l'ajouter dans PAGES (pages.js) et
      la référencer par `custom: "maPage"`.
   Rien d'autre à modifier : la route, le menu, les droits, la recherche globale,
   l'export CSV et le journal d'activité en découlent.
   ========================================================================== */

const ATTENDANCE_OPTIONS = [
  { value: "present", label: "Présent" },
  { value: "retard", label: "Retard" },
  { value: "teletravail", label: "Télétravail" },
  { value: "absent", label: "Absent" },
  { value: "conge", label: "Congé" }
];


const ORDER_STATUS_OPTIONS = [
  { value: "brouillon", label: "Brouillon" },
  { value: "envoyee", label: "Envoyée" },
  { value: "partielle", label: "Partiellement reçue" },
  { value: "recue", label: "Reçue" },
  { value: "annulee", label: "Annulée" }
];


const STATUS_OPTIONS = [
  { value: "active", label: "Actif" },
  { value: "inactive", label: "Inactif" },
  { value: "on_leave", label: "En congé" }
];

const REGISTRY = {
  /* ------------------------------------------------------------------ RH */
  employes: {
    collection: "employees",
    moduleKey: "employes",
    title: "Employés",
    desc: "Dossiers du personnel, affectations et coordonnées.",
    singular: "employé",
    idPrefix: "EMP",
    icon: "users",
    detailRoute: "#/employe/",
    searchKeys: ["firstName", "lastName", "email", "phone", "position", "department", "site", "id"],
    defaultSort: { key: "lastName", dir: "asc" },
    columns: [
      { key: "lastName", label: "Employé", render: function (row) { return employeeCell(row); }, sortValue: function (row) { return row.lastName + row.firstName; } },
      { key: "department", label: "Département" },
      { key: "site", label: "Site" },
      { key: "hireDate", label: "Embauche", render: function (row) { return fmtDate(row.hireDate); } },
      { key: "salary", label: "Salaire brut", align: "right", render: function (row) { return fmtMoney(row.salary); } },
      { key: "status", label: "Statut", render: function (row) { return statusTag(row.status); } }
    ],
    filters: [
      { key: "department", label: "Département", options: function () { return window.SEED.DEPARTMENTS; } },
      { key: "site", label: "Site", options: function () { return window.SEED.SITES; } },
      { key: "status", label: "Statut", options: STATUS_OPTIONS }
    ],
    fields: function () {
      return [
        { name: "firstName", label: "Prénom", required: true },
        { name: "lastName", label: "Nom", required: true },
        { name: "email", label: "E-mail", type: "email", required: true },
        { name: "phone", label: "Téléphone", type: "tel", placeholder: "+212 6XX XX XX XX" },
        { name: "position", label: "Poste", required: true },
        { name: "department", label: "Département", type: "select", required: true, options: function () { return window.SEED.DEPARTMENTS; } },
        { name: "site", label: "Site", type: "select", required: true, options: function () { return window.SEED.SITES; } },
        { name: "hireDate", label: "Date d'embauche", type: "date", required: true },
        { name: "salary", label: "Salaire brut mensuel", type: "number", min: 0, step: 100, required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: STATUS_OPTIONS }
      ];
    },
    label: function (row) { return fullName(row); }
  },

  contrats: {
    collection: "contracts",
    moduleKey: "contrats",
    title: "Contrats",
    desc: "CDI, CDD, stages et alternances, avec suivi des échéances.",
    singular: "contrat",
    idPrefix: "CT",
    icon: "file",
    detailRoute: "#/contrat/",
    searchKeys: ["id", function (row) { return fullName(Store.employee(row.employeeId)); }],
    defaultSort: { key: "startDate", dir: "desc" },
    columns: [
      { key: "id", label: "Référence" },
      { key: "employeeId", label: "Employé", render: function (row) { return employeeCell(Store.employee(row.employeeId)); }, sortValue: function (row) { return fullName(Store.employee(row.employeeId)); } },
      { key: "type", label: "Type", render: function (row) { return '<span class="tag tag-indigo">' + esc(CONTRACT_LABELS[row.type] || row.type) + "</span>"; } },
      { key: "startDate", label: "Début", render: function (row) { return fmtDate(row.startDate); } },
      { key: "endDate", label: "Fin", render: function (row) { return row.endDate ? fmtDate(row.endDate) : '<span class="muted">Indéterminée</span>'; } },
      { key: "salary", label: "Salaire", align: "right", render: function (row) { return fmtMoney(row.salary); } },
      { key: "status", label: "État", render: function (row) { return statusTag(row.status); } }
    ],
    filters: [
      { key: "type", label: "Type", options: function () { return Object.keys(CONTRACT_LABELS).map(function (k) { return { value: k, label: CONTRACT_LABELS[k] }; }); } },
      { key: "status", label: "État", options: [{ value: "active", label: "Actif" }, { value: "expired", label: "Échu" }] }
    ],
    fields: function () {
      return [
        { name: "employeeId", label: "Employé", type: "select", required: true, options: function () { return Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; }); } },
        { name: "type", label: "Type de contrat", type: "select", required: true, options: function () { return Object.keys(CONTRACT_LABELS).map(function (k) { return { value: k, label: CONTRACT_LABELS[k] }; }); } },
        { name: "startDate", label: "Date de début", type: "date", required: true },
        { name: "endDate", label: "Date de fin", type: "date", hint: "Laisser vide pour un CDI." },
        { name: "salary", label: "Salaire brut", type: "number", min: 0, step: 100, required: true },
        { name: "status", label: "État", type: "select", required: true, options: [{ value: "active", label: "Actif" }, { value: "expired", label: "Échu" }] },
        { name: "note", label: "Note", type: "textarea", full: true }
      ];
    },
    label: function (row) { return (CONTRACT_LABELS[row.type] || "Contrat") + " — " + fullName(Store.employee(row.employeeId)); }
  },

  conges: {
    collection: "leaves",
    moduleKey: "conges",
    title: "Congés & absences",
    desc: "Demandes de congés, validation et soldes.",
    singular: "congé",
    idPrefix: "CG",
    icon: "calendar",
    detailRoute: "#/conge/",
    searchKeys: ["id", "reason", function (row) { return fullName(Store.employee(row.employeeId)); }],
    defaultSort: { key: "startDate", dir: "desc" },
    columns: [
      { key: "employeeId", label: "Employé", render: function (row) { return employeeCell(Store.employee(row.employeeId)); }, sortValue: function (row) { return fullName(Store.employee(row.employeeId)); } },
      { key: "type", label: "Type", render: function (row) { return '<span class="tag tag-gray plain">' + esc(LEAVE_LABELS[row.type] || row.type) + "</span>"; } },
      { key: "startDate", label: "Du", render: function (row) { return fmtDate(row.startDate); } },
      { key: "endDate", label: "Au", render: function (row) { return fmtDate(row.endDate); } },
      { key: "days", label: "Jours", align: "right" },
      { key: "status", label: "Statut", render: function (row) { return statusTag(row.status); } }
    ],
    filters: [
      { key: "type", label: "Type", options: function () { return Object.keys(LEAVE_LABELS).map(function (k) { return { value: k, label: LEAVE_LABELS[k] }; }); } },
      { key: "status", label: "Statut", options: [{ value: "pending", label: "En attente" }, { value: "approved", label: "Approuvé" }, { value: "rejected", label: "Refusé" }] }
    ],
    fields: function () {
      return [
        { name: "employeeId", label: "Employé", type: "select", required: true, options: function () { return Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; }); } },
        { name: "type", label: "Type de congé", type: "select", required: true, options: function () { return Object.keys(LEAVE_LABELS).map(function (k) { return { value: k, label: LEAVE_LABELS[k] }; }); } },
        { name: "startDate", label: "Date de début", type: "date", required: true },
        { name: "endDate", label: "Date de fin", type: "date", required: true },
        { name: "days", label: "Nombre de jours", type: "number", min: 1, required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: [{ value: "pending", label: "En attente" }, { value: "approved", label: "Approuvé" }, { value: "rejected", label: "Refusé" }] },
        { name: "reason", label: "Motif", type: "textarea", full: true }
      ];
    },
    label: function (row) { return LEAVE_LABELS[row.type] + " — " + fullName(Store.employee(row.employeeId)); }
  },

  pointage: {
    collection: "attendance",
    moduleKey: "pointage",
    title: "Pointage",
    desc: "Présences quotidiennes, retards et télétravail.",
    singular: "pointage",
    idPrefix: "PTG",
    icon: "clock",
    searchKeys: ["id", "date", function (row) { return fullName(Store.employee(row.employeeId)); }],
    defaultSort: { key: "date", dir: "desc" },
    columns: [
      { key: "date", label: "Date", render: function (row) { return fmtDate(row.date); } },
      { key: "employeeId", label: "Employé", render: function (row) { return employeeCell(Store.employee(row.employeeId)); }, sortValue: function (row) { return fullName(Store.employee(row.employeeId)); } },
      { key: "checkIn", label: "Arrivée", render: function (row) { return row.checkIn || '<span class="muted">—</span>'; } },
      { key: "checkOut", label: "Départ", render: function (row) { return row.checkOut || '<span class="muted">—</span>'; } },
      { key: "hours", label: "Heures", align: "right" },
      { key: "status", label: "Statut", render: function (row) { return attendanceTag(row.status); } }
    ],
    filters: [
      { key: "date", label: "Date", options: function () { return Store.attendanceDays().slice(0, 12); } },
      { key: "status", label: "Statut", options: ATTENDANCE_OPTIONS }
    ],
    fields: function () {
      return [
        { name: "employeeId", label: "Employé", type: "select", required: true, options: function () { return Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; }); } },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: ATTENDANCE_OPTIONS },
        { name: "checkIn", label: "Heure d'arrivée", placeholder: "08:30" },
        { name: "checkOut", label: "Heure de départ", placeholder: "17:30" },
        { name: "hours", label: "Heures travaillées", type: "number", min: 0, step: 0.5 },
        { name: "note", label: "Note", type: "textarea", full: true }
      ];
    },
    label: function (row) { return fmtDate(row.date) + " — " + fullName(Store.employee(row.employeeId)); }
  },

  paie: {
    collection: "payslips",
    moduleKey: "paie",
    title: "Paie & bulletins",
    desc: "Bulletins de paie, cotisations et net à payer.",
    singular: "bulletin",
    idPrefix: "BUL",
    icon: "wallet",
    searchKeys: ["id", "period", function (row) { return fullName(Store.employee(row.employeeId)); }],
    defaultSort: { key: "period", dir: "desc" },
    columns: [
      { key: "period", label: "Période", render: function (row) { return esc(monthLabel(row.period)); } },
      { key: "employeeId", label: "Employé", render: function (row) { return employeeCell(Store.employee(row.employeeId)); }, sortValue: function (row) { return fullName(Store.employee(row.employeeId)); } },
      { key: "gross", label: "Brut", align: "right", render: function (row) { return fmtMoney(row.gross); } },
      { key: "cnss", label: "CNSS", align: "right", render: function (row) { return fmtMoney(row.cnss); } },
      { key: "ir", label: "IR", align: "right", render: function (row) { return fmtMoney(row.ir); } },
      { key: "net", label: "Net à payer", align: "right", render: function (row) { return "<strong>" + fmtMoney(row.net) + "</strong>"; } },
      { key: "status", label: "État", render: function (row) { return payslipTag(row.status); } }
    ],
    filters: [
      { key: "period", label: "Période", options: function () { return Store.periods().map(function (p) { return { value: p, label: monthLabel(p) }; }); } },
      { key: "status", label: "État", options: [{ value: "paye", label: "Payé" }, { value: "en_preparation", label: "En préparation" }] }
    ],
    fields: function () {
      return [
        { name: "employeeId", label: "Employé", type: "select", required: true, options: function () { return Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; }); } },
        { name: "period", label: "Période (AAAA-MM)", required: true, placeholder: "2026-12" },
        { name: "gross", label: "Salaire brut", type: "number", min: 0, required: true },
        { name: "bonus", label: "Prime", type: "number", min: 0 },
        { name: "cnss", label: "CNSS", type: "number", min: 0 },
        { name: "amo", label: "AMO", type: "number", min: 0 },
        { name: "ir", label: "Impôt sur le revenu", type: "number", min: 0 },
        { name: "net", label: "Net à payer", type: "number", min: 0, required: true },
        { name: "status", label: "État", type: "select", required: true, options: [{ value: "en_preparation", label: "En préparation" }, { value: "paye", label: "Payé" }] }
      ];
    },
    label: function (row) { return monthLabel(row.period) + " — " + fullName(Store.employee(row.employeeId)); }
  },

  formations: {
    collection: "trainings",
    moduleKey: "formations",
    title: "Formations",
    desc: "Sessions, inscriptions et résultats.",
    singular: "formation",
    idPrefix: "FOR",
    icon: "cap",
    detailRoute: "#/formation/",
    searchKeys: ["id", "title", "category", "trainer", "location"],
    defaultSort: { key: "startDate", dir: "desc" },
    columns: [
      { key: "title", label: "Formation", render: function (row) { return "<strong>" + esc(row.title) + "</strong><br><small class=\"muted\">" + esc(row.category) + "</small>"; } },
      { key: "trainer", label: "Formateur" },
      { key: "startDate", label: "Dates", render: function (row) { return fmtDate(row.startDate) + (row.endDate && row.endDate !== row.startDate ? " → " + fmtDate(row.endDate) : ""); } },
      { key: "location", label: "Lieu" },
      { key: "seats", label: "Inscrits", align: "right", render: function (row) { return inscritsCount(row.id) + " / " + row.seats; }, sortValue: function (row) { return inscritsCount(row.id); } },
      { key: "status", label: "Statut", render: function (row) { return trainingTag(row.status); } }
    ],
    filters: [
      { key: "category", label: "Catégorie", options: ["HSE", "Bureautique", "Informatique", "Commercial"] },
      { key: "status", label: "Statut", options: [{ value: "planifiee", label: "Planifiée" }, { value: "terminee", label: "Terminée" }] }
    ],
    fields: function () {
      return [
        { name: "title", label: "Intitulé", required: true, full: true },
        { name: "category", label: "Catégorie", type: "select", required: true, options: ["HSE", "Bureautique", "Informatique", "Commercial"] },
        { name: "trainer", label: "Formateur", required: true },
        { name: "startDate", label: "Date de début", type: "date", required: true },
        { name: "endDate", label: "Date de fin", type: "date" },
        { name: "location", label: "Lieu", required: true },
        { name: "seats", label: "Places", type: "number", min: 1, required: true },
        { name: "cost", label: "Coût", type: "number", min: 0 },
        { name: "status", label: "Statut", type: "select", required: true, options: [{ value: "planifiee", label: "Planifiée" }, { value: "terminee", label: "Terminée" }] }
      ];
    },
    label: function (row) { return row.title; }
  },

  documents: {
    collection: "documents",
    moduleKey: "documents",
    title: "Documents",
    desc: "Contrats, certificats, politiques et échéances documentaires.",
    singular: "document",
    idPrefix: "DOC",
    icon: "folder",
    detailRoute: "#/document/",
    searchKeys: ["name", "type", "ref", "category", "description"],
    defaultSort: { key: "date", dir: "desc" },
    columns: [
      { key: "name", label: "Document", render: function (row) { return "<strong>" + esc(row.name) + "</strong><br><small class=\"muted\">" + esc(row.ref || "") + "</small>"; } },
      { key: "type", label: "Type" },
      { key: "owner", label: "Rattaché à", render: function (row) { return ownerLabel(row.owner); }, sortValue: function (row) { return ownerLabel(row.owner); } },
      { key: "date", label: "Date", render: function (row) { return fmtDate(row.date); } },
      { key: "expiry", label: "Échéance", render: function (row) { return expiryCell(row.expiry); }, sortValue: function (row) { return row.expiry || "9999-12-31"; } },
      { key: "status", label: "État", render: function (row) { return documentTag(row); } }
    ],
    filters: [
      { key: "category", label: "Catégorie", options: ["RH", "HSE", "Achats", "Informatique", "Logistique", "Maintenance"] },
      { key: "type", label: "Type", options: ["Politique interne", "Contrat", "Certificat", "Attestation", "Procédure", "Convention", "Rapport"] }
    ],
    fields: function () {
      return [
        { name: "name", label: "Nom du document", required: true, full: true },
        { name: "type", label: "Type", type: "select", required: true, options: ["Politique interne", "Contrat", "Certificat", "Attestation", "Procédure", "Convention", "Rapport", "Assurance", "Référentiel", "Fiche de poste", "Contrat fournisseur"] },
        { name: "ref", label: "Référence" },
        { name: "category", label: "Catégorie", type: "select", required: true, options: ["RH", "HSE", "Achats", "Informatique", "Logistique", "Maintenance"] },
        { name: "owner", label: "Rattaché à", type: "select", required: true, options: ownerOptions },
        { name: "date", label: "Date du document", type: "date", required: true },
        { name: "expiry", label: "Échéance", type: "date" },
        { name: "status", label: "État", type: "select", required: true, options: [{ value: "valide", label: "Valide" }, { value: "a_renouveler", label: "À renouveler" }, { value: "expire_bientot", label: "Expire bientôt" }] },
        { name: "description", label: "Description", type: "textarea", full: true }
      ];
    },
    label: function (row) { return row.name; }
  },

  demandes: {
    collection: "requests",
    moduleKey: "demandes",
    title: "Demandes & validations",
    desc: "Matériel, télétravail, avances, déplacements et formations.",
    singular: "demande",
    idPrefix: "DEM",
    icon: "check-square",
    detailRoute: "#/demande/",
    searchKeys: ["id", "subject", "detail", function (row) { return fullName(Store.employee(row.employeeId)); }],
    defaultSort: { key: "createdAt", dir: "desc" },
    columns: [
      { key: "subject", label: "Demande", render: function (row) { return "<strong>" + esc(row.subject) + "</strong><br><small class=\"muted\">" + esc(REQUEST_LABELS[row.type] || row.type) + "</small>"; } },
      { key: "employeeId", label: "Demandeur", render: function (row) { return employeeCell(Store.employee(row.employeeId)); }, sortValue: function (row) { return fullName(Store.employee(row.employeeId)); } },
      { key: "createdAt", label: "Déposée le", render: function (row) { return fmtDate(row.createdAt); } },
      { key: "priority", label: "Priorité", render: function (row) { return priorityTag(row.priority); } },
      { key: "status", label: "Statut", render: function (row) { return requestTag(row.status); } }
    ],
    filters: [
      { key: "type", label: "Type", options: function () { return Object.keys(REQUEST_LABELS).map(function (k) { return { value: k, label: REQUEST_LABELS[k] }; }); } },
      { key: "status", label: "Statut", options: [{ value: "en_attente", label: "En attente" }, { value: "approuvee", label: "Approuvée" }, { value: "refusee", label: "Refusée" }] }
    ],
    fields: function () {
      return [
        { name: "subject", label: "Objet", required: true, full: true },
        { name: "type", label: "Type", type: "select", required: true, options: function () { return Object.keys(REQUEST_LABELS).map(function (k) { return { value: k, label: REQUEST_LABELS[k] }; }); } },
        { name: "employeeId", label: "Demandeur", type: "select", required: true, options: function () { return Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; }); } },
        { name: "createdAt", label: "Date de la demande", type: "date", required: true },
        { name: "priority", label: "Priorité", type: "select", required: true, options: [{ value: "basse", label: "Basse" }, { value: "normale", label: "Normale" }, { value: "haute", label: "Haute" }] },
        { name: "status", label: "Statut", type: "select", required: true, options: [{ value: "en_attente", label: "En attente" }, { value: "approuvee", label: "Approuvée" }, { value: "refusee", label: "Refusée" }] },
        { name: "detail", label: "Détail", type: "textarea", full: true }
      ];
    },
    label: function (row) { return row.subject; }
  },

  /* --------------------------------------------------------------- stock */
  articles: {
    collection: "items",
    moduleKey: "articles",
    title: "Articles",
    desc: "Catalogue du stock, seuils d'alerte et codes QR.",
    singular: "article",
    idPrefix: "ART",
    icon: "box",
    detailRoute: "#/article/",
    searchKeys: ["name", "code", "category", "location", "description"],
    defaultSort: { key: "code", dir: "asc" },
    columns: [
      { key: "code", label: "Code" },
      { key: "name", label: "Article", render: function (row) { return "<strong>" + esc(row.name) + "</strong><br><small class=\"muted\">" + esc(row.category) + "</small>"; } },
      { key: "location", label: "Emplacement" },
      { key: "quantity", label: "Stock", align: "right", render: function (row) { return stockCell(row); }, sortValue: function (row) { return Number(row.quantity); } },
      { key: "minQuantity", label: "Seuil", align: "right" },
      { key: "unitPrice", label: "Prix unitaire", align: "right", render: function (row) { return fmtMoney(row.unitPrice); } },
      { key: "status", label: "État", render: function (row) { return row.status === "discontinued" ? statusTag("discontinued") : stockTag(row); } }
    ],
    filters: [
      { key: "category", label: "Catégorie", options: function () { return uniqueValues(Store.data.items, "category"); } },
      { key: "location", label: "Emplacement", options: function () { return uniqueValues(Store.data.items, "location"); } },
      { key: "alert", label: "Alerte", options: [{ value: "low", label: "Stock bas" }] },
      { key: "status", label: "État", options: [{ value: "active", label: "Actif" }, { value: "discontinued", label: "Abandonné" }] }
    ],
    fields: function () {
      return [
        { name: "name", label: "Désignation", required: true, full: true },
        { name: "code", label: "Code article", required: true, placeholder: "ART-0000" },
        { name: "category", label: "Catégorie", type: "select", required: true, options: function () { return uniqueValues(Store.data.items, "category"); } },
        { name: "quantity", label: "Quantité en stock", type: "number", min: 0, required: true },
        { name: "minQuantity", label: "Seuil d'alerte", type: "number", min: 0, required: true },
        { name: "unit", label: "Unité", required: true, placeholder: "unité, boîte, ramette…" },
        { name: "unitPrice", label: "Prix unitaire", type: "number", min: 0, step: 0.01, required: true },
        { name: "supplierId", label: "Fournisseur", type: "select", options: function () { return Store.data.suppliers.map(function (s) { return { value: s.id, label: s.name }; }); } },
        { name: "location", label: "Emplacement", required: true },
        { name: "status", label: "État", type: "select", required: true, options: [{ value: "active", label: "Actif" }, { value: "discontinued", label: "Abandonné" }] },
        { name: "description", label: "Description", type: "textarea", full: true }
      ];
    },
    label: function (row) { return row.name; }
  },

  mouvements: {
    collection: "movements",
    moduleKey: "mouvements",
    title: "Mouvements",
    desc: "Entrées et sorties de stock, avec référence de bon.",
    singular: "mouvement",
    idPrefix: "MVT",
    icon: "swap",
    searchKeys: ["id", "reference", "note", "user", function (row) { const item = Store.find("items", row.itemId); return item ? item.name + " " + item.code : ""; }],
    defaultSort: { key: "date", dir: "desc" },
    columns: [
      { key: "date", label: "Date", render: function (row) { return fmtDate(row.date); } },
      { key: "itemId", label: "Article", render: function (row) { const item = Store.find("items", row.itemId); return item ? "<strong>" + esc(item.name) + "</strong><br><small class=\"muted\">" + esc(item.code) + "</small>" : "—"; }, sortValue: function (row) { const item = Store.find("items", row.itemId); return item ? item.name : ""; } },
      { key: "type", label: "Sens", render: function (row) { return '<span class="tag ' + (row.type === "entree" ? "tag-green" : "tag-amber") + '">' + esc(MOVEMENT_LABELS[row.type]) + "</span>"; } },
      { key: "quantity", label: "Quantité", align: "right" },
      { key: "reference", label: "Bon" },
      { key: "user", label: "Par" }
    ],
    filters: [
      { key: "type", label: "Sens", options: [{ value: "entree", label: "Entrée" }, { value: "sortie", label: "Sortie" }] }
    ],
    fields: function () {
      return [
        { name: "itemId", label: "Article", type: "select", required: true, options: function () { return Store.data.items.map(function (i) { return { value: i.id, label: i.code + " — " + i.name }; }); } },
        { name: "type", label: "Sens", type: "select", required: true, options: [{ value: "entree", label: "Entrée" }, { value: "sortie", label: "Sortie" }] },
        { name: "quantity", label: "Quantité", type: "number", min: 1, required: true },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "reference", label: "Référence du bon", placeholder: "BON-2026-0000" },
        { name: "note", label: "Note", type: "textarea", full: true }
      ];
    },
    label: function (row) { return MOVEMENT_LABELS[row.type] + " de " + row.quantity; }
  },

  fournisseurs: {
    collection: "suppliers",
    moduleKey: "fournisseurs",
    title: "Fournisseurs",
    desc: "Contacts, catégories et volume d'achats.",
    singular: "fournisseur",
    idPrefix: "FRN",
    icon: "truck",
    detailRoute: "#/fournisseur/",
    searchKeys: ["name", "contact", "email", "phone", "city", "category"],
    defaultSort: { key: "name", dir: "asc" },
    columns: [
      { key: "name", label: "Fournisseur", render: function (row) { return "<strong>" + esc(row.name) + "</strong><br><small class=\"muted\">" + esc(row.category) + "</small>"; } },
      { key: "contact", label: "Contact" },
      { key: "email", label: "E-mail", render: function (row) { return '<a href="mailto:' + esc(row.email) + '">' + esc(row.email) + "</a>"; } },
      { key: "phone", label: "Téléphone" },
      { key: "city", label: "Ville" },
      { key: "spend", label: "Achats", align: "right", render: function (row) { return fmtMoney(supplierSpend(row.id)); }, sortValue: function (row) { return supplierSpend(row.id); } }
    ],
    filters: [{ key: "category", label: "Catégorie", options: function () { return uniqueValues(Store.data.suppliers, "category"); } }],
    fields: function () {
      return [
        { name: "name", label: "Raison sociale", required: true, full: true },
        { name: "category", label: "Catégorie", required: true },
        { name: "contact", label: "Personne de contact", required: true },
        { name: "email", label: "E-mail", type: "email", required: true },
        { name: "phone", label: "Téléphone", type: "tel", required: true },
        { name: "city", label: "Ville", required: true }
      ];
    },
    label: function (row) { return row.name; }
  },

  commandes: {
    collection: "purchaseOrders",
    moduleKey: "commandes",
    title: "Commandes d'achat",
    desc: "Bons de commande, réceptions et statuts fournisseurs.",
    singular: "commande",
    idPrefix: "CMD",
    icon: "cart",
    detailRoute: "#/commande/",
    searchKeys: ["id", "reference", "note", "requestedBy", function (row) { const s = Store.supplier(row.supplierId); return s ? s.name : ""; }],
    defaultSort: { key: "createdAt", dir: "desc" },
    columns: [
      { key: "reference", label: "Référence" },
      { key: "supplierId", label: "Fournisseur", render: function (row) { const s = Store.supplier(row.supplierId); return s ? esc(s.name) : "—"; }, sortValue: function (row) { const s = Store.supplier(row.supplierId); return s ? s.name : ""; } },
      { key: "createdAt", label: "Créée le", render: function (row) { return fmtDate(row.createdAt); } },
      { key: "expectedAt", label: "Livraison prévue", render: function (row) { return fmtDate(row.expectedAt); } },
      { key: "total", label: "Montant", align: "right", render: function (row) { return fmtMoney(Store.orderTotal(row)); }, sortValue: function (row) { return Store.orderTotal(row); } },
      { key: "status", label: "Statut", render: function (row) { return orderTag(row.status); } }
    ],
    filters: [
      { key: "status", label: "Statut", options: ORDER_STATUS_OPTIONS },
      { key: "supplierId", label: "Fournisseur", options: function () { return Store.data.suppliers.map(function (s) { return { value: s.id, label: s.name }; }); } }
    ],
    fields: function () {
      return [
        { name: "reference", label: "Référence", required: true, placeholder: "BC-2026-0000" },
        { name: "supplierId", label: "Fournisseur", type: "select", required: true, options: function () { return Store.data.suppliers.map(function (s) { return { value: s.id, label: s.name }; }); } },
        { name: "createdAt", label: "Date de création", type: "date", required: true },
        { name: "expectedAt", label: "Livraison prévue", type: "date" },
        { name: "requestedBy", label: "Demandé par", required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: ORDER_STATUS_OPTIONS },
        { name: "note", label: "Note", type: "textarea", full: true }
      ];
    },
    label: function (row) { return row.reference; }
  },

  factures: {
    collection: "invoices",
    moduleKey: "factures",
    title: "Factures",
    desc: "Factures fournisseurs, échéances et paiements.",
    singular: "facture",
    idPrefix: "FAC",
    icon: "receipt",
    detailRoute: "#/facture/",
    searchKeys: ["id", "number", "category", function (row) { const s = Store.supplier(row.supplierId); return s ? s.name : ""; }],
    defaultSort: { key: "dueDate", dir: "asc" },
    columns: [
      { key: "number", label: "Numéro" },
      { key: "supplierId", label: "Fournisseur", render: function (row) { const s = Store.supplier(row.supplierId); return s ? esc(s.name) : "—"; }, sortValue: function (row) { const s = Store.supplier(row.supplierId); return s ? s.name : ""; } },
      { key: "issueDate", label: "Émise le", render: function (row) { return fmtDate(row.issueDate); } },
      { key: "dueDate", label: "Échéance", render: function (row) { return fmtDate(row.dueDate); } },
      { key: "amount", label: "Montant", align: "right", render: function (row) { return fmtMoney(row.amount); } },
      { key: "status", label: "Statut", render: function (row) { return invoiceTag(row.status); } }
    ],
    filters: [
      { key: "status", label: "Statut", options: [{ value: "a_payer", label: "À payer" }, { value: "en_retard", label: "En retard" }, { value: "payee", label: "Payée" }] },
      { key: "category", label: "Catégorie", options: function () { return uniqueValues(Store.data.invoices, "category"); } }
    ],
    fields: function () {
      return [
        { name: "number", label: "Numéro de facture", required: true },
        { name: "supplierId", label: "Fournisseur", type: "select", required: true, options: function () { return Store.data.suppliers.map(function (s) { return { value: s.id, label: s.name }; }); } },
        { name: "category", label: "Catégorie", required: true },
        { name: "amount", label: "Montant", type: "number", min: 0, step: 0.01, required: true },
        { name: "issueDate", label: "Date d'émission", type: "date", required: true },
        { name: "dueDate", label: "Date d'échéance", type: "date", required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: [{ value: "a_payer", label: "À payer" }, { value: "en_retard", label: "En retard" }, { value: "payee", label: "Payée" }] }
      ];
    },
    label: function (row) { return row.number; }
  },

  actifs: {
    collection: "assets",
    moduleKey: "actifs",
    title: "Parc & équipements",
    desc: "Ordinateurs, téléphones, véhicules et badges affectés au personnel.",
    singular: "équipement",
    idPrefix: "ACT",
    icon: "laptop",
    detailRoute: "#/actif/",
    searchKeys: ["label", "serial", "type", "site", function (row) { const e = Store.employee(row.employeeId); return e ? fullName(e) : ""; }],
    defaultSort: { key: "label", dir: "asc" },
    columns: [
      { key: "label", label: "Équipement", render: function (row) { return "<strong>" + esc(row.label) + "</strong><br><small class=\"muted\">" + esc(row.serial) + "</small>"; } },
      { key: "type", label: "Type", render: function (row) { return '<span class="tag tag-gray plain">' + esc(ASSET_LABELS[row.type] || row.type) + "</span>"; } },
      { key: "employeeId", label: "Affecté à", render: function (row) { const e = Store.employee(row.employeeId); return e ? esc(fullName(e)) : '<span class="muted">Non affecté</span>'; }, sortValue: function (row) { const e = Store.employee(row.employeeId); return e ? fullName(e) : ""; } },
      { key: "site", label: "Site" },
      { key: "warrantyEnd", label: "Garantie", render: function (row) { return row.warrantyEnd ? fmtDate(row.warrantyEnd) : "—"; } },
      { key: "value", label: "Valeur", align: "right", render: function (row) { return fmtMoney(row.value); } },
      { key: "status", label: "Statut", render: function (row) { return assetTag(row.status); } }
    ],
    filters: [
      { key: "type", label: "Type", options: function () { return Object.keys(ASSET_LABELS).map(function (k) { return { value: k, label: ASSET_LABELS[k] }; }); } },
      { key: "status", label: "Statut", options: [{ value: "en_service", label: "En service" }, { value: "en_stock", label: "En stock" }, { value: "en_reparation", label: "En réparation" }] },
      { key: "site", label: "Site", options: function () { return window.SEED.SITES; } }
    ],
    fields: function () {
      return [
        { name: "label", label: "Désignation", required: true, full: true },
        { name: "type", label: "Type", type: "select", required: true, options: function () { return Object.keys(ASSET_LABELS).map(function (k) { return { value: k, label: ASSET_LABELS[k] }; }); } },
        { name: "serial", label: "Numéro de série", required: true },
        { name: "employeeId", label: "Affecté à", type: "select", options: function () { return [{ value: "", label: "Non affecté" }].concat(Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; })); } },
        { name: "site", label: "Site", type: "select", required: true, options: function () { return window.SEED.SITES; } },
        { name: "purchaseDate", label: "Date d'achat", type: "date", required: true },
        { name: "warrantyEnd", label: "Fin de garantie", type: "date" },
        { name: "value", label: "Valeur d'acquisition", type: "number", min: 0, required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: [{ value: "en_service", label: "En service" }, { value: "en_stock", label: "En stock" }, { value: "en_reparation", label: "En réparation" }, { value: "reforme", label: "Réformé" }] }
      ];
    },
    label: function (row) { return row.label; }
  },

  journal: {
    collection: "activity",
    moduleKey: "journal",
    title: "Journal d'activité",
    desc: "Historique horodaté des actions réalisées dans l'application.",
    singular: "entrée",
    idPrefix: "ACT",
    icon: "activity",
    readonly: true,
    searchKeys: ["label", "userName", "module", "target"],
    defaultSort: { key: "ts", dir: "desc" },
    columns: [
      { key: "ts", label: "Horodatage", render: function (row) { return '<span class="nowrap">' + fmtDateTime(row.ts) + "</span>"; } },
      { key: "userName", label: "Utilisateur" },
      { key: "module", label: "Module", render: function (row) { return '<span class="tag tag-gray plain">' + esc(moduleLabel(row.module)) + "</span>"; } },
      { key: "action", label: "Action", render: function (row) { return esc(ACTION_LABELS[row.action] || row.action); } },
      { key: "label", label: "Détail" }
    ],
    filters: [
      { key: "module", label: "Module", options: function () { return uniqueValues(Store.data.activity, "module").map(function (m) { return { value: m, label: moduleLabel(m) }; }); } },
      { key: "action", label: "Action", options: function () { return Object.keys(ACTION_LABELS).map(function (k) { return { value: k, label: ACTION_LABELS[k] }; }); } }
    ]
  }
};

/* ---------------------------------------------------------- libellés vues */
const ACTION_LABELS = {
  create: "Création",
  update: "Modification",
  delete: "Suppression",
  login: "Connexion",
  logout: "Déconnexion",
  approve: "Validation",
  reject: "Refus"
};



const REQUEST_LABELS = {
  materiel: "Matériel",
  teletravail: "Télétravail",
  avance: "Avance sur salaire",
  formation: "Formation",
  deplacement: "Déplacement",
  conge_exceptionnel: "Congé exceptionnel",
  achat: "Achat"
};

const ASSET_LABELS = {
  ordinateur: "Ordinateur",
  telephone: "Téléphone",
  vehicule: "Véhicule",
  peripherique: "Périphérique",
  badge: "Badge d'accès"
};

function moduleLabel(key) {
  const module = MODULES.find(function (m) { return m.key === key; });
  if (module) return module.label;
  if (key === "auth") return "Authentification";
  return key;
}

function monthLabel(period) {
  if (!period) return "—";
  const parts = String(period).split("-");
  const month = parseInt(parts[1], 10);
  if (!month || month < 1 || month > 12) return period;
  return MONTHS_FR[month - 1].charAt(0).toUpperCase() + MONTHS_FR[month - 1].slice(1) + " " + parts[0];
}

function attendanceTag(status) {
  const map = {
    present: ["Présent", "tag-green"],
    retard: ["Retard", "tag-amber"],
    teletravail: ["Télétravail", "tag-blue"],
    absent: ["Absent", "tag-red"],
    conge: ["Congé", "tag-gray"]
  };
  const meta = map[status] || ["—", "tag-gray"];
  return '<span class="tag ' + meta[1] + '">' + meta[0] + "</span>";
}

function payslipTag(status) {
  return status === "paye"
    ? '<span class="tag tag-green">Payé</span>'
    : '<span class="tag tag-amber">En préparation</span>';
}

function trainingTag(status) {
  return status === "terminee"
    ? '<span class="tag tag-green">Terminée</span>'
    : '<span class="tag tag-blue">Planifiée</span>';
}

function orderTag(status) {
  const map = {
    brouillon: "tag-gray",
    envoyee: "tag-blue",
    partielle: "tag-amber",
    recue: "tag-green",
    annulee: "tag-red"
  };
  const label = (ORDER_STATUS_OPTIONS.find(function (o) { return o.value === status; }) || {}).label || status;
  return '<span class="tag ' + (map[status] || "tag-gray") + '">' + esc(label) + "</span>";
}

function invoiceTag(status) {
  const map = { a_payer: ["À payer", "tag-blue"], en_retard: ["En retard", "tag-red"], payee: ["Payée", "tag-green"] };
  const meta = map[status] || ["—", "tag-gray"];
  return '<span class="tag ' + meta[1] + '">' + meta[0] + "</span>";
}

function requestTag(status) {
  const map = { en_attente: ["En attente", "tag-amber"], approuvee: ["Approuvée", "tag-green"], refusee: ["Refusée", "tag-red"] };
  const meta = map[status] || ["—", "tag-gray"];
  return '<span class="tag ' + meta[1] + '">' + meta[0] + "</span>";
}

function priorityTag(priority) {
  const map = { basse: ["Basse", "tag-gray"], normale: ["Normale", "tag-blue"], haute: ["Haute", "tag-red"] };
  const meta = map[priority] || ["—", "tag-gray"];
  return '<span class="tag ' + meta[1] + ' plain">' + meta[0] + "</span>";
}

function assetTag(status) {
  const map = { en_service: ["En service", "tag-green"], en_stock: ["En stock", "tag-gray"], en_reparation: ["En réparation", "tag-amber"], reforme: ["Réformé", "tag-red"] };
  const meta = map[status] || ["—", "tag-gray"];
  return '<span class="tag ' + meta[1] + '">' + meta[0] + "</span>";
}

function stockTag(item) {
  const quantity = Number(item.quantity);
  const min = Number(item.minQuantity);
  if (quantity === 0) return '<span class="tag tag-red">Rupture</span>';
  if (quantity <= min) return '<span class="tag tag-amber">Stock bas</span>';
  return '<span class="tag tag-green">Disponible</span>';
}

function stockCell(item) {
  const quantity = Number(item.quantity);
  const min = Number(item.minQuantity);
  const cls = quantity === 0 ? "var(--danger)" : quantity <= min ? "var(--warn)" : "var(--ink)";
  return '<span style="color:' + cls + ';font-weight:650">' + fmtNumber(quantity) + "</span> <small class=\"muted\">" + esc(item.unit) + "</small>";
}

function documentTag(doc) {
  if (!doc.expiry) return '<span class="tag tag-green">Valide</span>';
  const left = daysUntil(doc.expiry);
  if (left === null) return '<span class="tag tag-green">Valide</span>';
  if (left < 0) return '<span class="tag tag-red">Expiré</span>';
  if (left <= 45) return '<span class="tag tag-amber">Expire dans ' + left + " j</span>";
  return '<span class="tag tag-green">Valide</span>';
}

function expiryCell(expiry) {
  if (!expiry) return '<span class="muted">Sans échéance</span>';
  const left = daysUntil(expiry);
  const suffix = left === null ? "" : left < 0 ? " (dépassée)" : " (dans " + left + " j)";
  return fmtDate(expiry) + '<small class="muted">' + suffix + "</small>";
}

function ownerLabel(ownerId) {
  if (!ownerId) return '<span class="muted">—</span>';
  if (ownerId === "org") return "Entreprise";
  const employee = Store.employee(ownerId);
  if (employee) return esc(fullName(employee));
  const supplier = Store.supplier(ownerId);
  if (supplier) return esc(supplier.name);
  return '<span class="muted">—</span>';
}

function ownerOptions() {
  const options = [{ value: "org", label: "Entreprise" }];
  Store.data.employees.forEach(function (e) { options.push({ value: e.id, label: "Employé — " + fullName(e) }); });
  Store.data.suppliers.forEach(function (s) { options.push({ value: s.id, label: "Fournisseur — " + s.name }); });
  return options;
}

function uniqueValues(rows, key) {
  const set = {};
  rows.forEach(function (row) { if (row[key]) set[row[key]] = true; });
  return Object.keys(set).sort();
}

function inscritsCount(trainingId) {
  return Store.data.enrollments.filter(function (i) { return i.trainingId === trainingId; }).length;
}

function supplierSpend(supplierId) {
  return Store.data.invoices
    .filter(function (i) { return i.supplierId === supplierId; })
    .reduce(function (sum, i) { return sum + Number(i.amount || 0); }, 0);
}
