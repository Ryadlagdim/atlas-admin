/* ==========================================================================
   Atlas Admin — vues génériques (listes, formulaires) et fiches détaillées
   ========================================================================== */

const listStates = {};

function getListState(key) {
  if (!listStates[key]) {
    const config = REGISTRY[key] || {};
    const sort = config.defaultSort || { key: "id", dir: "asc" };
    listStates[key] = { page: 1, sortKey: sort.key, sortDir: sort.dir, query: "", filters: {}, pageSize: 12 };
  }
  return listStates[key];
}

/* ------------------------------------------------------------- fragments */
function pageHead(options) {
  return '<div class="page-head"><div><h2>' + esc(options.title) + "</h2>" +
    (options.desc ? '<p class="page-desc">' + esc(options.desc) + "</p>" : "") + "</div>" +
    (options.actions ? '<div class="page-actions">' + options.actions + "</div>" : "") + "</div>";
}

function card(options) {
  return '<section class="card">' +
    (options.title ? '<div class="card-head"><h3>' + esc(options.title) + "</h3>" +
      (options.actions ? '<div class="card-actions">' + options.actions + "</div>" : "") + "</div>" : "") +
    '<div class="card-body' + (options.tight ? " tight" : "") + '">' + options.body + "</div></section>";
}

function infoGrid(items) {
  return '<div class="info-grid">' + items.map(function (item) {
    if (!item) return "";
    return '<div class="info-item"><div class="info-label">' + esc(item[0]) + '</div><div class="info-value">' + (item[2] === true ? item[1] : esc(item[1] === null || item[1] === undefined || item[1] === "" ? "—" : item[1])) + "</div></div>";
  }).join("") + "</div>";
}

function backLink(route, label) {
  return '<a class="btn btn-sm" href="' + route + '">← ' + esc(label) + "</a>";
}

function emptyBlock(title, text) {
  return '<div class="empty"><strong>' + esc(title) + "</strong>" + esc(text || "") + "</div>";
}

function activityList(entries, limit) {
  const rows = entries.slice(0, limit || 8);
  if (!rows.length) return '<p class="muted small">Aucune activité enregistrée.</p>';
  return '<div class="activity">' + rows.map(function (entry) {
    return '<div class="activity-item"><span class="activity-dot">' + icon(moduleIcon(entry.module)) + "</span>" +
      '<div class="activity-main"><p>' + esc(entry.label) + "</p><small>" + esc(entry.userName) + " · " + relativeTime(entry.ts) + "</small></div></div>";
  }).join("") + "</div>";
}

function moduleIcon(key) {
  const module = MODULES.find(function (m) { return m.key === key; });
  return module ? module.icon : "activity";
}

/* -------------------------------------------------------- listes génériques */
function filteredRows(key) {
  const config = REGISTRY[key];
  const state = getListState(key);
  let rows = Store.all(config.collection);
  if (config.filterRow) rows = rows.filter(config.filterRow);
  if (state.query) rows = rows.filter(function (row) { return matchQuery(row, config.searchKeys || ["id"], state.query); });
  Object.keys(state.filters).forEach(function (filterKey) {
    const value = state.filters[filterKey];
    if (!value) return;
    if (filterKey === "alert") {
      rows = rows.filter(function (row) { return Number(row.quantity) <= Number(row.minQuantity); });
      return;
    }
    rows = rows.filter(function (row) { return String(row[filterKey]) === String(value); });
  });
  return sortRows(rows, state, config.columns);
}

function listToolbarHTML(key, rows) {
  const config = REGISTRY[key];
  const state = getListState(key);
  const canWrite = Store.canWrite(config.moduleKey) && !config.readonly;
  const filters = (config.filters || []).map(function (filter) {
    const options = typeof filter.options === "function" ? filter.options() : filter.options;
    const value = state.filters[filter.key] || "";
    return '<select class="select" style="width:auto;min-width:150px" data-filter="' + esc(filter.key) + '" aria-label="' + esc(filter.label) + '">' +
      '<option value="">' + esc(filter.label) + " : tous</option>" +
      options.map(function (option) {
        const optValue = typeof option === "string" ? option : option.value;
        const optLabel = typeof option === "string" ? option : option.label;
        return '<option value="' + esc(optValue) + '"' + (String(value) === String(optValue) ? " selected" : "") + ">" + esc(optLabel) + "</option>";
      }).join("") + "</select>";
  }).join("");

  return '<div class="toolbar">' +
    '<input class="input grow" style="max-width:320px" type="search" placeholder="Rechercher…" value="' + esc(state.query) + '" data-list-search aria-label="Rechercher dans ' + esc(config.title) + '">' +
    filters +
    '<span class="count" style="margin-left:auto">' + rows.length + " résultat" + (rows.length > 1 ? "s" : "") + "</span>" +
    '<button class="btn btn-sm" data-export>Exporter</button>' +
    (canWrite ? '<button class="btn btn-sm btn-primary" data-add>' + icon("plus") + " Ajouter</button>" : "") +
    "</div>";
}

function listBodyHTML(key) {
  const config = REGISTRY[key];
  const state = getListState(key);
  const rows = filteredRows(key);
  const pageRows = paginate(rows, state, state.pageSize);
  const canWrite = Store.canWrite(config.moduleKey) && !config.readonly;
  const columns = config.columns.slice();
  if (canWrite) {
    columns.push({
      key: "__actions",
      label: "Actions",
      sortable: false,
      align: "right",
      render: function (row) {
        return '<div class="row-actions"><button class="btn btn-sm" data-edit="' + esc(row.id) + '">Modifier</button>' +
          '<button class="btn btn-sm btn-danger" data-delete="' + esc(row.id) + '">Suppr.</button></div>';
      }
    });
  }
  return tableHTML({
    columns: columns,
    rows: pageRows,
    state: state,
    onRowClick: Boolean(config.detailRoute),
    emptyTitle: "Aucun élément",
    emptyText: config.readonly ? "Aucune entrée ne correspond aux filtres." : "Modifiez les filtres ou ajoutez un premier élément."
  }) + pagerHTML(state, rows.length, state.pageSize);
}

function openRecordForm(key, record) {
  const config = REGISTRY[key];
  const fields = typeof config.fields === "function" ? config.fields() : config.fields;
  const isEdit = Boolean(record);
  FormBuilder.open({
    title: (isEdit ? "Modifier " : "Ajouter ") + config.singular,
    wide: true,
    fields: fields,
    values: record || {},
    submitLabel: isEdit ? "Enregistrer" : "Créer",
    onSubmit: function (values, handle) {
      if (isEdit) {
        Store.update(config.collection, record.id, values);
        Store.log(config.moduleKey, "update", record.id, config.label ? config.label(Object.assign({}, record, values)) + " modifié" : config.singular + " modifié");
        toast("Modifications enregistrées.", "ok");
      } else {
        const row = Object.assign({ id: nextId(config.collection, config.idPrefix || "REC") }, values);
        if (config.collection === "items" && !row.code) row.code = "ART-" + pad(Store.data.items.length + 1, 4);
        if (config.collection === "movements") {
          const item = Store.find("items", row.itemId);
          if (item) {
            const delta = row.type === "entree" ? Number(row.quantity) : -Number(row.quantity);
            item.quantity = Math.max(0, Number(item.quantity) + delta);
          }
          row.user = Store.user ? Store.user.name : "Système";
        }
        if (config.collection === "leaves") row.requestedAt = todayISO();
        if (config.collection === "requests") row.decidedBy = null;
        Store.insert(config.collection, row);
        Store.log(config.moduleKey, "create", row.id, config.label ? config.label(row) + " créé" : config.singular + " créé");
        toast(config.singular.charAt(0).toUpperCase() + config.singular.slice(1) + " créé.", "ok");
      }
      handle.close();
      renderRoute();
    }
  });
}

function deleteRecord(key, id) {
  const config = REGISTRY[key];
  const row = Store.find(config.collection, id);
  if (!row) return;
  Modal.confirm({
    title: "Supprimer cet élément ?",
    message: (config.label ? config.label(row) : id) + " sera définitivement supprimé des données locales de ce navigateur.",
    confirmLabel: "Supprimer",
    danger: true
  }).then(function (confirmed) {
    if (!confirmed) return;
    Store.remove(config.collection, id);
    Store.log(config.moduleKey, "delete", id, (config.label ? config.label(row) : id) + " supprimé");
    toast("Élément supprimé.", "ok");
    renderRoute();
  });
}

function bindList(container, key) {
  const config = REGISTRY[key];
  const state = getListState(key);
  const rerender = function () {
    container.innerHTML = listPageHTML(key);
    bindList(container, key);
    hydrateQR(container);
  };

  const search = container.querySelector("[data-list-search]");
  if (search) {
    search.addEventListener("input", debounce(function () {
      state.query = search.value;
      state.page = 1;
      rerender();
      const next = container.querySelector("[data-list-search]");
      if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
    }, 220));
  }

  container.querySelectorAll("[data-filter]").forEach(function (select) {
    select.addEventListener("change", function () {
      state.filters[select.dataset.filter] = select.value;
      state.page = 1;
      rerender();
    });
  });

  container.querySelectorAll("[data-sort]").forEach(function (th) {
    const activate = function () {
      const sortKey = th.dataset.sort;
      if (state.sortKey === sortKey) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      else { state.sortKey = sortKey; state.sortDir = "asc"; }
      rerender();
    };
    th.addEventListener("click", activate);
    th.addEventListener("keydown", function (event) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activate(); } });
  });

  container.querySelectorAll("[data-page]").forEach(function (button) {
    button.addEventListener("click", function () {
      const page = Number(button.dataset.page);
      if (page < 1) return;
      state.page = page;
      rerender();
    });
  });

  container.querySelectorAll("[data-row]").forEach(function (row) {
    row.addEventListener("click", function (event) {
      if (event.target.closest("[data-edit]") || event.target.closest("[data-delete]")) return;
      if (config.detailRoute) location.hash = config.detailRoute + row.dataset.row;
    });
    row.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && config.detailRoute) location.hash = config.detailRoute + row.dataset.row;
    });
  });

  container.querySelectorAll("[data-edit]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      openRecordForm(key, Store.find(config.collection, button.dataset.edit));
    });
  });

  container.querySelectorAll("[data-delete]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      deleteRecord(key, button.dataset.delete);
    });
  });

  const addButton = container.querySelector("[data-add]");
  if (addButton) addButton.addEventListener("click", function () { openRecordForm(key, null); });

  const exportButton = container.querySelector("[data-export]");
  if (exportButton) {
    exportButton.addEventListener("click", function () {
      const rows = filteredRows(key);
      downloadCSV(config.collection + ".csv", config.columns.filter(function (c) { return c.key !== "__actions"; }).map(function (column) {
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
      toast("Export CSV généré.", "ok");
    });
  }
}

function listPageHTML(key) {
  const config = REGISTRY[key];
  const state = getListState(key);
  const rows = filteredRows(key);
  const canWrite = Store.canWrite(config.moduleKey) && !config.readonly;
  return pageHead({
    title: config.title,
    desc: config.desc,
    actions: canWrite ? '<button class="btn btn-primary" data-add>' + icon("plus") + " Nouvel élément</button>" : ""
  }) +
    '<section class="card">' + listToolbarHTML(key, rows) + listBodyHTML(key) + "</section>";
}

/* --------------------------------------------------------------- fiches */
function detailActions(buttons) {
  return buttons.join("");
}

function employeeCard(employee) {
  if (!employee) return '<span class="muted">Employé supprimé</span>';
  return '<div class="cell-main">' + avatarHTML(employee.firstName, employee.lastName, employee.id, "sm") +
    "<span><strong>" + esc(fullName(employee)) + "</strong><small>" + esc(employee.position) + "</small></span></div>";
}

function qrPanel(text, code, filename) {
  return '<div class="qr-card">' + qrBoxHTML(text, 132) +
    '<div class="qr-meta"><p class="small muted" style="margin-bottom:4px">Code QR de la fiche</p>' +
    '<p class="qr-code">' + esc(code) + "</p>" +
    '<p class="hint">Le QR encode le lien direct vers cette fiche dans l\'application. Scannez-le avec un téléphone pour l\'ouvrir.</p>' +
    '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="btn btn-sm" data-download-qr="' + esc(text) + '" data-filename="' + esc(filename) + '">Télécharger le QR</button>' +
    '<button class="btn btn-sm" data-copy="' + esc(text) + '">Copier le lien</button></div></div></div>';
}

function bindQrActions(container) {
  container.querySelectorAll("[data-download-qr]").forEach(function (button) {
    button.addEventListener("click", function () {
      downloadQR(button.dataset.downloadQr, button.dataset.filename);
      toast("Image du code QR téléchargée.", "ok");
    });
  });
  container.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      const text = button.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast("Lien copié.", "ok"); }, function () { toast("Copie impossible dans ce navigateur.", "err"); });
      } else {
        toast("Copie non disponible dans ce navigateur.", "err");
      }
    });
  });
}

/* --------------------------------------------------------- fiche employé */
function viewEmployee(container, id) {
  const employee = Store.employee(id);
  if (!employee) {
    container.innerHTML = pageHead({ title: "Employé introuvable" }) + card({ body: emptyBlock("Cette fiche n'existe pas", "Elle a peut-être été supprimée.") });
    return;
  }
  const contracts = Store.contractsOf(id);
  const leaves = Store.leavesOf(id);
  const balance = Store.leaveBalance(id);
  const assets = Store.assetsOf(id);
  const documents = Store.documentsOf(id);
  const manager = employee.managerId ? Store.employee(employee.managerId) : null;
  const link = location.origin + location.pathname + "#/employe/" + employee.id;
  const canWrite = Store.canWrite("employes");

  container.innerHTML =
    pageHead({
      title: fullName(employee),
      desc: employee.position + " · " + employee.department,
      actions: backLink("#/employes", "Employés") +
        (canWrite ? '<button class="btn" data-edit-employee>Modifier</button><button class="btn btn-danger" data-delete-employee>Supprimer</button>' : "")
    }) +
    '<div class="stack">' +
      card({
        body: '<div class="profile-head">' + avatarHTML(employee.firstName, employee.lastName, employee.id, "lg") +
          '<div><h2>' + esc(fullName(employee)) + '</h2><p class="profile-sub">' + esc(employee.position) + " · " + esc(employee.department) + '</p><p style="margin-top:6px">' + statusTag(employee.status) + "</p></div></div>" +
          '<div class="divider" style="margin:16px 0"></div>' +
          infoGrid([
            ["Matricule", employee.id],
            ["E-mail", '<a href="mailto:' + esc(employee.email) + '">' + esc(employee.email) + "</a>", true],
            ["Téléphone", employee.phone],
            ["Site", employee.site],
            ["Embauché le", fmtDate(employee.hireDate)],
            ["Ancienneté", yearsOfService(employee.hireDate)],
            ["Salaire brut", fmtMoney(employee.salary)],
            ["Responsable", manager ? fullName(manager) : "—"]
          ])
      }) +
      '<div class="grid grid-2">' +
        card({ title: "Solde de congés", body: leaveBalanceHTML(balance) }) +
        card({ title: "Code QR de la fiche", body: qrPanel(link, employee.id, "qr-" + employee.id) })
      '</div>' +
      card({
        title: "Contrats (" + contracts.length + ")",
        tight: true,
        body: contracts.length ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Référence</th><th>Type</th><th>Début</th><th>Fin</th><th>Salaire</th><th>État</th></tr></thead><tbody>' +
          contracts.map(function (contract) {
            return '<tr><td data-label="Référence">' + esc(contract.id) + '</td><td data-label="Type">' + esc(CONTRACT_LABELS[contract.type]) + '</td><td data-label="Début">' + fmtDate(contract.startDate) + '</td><td data-label="Fin">' + (contract.endDate ? fmtDate(contract.endDate) : "Indéterminée") + '</td><td data-label="Salaire">' + fmtMoney(contract.salary) + '</td><td data-label="État">' + statusTag(contract.status) + "</td></tr>";
          }).join("") + "</tbody></table></div>" : emptyBlock("Aucun contrat", "Ajoutez un contrat depuis le module Contrats.")
      }) +
      card({
        title: "Congés (" + leaves.length + ")",
        tight: true,
        body: leaves.length ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Type</th><th>Du</th><th>Au</th><th>Jours</th><th>Statut</th></tr></thead><tbody>' +
          leaves.map(function (leave) {
            return '<tr><td data-label="Type">' + esc(LEAVE_LABELS[leave.type]) + '</td><td data-label="Du">' + fmtDate(leave.startDate) + '</td><td data-label="Au">' + fmtDate(leave.endDate) + '</td><td data-label="Jours">' + leave.days + '</td><td data-label="Statut">' + statusTag(leave.status) + "</td></tr>";
          }).join("") + "</tbody></table></div>" : emptyBlock("Aucun congé", "Les demandes de congé apparaîtront ici.")
      }) +
      '<div class="grid grid-2">' +
        card({ title: "Équipements affectés", body: assets.length ? '<ul class="list-plain">' + assets.map(function (asset) {
          return '<li class="list-row">' + icon("laptop") + '<div class="grow"><strong>' + esc(asset.label) + "</strong><small>" + esc(asset.serial) + " · " + esc(ASSET_LABELS[asset.type] || asset.type) + "</small></div>" + assetTag(asset.status) + "</li>";
        }).join("") + "</ul>" : '<p class="muted small">Aucun équipement affecté.</p>' }) +
        card({ title: "Documents", body: documents.length ? '<ul class="list-plain">' + documents.map(function (doc) {
          return '<li class="list-row">' + icon("folder") + '<div class="grow"><strong>' + esc(doc.name) + "</strong><small>" + esc(doc.type) + " · " + fmtDate(doc.date) + "</small></div>" + documentTag(doc) + "</li>";
        }).join("") + "</ul>" : '<p class="muted small">Aucun document rattaché.</p>' })
      '</div>' +
      card({ title: "Dernières actions liées", body: activityList(Store.data.activity.filter(function (a) { return a.target === employee.id; }), 6) }) +
    "</div>";

  const editButton = container.querySelector("[data-edit-employee]");
  if (editButton) editButton.addEventListener("click", function () { openRecordForm("employes", employee); });
  const deleteButton = container.querySelector("[data-delete-employee]");
  if (deleteButton) deleteButton.addEventListener("click", function () {
    Modal.confirm({
      title: "Supprimer cet employé ?",
      message: fullName(employee) + " sera supprimé. Ses contrats, congés et équipements resteront enregistrés mais ne seront plus rattachés à une fiche.",
      confirmLabel: "Supprimer",
      danger: true
    }).then(function (confirmed) {
      if (!confirmed) return;
      Store.remove("employees", employee.id);
      Store.log("employes", "delete", employee.id, fullName(employee) + " supprimé");
      toast("Employé supprimé.", "ok");
      location.hash = "#/employes";
    });
  });
  hydrateQR(container);
  bindQrActions(container);
}

function yearsOfService(hireDate) {
  const start = parseDate(hireDate);
  if (!start) return "—";
  const months = Math.max(0, Math.round((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44)));
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return rest + " mois";
  return years + " an" + (years > 1 ? "s" : "") + (rest ? " et " + rest + " mois" : "");
}

function leaveBalanceHTML(balance) {
  const pct = Math.round((balance.used / balance.total) * 100);
  return '<div style="display:flex;align-items:baseline;gap:8px"><span class="kpi-value">' + balance.left + '</span><span class="muted small">jours restants sur ' + balance.total + "</span></div>" +
    '<div class="bar-track" style="margin:12px 0 8px"><div class="bar-fill" style="width:' + Math.min(100, pct) + '%"></div></div>' +
    '<p class="muted small">' + balance.used + " jour" + (balance.used > 1 ? "s" : "") + " de congé annuel déjà pris (approuvés).</p>";
}

/* ---------------------------------------------------------- fiche article */
function viewItem(container, id) {
  const item = Store.find("items", id);
  if (!item) {
    container.innerHTML = pageHead({ title: "Article introuvable" }) + card({ body: emptyBlock("Cet article n'existe pas", "Il a peut-être été supprimé.") });
    return;
  }
  const supplier = Store.supplier(item.supplierId);
  const movements = Store.movementsOf(item.id);
  const link = location.origin + location.pathname + "#/article/" + item.id;
  const canWrite = Store.canWrite("articles");

  container.innerHTML =
    pageHead({
      title: item.name,
      desc: item.code + " · " + item.category,
      actions: backLink("#/articles", "Articles") +
        (canWrite ? '<button class="btn" data-move="entree">Entrée de stock</button><button class="btn" data-move="sortie">Sortie de stock</button>' +
          '<button class="btn" data-edit-item>Modifier</button>' : "")
    }) +
    '<div class="stack">' +
      card({
        body: '<div class="profile-head"><span class="kpi-icon ' + (Number(item.quantity) <= Number(item.minQuantity) ? "warn" : "ok") + '" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("box") + "</span>" +
          '<div><h2>' + esc(item.name) + '</h2><p class="profile-sub">' + esc(item.description || item.category) + "</p><p style=\"margin-top:6px\">" + stockTag(item) + "</p></div></div>" +
          '<div class="divider" style="margin:16px 0"></div>' +
          infoGrid([
            ["Code article", item.code],
            ["Quantité en stock", fmtNumber(item.quantity) + " " + item.unit],
            ["Seuil d'alerte", fmtNumber(item.minQuantity) + " " + item.unit],
            ["Prix unitaire", fmtMoney(item.unitPrice)],
            ["Valeur en stock", fmtMoney(Number(item.quantity) * Number(item.unitPrice))],
            ["Emplacement", item.location],
            ["Fournisseur", supplier ? supplier.name : "—"],
            ["Catégorie", item.category]
          ])
      }) +
      card({ title: "Code QR et référence", body: qrPanel(link, item.code, "qr-" + item.code) }) +
      card({
        title: "Derniers mouvements (" + movements.length + ")",
        tight: true,
        body: movements.length ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Sens</th><th>Quantité</th><th>Bon</th><th>Par</th><th>Note</th></tr></thead><tbody>' +
          movements.slice(0, 10).map(function (movement) {
            return '<tr><td data-label="Date">' + fmtDate(movement.date) + '</td><td data-label="Sens">' + esc(MOVEMENT_LABELS[movement.type]) + '</td><td data-label="Quantité">' + movement.quantity + '</td><td data-label="Bon">' + esc(movement.reference || "—") + '</td><td data-label="Par">' + esc(movement.user || "—") + '</td><td data-label="Note">' + esc(movement.note || "") + "</td></tr>";
          }).join("") + "</tbody></table></div>" : emptyBlock("Aucun mouvement", "Les entrées et sorties apparaîtront ici.")
      }) +
    "</div>";

  const editButton = container.querySelector("[data-edit-item]");
  if (editButton) editButton.addEventListener("click", function () { openRecordForm("articles", item); });
  container.querySelectorAll("[data-move]").forEach(function (button) {
    button.addEventListener("click", function () {
      openRecordForm("mouvements", { itemId: item.id, type: button.dataset.move, date: todayISO(), quantity: 1 });
    });
  });
  hydrateQR(container);
  bindQrActions(container);
}

/* ------------------------------------------------ fiches simples génériques */
function simpleDetail(container, options) {
  const canWrite = Store.canWrite(options.moduleKey);
  container.innerHTML = pageHead({
    title: options.title,
    desc: options.sub,
    actions: backLink(options.backRoute, options.backLabel) +
      (canWrite ? '<button class="btn" data-edit-simple>Modifier</button><button class="btn btn-danger" data-delete-simple>Supprimer</button>' : "")
  }) + '<div class="stack">' + options.body + "</div>";

  const editButton = container.querySelector("[data-edit-simple]");
  if (editButton) editButton.addEventListener("click", function () { openRecordForm(options.listKey, options.record); });
  const deleteButton = container.querySelector("[data-delete-simple]");
  if (deleteButton) deleteButton.addEventListener("click", function () {
    Modal.confirm({
      title: "Supprimer cet élément ?",
      message: "Cette action supprime définitivement l'élément des données locales.",
      confirmLabel: "Supprimer",
      danger: true
    }).then(function (confirmed) {
      if (!confirmed) return;
      Store.remove(REGISTRY[options.listKey].collection, options.record.id);
      Store.log(options.moduleKey, "delete", options.record.id, "Élément supprimé");
      toast("Élément supprimé.", "ok");
      location.hash = options.backRoute;
    });
  });
  hydrateQR(container);
  bindQrActions(container);
}

function viewContract(container, id) {
  const contract = Store.find("contracts", id);
  if (!contract) return simpleDetail(container, { title: "Contrat introuvable", sub: "", backRoute: "#/contrats", backLabel: "Contrats", body: card({ body: emptyBlock("Contrat introuvable", "") }), moduleKey: "contrats", listKey: "contrats", record: { id: id } });
  const employee = Store.employee(contract.employeeId);
  const left = contract.endDate ? daysUntil(contract.endDate) : null;
  simpleDetail(container, {
    title: (CONTRACT_LABELS[contract.type] || "Contrat") + " — " + (employee ? fullName(employee) : contract.employeeId),
    sub: contract.id,
    backRoute: "#/contrats",
    backLabel: "Contrats",
    moduleKey: "contrats",
    listKey: "contrats",
    record: contract,
    body: card({
      body: '<div class="profile-head">' + (employee ? avatarHTML(employee.firstName, employee.lastName, employee.id, "lg") : "") +
        '<div><h2>' + esc(CONTRACT_LABELS[contract.type]) + '</h2><p class="profile-sub">' + esc(employee ? fullName(employee) : "—") + " · " + esc(employee ? employee.position : "") + "</p>" +
        '<p style="margin-top:6px">' + statusTag(contract.status) + (left !== null && left >= 0 ? ' <span class="tag tag-amber">Échéance dans ' + left + " jours</span>" : "") + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Référence", contract.id],
          ["Employé", employee ? fullName(employee) : "—"],
          ["Début", fmtDate(contract.startDate)],
          ["Fin", contract.endDate ? fmtDate(contract.endDate) : "Indéterminée"],
          ["Salaire brut", fmtMoney(contract.salary)],
          ["Durée", contract.endDate ? monthsBetween(contract.startDate, contract.endDate) + " mois" : "Durée indéterminée"],
          ["Note", contract.note || "—"]
        ])
    }) + (employee ? card({ title: "Autres contrats de l'employé", body: '<ul class="list-plain">' + Store.contractsOf(employee.id).filter(function (c) { return c.id !== contract.id; }).map(function (c) {
      return '<li class="list-row"><div class="grow"><strong>' + esc(CONTRACT_LABELS[c.type]) + " · " + esc(c.id) + "</strong><small>" + fmtDate(c.startDate) + " → " + (c.endDate ? fmtDate(c.endDate) : "indéterminée") + "</small></div>" + statusTag(c.status) + "</li>";
    }).join("") + "</ul>" }) : "")
  });
}

function monthsBetween(from, to) {
  const a = parseDate(from), b = parseDate(to);
  if (!a || !b) return 0;
  return Math.max(0, (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()));
}

function viewLeave(container, id) {
  const leave = Store.find("leaves", id);
  if (!leave) return simpleDetail(container, { title: "Congé introuvable", sub: "", backRoute: "#/conges", backLabel: "Congés", body: card({ body: emptyBlock("Demande introuvable", "") }), moduleKey: "conges", listKey: "conges", record: { id: id } });
  const employee = Store.employee(leave.employeeId);
  const canDecide = Store.canWrite("conges") && leave.status === "pending";
  simpleDetail(container, {
    title: LEAVE_LABELS[leave.type] + " — " + (employee ? fullName(employee) : leave.employeeId),
    sub: leave.id,
    backRoute: "#/conges",
    backLabel: "Congés",
    moduleKey: "conges",
    listKey: "conges",
    record: leave,
    body: card({
      body: '<div class="profile-head">' + (employee ? avatarHTML(employee.firstName, employee.lastName, employee.id, "lg") : "") +
        '<div><h2>' + esc(LEAVE_LABELS[leave.type]) + '</h2><p class="profile-sub">' + esc(employee ? fullName(employee) : "—") + "</p><p style=\"margin-top:6px\">" + statusTag(leave.status) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Du", fmtDate(leave.startDate)],
          ["Au", fmtDate(leave.endDate)],
          ["Jours ouvrés", leave.days],
          ["Demandé le", fmtDate(leave.requestedAt)],
          ["Motif", leave.reason || "—"],
          ["Décidé par", leave.decidedBy || "—"]
        ]) +
        (canDecide ? '<div style="display:flex;gap:9px;margin-top:18px;flex-wrap:wrap"><button class="btn btn-primary" data-approve>Approuver</button><button class="btn btn-danger" data-reject>Refuser</button></div>' : "")
    })
  });

  const approve = container.querySelector("[data-approve]");
  if (approve) approve.addEventListener("click", function () { decideLeave(leave, "approved"); });
  const reject = container.querySelector("[data-reject]");
  if (reject) reject.addEventListener("click", function () { decideLeave(leave, "rejected"); });
}

function decideLeave(leave, status) {
  Store.update("leaves", leave.id, { status: status, decidedBy: Store.user ? Store.user.name : "—" });
  const employee = Store.employee(leave.employeeId);
  Store.log("conges", status === "approved" ? "approve" : "reject", leave.id,
    (status === "approved" ? "Congé approuvé pour " : "Congé refusé pour ") + (employee ? fullName(employee) : leave.employeeId));
  toast(status === "approved" ? "Congé approuvé." : "Congé refusé.", "ok");
  renderRoute();
}

function viewSupplier(container, id) {
  const supplier = Store.supplier(id);
  if (!supplier) return simpleDetail(container, { title: "Fournisseur introuvable", sub: "", backRoute: "#/fournisseurs", backLabel: "Fournisseurs", body: card({ body: emptyBlock("Fournisseur introuvable", "") }), moduleKey: "fournisseurs", listKey: "fournisseurs", record: { id: id } });
  const orders = Store.data.purchaseOrders.filter(function (o) { return o.supplierId === id; });
  const invoices = Store.data.invoices.filter(function (i) { return i.supplierId === id; });
  const items = Store.data.items.filter(function (i) { return i.supplierId === id; });

  simpleDetail(container, {
    title: supplier.name,
    sub: supplier.category + " · " + supplier.city,
    backRoute: "#/fournisseurs",
    backLabel: "Fournisseurs",
    moduleKey: "fournisseurs",
    listKey: "fournisseurs",
    record: supplier,
    body: card({
      body: '<div class="profile-head"><span class="kpi-icon" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("truck") + "</span>" +
        '<div><h2>' + esc(supplier.name) + '</h2><p class="profile-sub">' + esc(supplier.category) + '</p></div></div>' +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Contact", supplier.contact],
          ["E-mail", '<a href="mailto:' + esc(supplier.email) + '">' + esc(supplier.email) + "</a>", true],
          ["Téléphone", '<a href="tel:' + esc(supplier.phone.replace(/\s/g, "")) + '">' + esc(supplier.phone) + "</a>", true],
          ["Ville", supplier.city],
          ["Commandes", orders.length],
          ["Total facturé", fmtMoney(supplierSpend(id))],
          ["Articles fournis", items.length]
        ])
    }) +
      card({ title: "Commandes", tight: true, body: orders.length ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Référence</th><th>Date</th><th>Montant</th><th>Statut</th></tr></thead><tbody>' + orders.map(function (order) {
        return '<tr><td data-label="Référence">' + esc(order.reference) + '</td><td data-label="Date">' + fmtDate(order.createdAt) + '</td><td data-label="Montant">' + fmtMoney(Store.orderTotal(order)) + '</td><td data-label="Statut">' + orderTag(order.status) + "</td></tr>";
      }).join("") + "</tbody></table></div>" : emptyBlock("Aucune commande", "") }) +
      card({ title: "Factures", tight: true, body: invoices.length ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Numéro</th><th>Échéance</th><th>Montant</th><th>Statut</th></tr></thead><tbody>' + invoices.map(function (invoice) {
        return '<tr><td data-label="Numéro">' + esc(invoice.number) + '</td><td data-label="Échéance">' + fmtDate(invoice.dueDate) + '</td><td data-label="Montant">' + fmtMoney(invoice.amount) + '</td><td data-label="Statut">' + invoiceTag(invoice.status) + "</td></tr>";
      }).join("") + "</tbody></table></div>" : emptyBlock("Aucune facture", "") })
  });
}

function viewOrder(container, id) {
  const order = Store.find("purchaseOrders", id);
  if (!order) return simpleDetail(container, { title: "Commande introuvable", sub: "", backRoute: "#/commandes", backLabel: "Commandes", body: card({ body: emptyBlock("Commande introuvable", "") }), moduleKey: "commandes", listKey: "commandes", record: { id: id } });
  const supplier = Store.supplier(order.supplierId);
  const lines = (order.lines || []).map(function (line) {
    const item = Store.find("items", line.itemId);
    return { item: item, quantity: line.quantity, unitPrice: line.unitPrice, total: line.quantity * line.unitPrice };
  });

  simpleDetail(container, {
    title: "Commande " + order.reference,
    sub: supplier ? supplier.name : "",
    backRoute: "#/commandes",
    backLabel: "Commandes",
    moduleKey: "commandes",
    listKey: "commandes",
    record: order,
    body: card({
      body: '<div class="profile-head"><span class="kpi-icon" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("cart") + "</span>" +
        '<div><h2>' + esc(order.reference) + '</h2><p class="profile-sub">' + esc(supplier ? supplier.name : "—") + "</p><p style=\"margin-top:6px\">" + orderTag(order.status) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Créée le", fmtDate(order.createdAt)],
          ["Livraison prévue", fmtDate(order.expectedAt)],
          ["Demandée par", order.requestedBy],
          ["Montant total", fmtMoney(Store.orderTotal(order))],
          ["Lignes", lines.length],
          ["Note", order.note || "—"]
        ])
    }) +
      card({
        title: "Lignes de commande",
        tight: true,
        body: '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Article</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr></thead><tbody>' +
          lines.map(function (line) {
            return '<tr><td data-label="Article">' + (line.item ? esc(line.item.name) + '<small class="muted"> · ' + esc(line.item.code) + "</small>" : "—") + '</td><td data-label="Quantité">' + line.quantity + '</td><td data-label="Prix unitaire">' + fmtMoney(line.unitPrice) + '</td><td data-label="Total">' + fmtMoney(line.total) + "</td></tr>";
          }).join("") +
          '<tr><td data-label="Total" colspan="3" style="text-align:right"><strong>Total</strong></td><td data-label=""><strong>' + fmtMoney(Store.orderTotal(order)) + "</strong></td></tr>" +
          "</tbody></table></div>"
      })
  });
}

function viewInvoice(container, id) {
  const invoice = Store.find("invoices", id);
  if (!invoice) return simpleDetail(container, { title: "Facture introuvable", sub: "", backRoute: "#/factures", backLabel: "Factures", body: card({ body: emptyBlock("Facture introuvable", "") }), moduleKey: "factures", listKey: "factures", record: { id: id } });
  const supplier = Store.supplier(invoice.supplierId);
  const order = invoice.orderId ? Store.find("purchaseOrders", invoice.orderId) : null;
  const canWrite = Store.canWrite("factures");

  simpleDetail(container, {
    title: "Facture " + invoice.number,
    sub: supplier ? supplier.name : "",
    backRoute: "#/factures",
    backLabel: "Factures",
    moduleKey: "factures",
    listKey: "factures",
    record: invoice,
    body: card({
      body: '<div class="profile-head"><span class="kpi-icon ' + (invoice.status === "en_retard" ? "danger" : "ok") + '" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("receipt") + "</span>" +
        '<div><h2>' + fmtMoney(invoice.amount) + '</h2><p class="profile-sub">' + esc(supplier ? supplier.name : "—") + "</p><p style=\"margin-top:6px\">" + invoiceTag(invoice.status) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Numéro", invoice.number],
          ["Émise le", fmtDate(invoice.issueDate)],
          ["Échéance", fmtDate(invoice.dueDate) + (invoice.status !== "payee" ? " (dans " + daysUntil(invoice.dueDate) + " j)" : "")],
          ["Montant", fmtMoney(invoice.amount)],
          ["Catégorie", invoice.category],
          ["Commande liée", order ? order.reference : "—"]
        ]) +
        (canWrite && invoice.status !== "payee" ? '<div style="margin-top:18px"><button class="btn btn-primary" data-pay>Marquer comme payée</button></div>' : "")
    })
  });

  const payButton = container.querySelector("[data-pay]");
  if (payButton) payButton.addEventListener("click", function () {
    Store.update("invoices", invoice.id, { status: "payee" });
    Store.log("factures", "update", invoice.id, "Facture " + invoice.number + " marquée comme payée");
    toast("Facture marquée comme payée.", "ok");
    renderRoute();
  });
}

function viewAsset(container, id) {
  const asset = Store.find("assets", id);
  if (!asset) return simpleDetail(container, { title: "Équipement introuvable", sub: "", backRoute: "#/actifs", backLabel: "Parc", body: card({ body: emptyBlock("Équipement introuvable", "") }), moduleKey: "actifs", listKey: "actifs", record: { id: id } });
  const employee = Store.employee(asset.employeeId);
  const link = location.origin + location.pathname + "#/actif/" + asset.id;

  simpleDetail(container, {
    title: asset.label,
    sub: (ASSET_LABELS[asset.type] || asset.type) + " · " + asset.serial,
    backRoute: "#/actifs",
    backLabel: "Parc",
    moduleKey: "actifs",
    listKey: "actifs",
    record: asset,
    body: card({
      body: '<div class="profile-head"><span class="kpi-icon" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("laptop") + "</span>" +
        '<div><h2>' + esc(asset.label) + '</h2><p class="profile-sub">' + esc(ASSET_LABELS[asset.type] || asset.type) + "</p><p style=\"margin-top:6px\">" + assetTag(asset.status) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Numéro de série", asset.serial],
          ["Affecté à", employee ? fullName(employee) : "Non affecté"],
          ["Site", asset.site],
          ["Acheté le", fmtDate(asset.purchaseDate)],
          ["Garantie", asset.warrantyEnd ? fmtDate(asset.warrantyEnd) : "—"],
          ["Valeur", fmtMoney(asset.value)]
        ])
    }) + card({ title: "Code QR de l'équipement", body: qrPanel(link, asset.serial, "qr-" + asset.serial) })
  });
}

function viewDocument(container, id) {
  const doc = Store.find("documents", id);
  if (!doc) return simpleDetail(container, { title: "Document introuvable", sub: "", backRoute: "#/documents", backLabel: "Documents", body: card({ body: emptyBlock("Document introuvable", "") }), moduleKey: "documents", listKey: "documents", record: { id: id } });
  simpleDetail(container, {
    title: doc.name,
    sub: doc.type + " · " + (doc.ref || doc.id),
    backRoute: "#/documents",
    backLabel: "Documents",
    moduleKey: "documents",
    listKey: "documents",
    record: doc,
    body: card({
      body: '<div class="profile-head"><span class="kpi-icon" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("folder") + "</span>" +
        '<div><h2>' + esc(doc.name) + '</h2><p class="profile-sub">' + esc(doc.type) + '</p><p style="margin-top:6px">' + documentTag(doc) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Référence", doc.ref],
          ["Catégorie", doc.category],
          ["Rattaché à", ownerLabel(doc.owner).replace(/<[^>]+>/g, "")],
          ["Date", fmtDate(doc.date)],
          ["Échéance", doc.expiry ? fmtDate(doc.expiry) : "Sans échéance"],
          ["Description", doc.description || "—"]
        ]) +
        '<p class="notice" style="margin-top:16px">Le fichier lui-même n\'est pas stocké : cette application fonctionne sans serveur. Le registre garde les métadonnées, les échéances et le rattachement des documents.</p>'
    })
  });
}

function viewRequest(container, id) {
  const request = Store.find("requests", id);
  if (!request) return simpleDetail(container, { title: "Demande introuvable", sub: "", backRoute: "#/demandes", backLabel: "Demandes", body: card({ body: emptyBlock("Demande introuvable", "") }), moduleKey: "demandes", listKey: "demandes", record: { id: id } });
  const employee = Store.employee(request.employeeId);
  const canDecide = Store.canWrite("demandes") && request.status === "en_attente";

  simpleDetail(container, {
    title: request.subject,
    sub: (REQUEST_LABELS[request.type] || request.type) + " · " + (employee ? fullName(employee) : ""),
    backRoute: "#/demandes",
    backLabel: "Demandes",
    moduleKey: "demandes",
    listKey: "demandes",
    record: request,
    body: card({
      body: '<div class="profile-head">' + (employee ? avatarHTML(employee.firstName, employee.lastName, employee.id, "lg") : "") +
        '<div><h2>' + esc(request.subject) + '</h2><p class="profile-sub">' + esc(REQUEST_LABELS[request.type]) + " · " + esc(employee ? fullName(employee) : "") + "</p>" +
        '<p style="margin-top:6px">' + requestTag(request.status) + " " + priorityTag(request.priority) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Déposée le", fmtDate(request.createdAt)],
          ["Demandeur", employee ? fullName(employee) : "—"],
          ["Département", employee ? employee.department : "—"],
          ["Priorité", request.priority],
          ["Décidée par", request.decidedBy || "—"],
          ["Détail", request.detail || "—"]
        ]) +
        (canDecide ? '<div style="display:flex;gap:9px;margin-top:18px;flex-wrap:wrap"><button class="btn btn-primary" data-approve>Approuver</button><button class="btn btn-danger" data-reject>Refuser</button></div>' : "")
    })
  });

  const approve = container.querySelector("[data-approve]");
  if (approve) approve.addEventListener("click", function () { decideRequest(request, "approuvee"); });
  const reject = container.querySelector("[data-reject]");
  if (reject) reject.addEventListener("click", function () { decideRequest(request, "refusee"); });
}

function decideRequest(request, status) {
  Store.update("requests", request.id, { status: status, decidedBy: Store.user ? Store.user.name : "—" });
  Store.log("demandes", status === "approuvee" ? "approve" : "reject", request.id, "Demande " + (status === "approuvee" ? "approuvée" : "refusée") + " : " + request.subject);
  toast(status === "approuvee" ? "Demande approuvée." : "Demande refusée.", "ok");
  renderRoute();
}

function viewTraining(container, id) {
  const training = Store.find("trainings", id);
  if (!training) return simpleDetail(container, { title: "Formation introuvable", sub: "", backRoute: "#/formations", backLabel: "Formations", body: card({ body: emptyBlock("Formation introuvable", "") }), moduleKey: "formations", listKey: "formations", record: { id: id } });
  const enrolled = Store.data.enrollments.filter(function (i) { return i.trainingId === id; });
  const rows = enrolled.map(function (enrollment) {
    const employee = Store.employee(enrollment.employeeId);
    return '<tr><td data-label="Employé">' + (employee ? esc(fullName(employee)) : "—") + '</td><td data-label="Département">' + esc(employee ? employee.department : "—") + '</td><td data-label="Statut">' + esc(keyLabel(enrollment.status) || enrollment.status) + '</td><td data-label="Résultat">' + (enrollment.result !== null ? enrollment.result + " / 100" : "—") + "</td></tr>";
  }).join("");

  simpleDetail(container, {
    title: training.title,
    sub: training.category + " · " + training.trainer,
    backRoute: "#/formations",
    backLabel: "Formations",
    moduleKey: "formations",
    listKey: "formations",
    record: training,
    body: card({
      body: '<div class="profile-head"><span class="kpi-icon" style="width:52px;height:52px;flex-basis:52px;border-radius:14px">' + icon("cap") + "</span>" +
        '<div><h2>' + esc(training.title) + '</h2><p class="profile-sub">' + esc(training.trainer) + " · " + esc(training.location) + "</p><p style=\"margin-top:6px\">" + trainingTag(training.status) + "</p></div></div>" +
        '<div class="divider" style="margin:16px 0"></div>' +
        infoGrid([
          ["Dates", fmtDate(training.startDate) + (training.endDate && training.endDate !== training.startDate ? " → " + fmtDate(training.endDate) : "")],
          ["Lieu", training.location],
          ["Places", training.seats],
          ["Inscrits", enrolled.length],
          ["Coût", fmtMoney(training.cost)],
          ["Catégorie", training.category]
        ])
    }) + card({
      title: "Participants",
      tight: true,
      body: rows ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Employé</th><th>Département</th><th>Statut</th><th>Résultat</th></tr></thead><tbody>' + rows + "</tbody></table></div>" : emptyBlock("Aucun inscrit", "Ajoutez des participants depuis la fiche employé.")
    })
  });
}
