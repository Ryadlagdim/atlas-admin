/* ==========================================================================
   Atlas Admin — pages sur mesure (1/2) : tableau de bord, alertes, rapports,
   annuaire, départements.
   ========================================================================== */

const PAGES = {};

function frLongDate(date) {
  const d = date || new Date();
  return DAYS_FR[d.getDay()] + " " + d.getDate() + " " + MONTHS_FR[d.getMonth()] + " " + d.getFullYear();
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bonjour";
  if (hour < 18) return "Bon après-midi";
  return "Bonsoir";
}

function kpiCard(options) {
  return '<div class="card kpi"><div class="kpi-top"><span class="kpi-label">' + esc(options.label) + '</span>' +
    '<span class="kpi-icon ' + (options.tone || "") + '">' + icon(options.icon || "grid") + "</span></div>" +
    '<div class="kpi-value">' + options.value + "</div>" +
    '<div class="kpi-foot">' + (options.foot || "") + "</div></div>";
}

/* --------------------------------------------------------- tableau de bord */
PAGES.dashboard = function (container) {
  const active = Store.activeEmployees();
  const expiring = Store.expiringContracts();
  const pendingLeaves = Store.pendingLeaves();
  const lowStock = Store.lowStockItems();
  const alerts = Store.notifications();
  const totals = Store.invoiceTotals();
  const pendingRequests = Store.data.requests.filter(function (r) { return r.status === "en_attente"; });
  const departments = Store.headcountByDepartment();
  const stockByCategory = Store.stockByCategory().slice(0, 6);
  const months = Store.monthlyMovements(6);
  const attendanceRate = Store.attendanceRate();

  container.innerHTML =
    pageHead({
      title: greeting() + (Store.user ? ", " + Store.user.name.split(" ")[0] : "") + ".",
      desc: frLongDate() + " · vue d'ensemble de l'activité administrative."
    }) +
    '<div class="stack">' +
      '<div class="grid grid-kpi">' +
        kpiCard({ label: "Effectif actif", icon: "users", value: fmtNumber(active.length), foot: Store.data.employees.length + " fiches au total", tone: "" }) +
        kpiCard({ label: "Contrats à échéance", icon: "file", value: fmtNumber(expiring.length), foot: "dans les " + (Store.data.settings.contractAlertDays || 60) + " prochains jours", tone: expiring.length ? "warn" : "ok" }) +
        kpiCard({ label: "Congés en attente", icon: "calendar", value: fmtNumber(pendingLeaves.length), foot: "à valider par les RH", tone: pendingLeaves.length ? "warn" : "ok" }) +
        kpiCard({ label: "Valeur du stock", icon: "box", value: fmtMoney(Store.stockValue()), foot: fmtNumber(Store.stockUnits()) + " unités · " + lowStock.length + " alerte(s)", tone: "" }) +
        kpiCard({ label: "Factures en retard", icon: "receipt", value: fmtMoney(totals.en_retard), foot: Store.data.invoices.filter(function (i) { return i.status === "en_retard"; }).length + " facture(s) échue(s)", tone: totals.en_retard ? "danger" : "ok" }) +
        kpiCard({ label: "Taux de présence", icon: "clock", value: attendanceRate + " %", foot: "12 derniers jours ouvrés", tone: attendanceRate >= 90 ? "ok" : "warn" }) +
      "</div>" +

      '<div class="grid grid-2">' +
        card({
          title: "Effectif par département",
          actions: '<a class="btn btn-sm" href="#/departements">Voir l\'organigramme</a>',
          body: barsHTML(departments)
        }) +
        card({
          title: "Valeur du stock par catégorie",
          actions: '<a class="btn btn-sm" href="#/articles">Voir le stock</a>',
          body: donutHTML(stockByCategory, { format: fmtMoney })
        }) +
      "</div>" +

      '<div class="grid grid-2">' +
        card({
          title: "Mouvements de stock — 6 derniers mois",
          actions: '<a class="btn btn-sm" href="#/mouvements">Détail</a>',
          body: sparkHTML(months) + '<div class="spark-axis" style="margin-top:10px"><span class="muted small">Barre foncée : entrées · barre claire : sorties</span></div>'
        }) +
        card({
          title: "Alertes prioritaires",
          actions: '<a class="btn btn-sm" href="#/alertes">Tout voir (' + alerts.length + ")</a>",
          body: alerts.length ? '<ul class="list-plain">' + alerts.slice(0, 5).map(function (alert) {
            return '<li class="list-row"><span class="kpi-icon ' + (alert.severity === "danger" ? "danger" : alert.severity === "warn" ? "warn" : "") + '">' + icon(alert.kind === "stock" ? "box" : alert.kind === "facture" ? "receipt" : alert.kind === "contrat" ? "file" : alert.kind === "document" ? "folder" : "check-square") + "</span>" +
              '<div class="grow"><strong><a href="' + alert.route + '">' + esc(alert.title) + "</a></strong><small>" + esc(alert.detail) + "</small></div></li>";
          }).join("") + "</ul>" : '<p class="muted small">Aucune alerte : tout est à jour.</p>'
        }) +
      "</div>" +

      '<div class="grid grid-2">' +
        card({
          title: "Activité récente",
          actions: '<a class="btn btn-sm" href="#/journal">Journal complet</a>',
          body: activityList(Store.data.activity, 6)
        }) +
        card({
          title: "Demandes en attente de validation",
          actions: '<a class="btn btn-sm" href="#/demandes">Ouvrir</a>',
          body: pendingRequests.length ? '<ul class="list-plain">' + pendingRequests.slice(0, 5).map(function (request) {
            const employee = Store.employee(request.employeeId);
            return '<li class="list-row"><div class="grow"><strong><a href="#/demande/' + request.id + '">' + esc(request.subject) + "</a></strong><small>" + esc(employee ? fullName(employee) : "") + " · " + esc(REQUEST_LABELS[request.type] || request.type) + " · " + relativeTime(request.createdAt) + "</small></div>" + priorityTag(request.priority) + "</li>";
          }).join("") + "</ul>" : '<p class="muted small">Aucune demande en attente.</p>'
        }) +
      "</div>" +
    "</div>";
  hydrateQR(container);
};

/* ---------------------------------------------------------------- alertes */
PAGES.alerts = function (container) {
  const alerts = Store.notifications();
  const groups = [
    { key: "danger", label: "Critique", tone: "danger" },
    { key: "warn", label: "À traiter", tone: "warn" },
    { key: "info", label: "Pour information", tone: "" }
  ];

  container.innerHTML =
    pageHead({
      title: "Alertes",
      desc: "Calculées en direct à partir des contrats, du stock, des congés, des demandes, des factures et des documents.",
      actions: '<button class="btn" data-refresh>Actualiser</button>'
    }) +
    (alerts.length ? '<div class="stack">' + groups.map(function (group) {
      const items = alerts.filter(function (alert) { return alert.severity === group.key; });
      if (!items.length) return "";
      return card({
        title: group.label + " (" + items.length + ")",
        body: '<ul class="list-plain">' + items.map(function (alert) {
          return '<li class="list-row"><span class="kpi-icon ' + group.tone + '">' + icon(alert.kind === "stock" ? "box" : alert.kind === "facture" ? "receipt" : alert.kind === "contrat" ? "file" : alert.kind === "document" ? "folder" : "check-square") + "</span>" +
            '<div class="grow"><strong><a href="' + alert.route + '">' + esc(alert.title) + "</a></strong><small>" + esc(alert.detail) + "</small></div>" +
            '<span class="tag tag-gray plain">' + esc(keyLabel(alert.kind) || alert.kind) + "</span></li>";
        }).join("") + "</ul>"
      });
    }).join("") + "</div>" : card({ body: emptyBlock("Aucune alerte", "Tout est à jour.") }));

  const refresh = container.querySelector("[data-refresh]");
  if (refresh) refresh.addEventListener("click", function () { renderRoute(); toast("Alertes actualisées.", "ok"); });
};

/* --------------------------------------------------------------- rapports */
PAGES.reports = function (container) {
  const departments = Store.headcountByDepartment();
  const payrollByDepartment = {};
  Store.data.employees.forEach(function (employee) {
    if (employee.status === "terminated") return;
    payrollByDepartment[employee.department] = (payrollByDepartment[employee.department] || 0) + Number(employee.salary || 0);
  });
  const payrollRows = Object.keys(payrollByDepartment).map(function (key) {
    return { label: key, value: payrollByDepartment[key] };
  }).sort(function (a, b) { return b.value - a.value; });

  const leaveTypes = {};
  Store.data.leaves.forEach(function (leave) {
    leaveTypes[leave.type] = (leaveTypes[leave.type] || 0) + Number(leave.days || 0);
  });
  const leaveRows = Object.keys(leaveTypes).map(function (key) {
    return { label: LEAVE_LABELS[key] || key, value: leaveTypes[key] };
  }).sort(function (a, b) { return b.value - a.value; });

  const spendBySupplier = Store.data.suppliers.map(function (supplier) {
    return { label: supplier.name, value: supplierSpend(supplier.id) };
  }).sort(function (a, b) { return b.value - a.value; }).slice(0, 6);

  const exports = [
    { key: "employes", label: "Employés" },
    { key: "contrats", label: "Contrats" },
    { key: "conges", label: "Congés" },
    { key: "pointage", label: "Pointage" },
    { key: "paie", label: "Bulletins de paie" },
    { key: "articles", label: "Stock" },
    { key: "mouvements", label: "Mouvements" },
    { key: "fournisseurs", label: "Fournisseurs" },
    { key: "commandes", label: "Commandes" },
    { key: "factures", label: "Factures" },
    { key: "actifs", label: "Parc matériel" },
    { key: "journal", label: "Journal d'activité" }
  ];

  container.innerHTML =
    pageHead({
      title: "Rapports & exports",
      desc: "Synthèses calculées sur les données locales, et exports CSV pour vos tableurs.",
      actions: '<button class="btn" data-print>Imprimer</button><button class="btn btn-primary" data-export-json>Exporter tout (JSON)</button>'
    }) +
    '<div class="stack">' +
      '<div class="grid grid-2">' +
        card({ title: "Masse salariale brute par département", body: barsHTML(payrollRows, { format: fmtMoney }) }) +
        card({ title: "Jours de congé par type", body: barsHTML(leaveRows) })
      "</div>" +
      '<div class="grid grid-2">' +
        card({ title: "Achats facturés par fournisseur", body: barsHTML(spendBySupplier, { format: fmtMoney }) }) +
        card({ title: "Effectif par département", body: barsHTML(departments) })
      "</div>" +
      card({
        title: "Exports CSV",
        body: '<div style="display:flex;gap:8px;flex-wrap:wrap">' + exports.map(function (item) {
          return '<button class="btn btn-sm" data-export-key="' + item.key + '">' + icon("download") + " " + esc(item.label) + "</button>";
        }).join("") + "</div>" +
          '<p class="hint">Le fichier CSV est généré dans le navigateur, encodé en UTF-8 avec séparateur point-virgule pour Excel.</p>'
      }) +
      card({
        title: "Synthèse",
        body: infoGrid([
          ["Employés", Store.data.employees.length],
          ["Masse salariale mensuelle", fmtMoney(payrollRows.reduce(function (sum, row) { return sum + row.value; }, 0))],
          ["Valeur du stock", fmtMoney(Store.stockValue())],
          ["Articles sous le seuil", Store.lowStockItems().length],
          ["Contrats actifs", Store.data.contracts.filter(function (c) { return c.status === "active"; }).length],
          ["Formations planifiées", Store.data.trainings.filter(function (t) { return t.status === "planifiee"; }).length]
        ])
      }) +
    "</div>";

  container.querySelectorAll("[data-export-key]").forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.dataset.exportKey;
      const config = REGISTRY[key];
      const rows = Store.all(config.collection);
      downloadCSV(key + ".csv", config.columns.map(function (column) {
        return {
          label: column.label,
          value: function (row) {
            if (column.key === "employeeId") { const e = Store.employee(row.employeeId); return e ? fullName(e) : row.employeeId; }
            if (column.key === "supplierId") { const s = Store.supplier(row.supplierId); return s ? s.name : row.supplierId; }
            if (column.key === "itemId") { const i = Store.find("items", row.itemId); return i ? i.name : row.itemId; }
            return row[column.key];
          }
        };
      }), rows);
      toast("Export « " + button.textContent.trim() + " » généré.", "ok");
    });
  });

  const exportJson = container.querySelector("[data-export-json]");
  if (exportJson) exportJson.addEventListener("click", function () {
    downloadFile("atlas-admin-" + todayISO() + ".json", Store.exportJSON(), "application/json");
    Store.log("rapports", "export", null, "Export complet des données (JSON)");
    toast("Sauvegarde JSON téléchargée.", "ok");
  });

  const print = container.querySelector("[data-print]");
  if (print) print.addEventListener("click", function () { window.print(); });
};

/* --------------------------------------------------------------- annuaire */
PAGES.directory = function (container) {
  const state = getListState("__annuaire");
  let rows = Store.data.employees.filter(function (e) { return e.status !== "terminated"; });
  if (state.query) rows = rows.filter(function (row) { return matchQuery(row, ["firstName", "lastName", "position", "department", "email", "phone"], state.query); });
  if (state.filters.department) rows = rows.filter(function (row) { return row.department === state.filters.department; });
  if (state.filters.site) rows = rows.filter(function (row) { return row.site === state.filters.site; });
  rows.sort(function (a, b) { return String(a.lastName).localeCompare(String(b.lastName), "fr"); });

  container.innerHTML =
    pageHead({
      title: "Annuaire",
      desc: "Toutes les personnes de l'entreprise, avec leurs coordonnées.",
      actions: '<button class="btn" data-print-directory>Imprimer</button>'
    }) +
    '<section class="card"><div class="toolbar">' +
      '<input class="input grow" style="max-width:320px" type="search" placeholder="Nom, poste, département…" value="' + esc(state.query) + '" data-dir-search aria-label="Rechercher dans l\'annuaire">' +
      '<select class="select" style="width:auto;min-width:170px" data-dir-filter="department"><option value="">Département : tous</option>' +
      window.SEED.DEPARTMENTS.map(function (d) { return '<option value="' + esc(d) + '"' + (state.filters.department === d ? " selected" : "") + ">" + esc(d) + "</option>"; }).join("") + "</select>" +
      '<select class="select" style="width:auto;min-width:150px" data-dir-filter="site"><option value="">Site : tous</option>' +
      window.SEED.SITES.map(function (s) { return '<option value="' + esc(s) + '"' + (state.filters.site === s ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("") + "</select>" +
      '<span class="count" style="margin-left:auto">' + rows.length + " personne" + (rows.length > 1 ? "s" : "") + "</span>" +
    "</div>" +
    '<div class="card-body">' + (rows.length ? '<div class="grid grid-3">' + rows.map(function (employee) {
      return '<a class="card" style="text-decoration:none;color:inherit" href="#/employe/' + employee.id + '">' +
        '<div class="card-body" style="display:flex;gap:12px;align-items:flex-start">' +
        avatarHTML(employee.firstName, employee.lastName, employee.id, "lg") +
        '<div style="min-width:0"><strong style="font-size:15px">' + esc(fullName(employee)) + "</strong>" +
        '<p class="muted small">' + esc(employee.position) + "</p>" +
        '<p class="small" style="margin-top:6px">' + esc(employee.department) + "</p>" +
        '<p class="small muted" style="margin-top:6px;overflow:hidden;text-overflow:ellipsis">' + esc(employee.email) + "</p>" +
        '<p class="small muted">' + esc(employee.phone) + "</p></div></div></a>";
    }).join("") + "</div>" : emptyBlock("Aucun résultat", "Essayez un autre nom ou un autre département.")) + "</div></section>";

  const search = container.querySelector("[data-dir-search]");
  if (search) search.addEventListener("input", debounce(function () {
    state.query = search.value;
    renderRoute();
    const next = document.querySelector("[data-dir-search]");
    if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
  }, 220));
  container.querySelectorAll("[data-dir-filter]").forEach(function (select) {
    select.addEventListener("change", function () {
      state.filters[select.dataset.dirFilter] = select.value;
      renderRoute();
    });
  });
  const print = container.querySelector("[data-print-directory]");
  if (print) print.addEventListener("click", function () { window.print(); });
};

/* ----------------------------------------------------------- départements */
PAGES.departments = function (container) {
  const departments = Store.data.departments;
  const totalBudget = departments.reduce(function (sum, d) { return sum + Number(d.budget || 0); }, 0);

  container.innerHTML =
    pageHead({
      title: "Départements & organigramme",
      desc: "Structure de l'entreprise, responsables et effectifs.",
      actions: '<button class="btn" data-print-org>Imprimer</button>'
    }) +
    '<div class="stack">' +
      '<div class="grid grid-kpi">' +
        kpiCard({ label: "Départements", icon: "sitemap", value: departments.length, foot: "structure active" }) +
        kpiCard({ label: "Effectif total", icon: "users", value: Store.activeEmployees().length, foot: "hors sorties" }) +
        kpiCard({ label: "Budget cumulé", icon: "wallet", value: fmtMoney(totalBudget), foot: "budgets annuels déclarés" }) +
      "</div>" +
      card({
        title: "Organigramme",
        body: '<div style="overflow-x:auto"><div style="min-width:520px">' +
          '<div style="display:flex;justify-content:center;margin-bottom:18px"><div class="card" style="padding:14px 22px;text-align:center"><strong>' + esc(Store.data.settings.orgName) + "</strong><div class=\"muted small\">Direction générale</div></div></div>" +
          '<div style="height:18px;border-left:2px solid var(--line);margin:0 auto"></div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;border-top:2px solid var(--line);padding-top:16px">' +
          departments.filter(function (d) { return d.code !== "DIR"; }).map(function (department) {
            const manager = Store.employee(department.managerId);
            const count = Store.employeesIn(department.name).filter(function (e) { return e.status !== "terminated"; }).length;
            return '<div class="card" style="padding:12px;text-align:center;position:relative">' +
              '<span style="position:absolute;top:-10px;left:50%;width:2px;height:10px;background:var(--line);transform:translateX(-50%)"></span>' +
              "<strong style=\"font-size:13px\">" + esc(department.name) + "</strong>" +
              '<p class="muted small" style="margin-top:4px">' + esc(manager ? fullName(manager) : "—") + "</p>" +
              '<p class="small" style="margin-top:6px"><span class="tag tag-indigo plain">' + count + " pers.</span></p></div>";
          }).join("") + "</div></div></div>"
      }) +
      '<div class="grid grid-2">' + departments.map(function (department) {
        const manager = Store.employee(department.managerId);
        const members = Store.employeesIn(department.name).filter(function (e) { return e.status !== "terminated"; });
        const payroll = members.reduce(function (sum, e) { return sum + Number(e.salary || 0); }, 0);
        return card({
          title: department.name,
          actions: '<span class="tag tag-gray plain">' + esc(department.code) + "</span>",
          body: '<p class="small muted" style="margin-bottom:12px">' + esc(department.description) + "</p>" +
            infoGrid([
              ["Responsable", manager ? fullName(manager) : "—"],
              ["Effectif", members.length],
              ["Budget annuel", fmtMoney(department.budget)],
              ["Masse salariale", fmtMoney(payroll)],
              ["Site", department.site]
            ]) +
            '<div class="divider" style="margin:14px 0"></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px">' + members.slice(0, 8).map(function (employee) {
              return '<a href="#/employe/' + employee.id + '" title="' + esc(fullName(employee)) + '">' + avatarHTML(employee.firstName, employee.lastName, employee.id, "sm") + "</a>";
            }).join("") + (members.length > 8 ? '<span class="tag tag-gray plain">+' + (members.length - 8) + "</span>" : "") + "</div>"
        });
      }).join("") + "</div>" +
    "</div>";

  const print = container.querySelector("[data-print-org]");
  if (print) print.addEventListener("click", function () { window.print(); });
};
