/* ==========================================================================
   Atlas Admin — pages sur mesure (2/2) : utilisateurs, paramètres,
   recrutement, pointage, paie.
   ========================================================================== */

/* ----------------------------------------------------------- utilisateurs */
PAGES.users = function (container) {
  const isAdmin = Store.user && Store.user.role === "admin";
  const users = Store.data.users;

  const matrix = MODULES.filter(function (m) { return m.key !== "dashboard"; }).map(function (module) {
    return "<tr><td>" + esc(module.label) + "</td>" + Object.keys(ROLES).map(function (roleKey) {
      const role = ROLES[roleKey];
      const see = role.modules === "*" || role.modules.indexOf(module.key) !== -1;
      const write = role.write === "*" || (Array.isArray(role.write) && role.write.indexOf(module.key) !== -1);
      if (!see) return '<td class="perm-no">—</td>';
      return '<td class="perm-yes">' + (write ? "Écriture" : "Lecture") + "</td>";
    }).join("") + "</tr>";
  }).join("");

  container.innerHTML =
    pageHead({
      title: "Utilisateurs & rôles",
      desc: "Comptes de l'application et permissions par module.",
      actions: isAdmin ? '<button class="btn btn-primary" data-add-user>' + icon("plus") + " Nouvel utilisateur</button>" : ""
    }) +
    '<div class="stack">' +
      '<section class="card"><div class="toolbar"><span class="count">' + users.length + " compte(s)</span></div>" +
        '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Utilisateur</th><th>E-mail</th><th>Département</th><th>Rôle</th><th>Statut</th><th>Actions</th></tr></thead><tbody>' +
        users.map(function (user) {
          return "<tr>" +
            '<td data-label="Utilisateur"><div class="cell-main">' + avatarHTML(user.name.split(" ")[0], user.name.split(" ")[1], user.id, "sm") + "<span><strong>" + esc(user.name) + "</strong><small>" + esc(ROLES[user.role] ? ROLES[user.role].label : user.role) + "</small></span></div></td>" +
            '<td data-label="E-mail">' + esc(user.email) + "</td>" +
            '<td data-label="Département">' + esc(user.department || "—") + "</td>" +
            '<td data-label="Rôle">' + (isAdmin
              ? '<select class="select" style="width:auto;min-width:150px" data-role="' + esc(user.id) + '">' + Object.keys(ROLES).map(function (roleKey) {
                return '<option value="' + roleKey + '"' + (user.role === roleKey ? " selected" : "") + ">" + esc(ROLES[roleKey].label) + "</option>";
              }).join("") + "</select>"
              : '<span class="tag tag-indigo plain">' + esc(ROLES[user.role] ? ROLES[user.role].label : user.role) + "</span>") + "</td>" +
            '<td data-label="Statut">' + (user.active ? '<span class="tag tag-green">Actif</span>' : '<span class="tag tag-gray">Désactivé</span>') + "</td>" +
            '<td data-label="Actions">' + (isAdmin ? '<div class="row-actions"><button class="btn btn-sm" data-toggle-user="' + esc(user.id) + '">' + (user.active ? "Désactiver" : "Activer") + "</button></div>" : "") + "</td>" +
            "</tr>";
        }).join("") + "</tbody></table></div></section>" +

      card({
        title: "Matrice des permissions",
        body: '<div class="table-wrap"><table class="table perm-table"><thead><tr><th>Module</th>' +
          Object.keys(ROLES).map(function (roleKey) { return "<th>" + esc(ROLES[roleKey].label) + "</th>"; }).join("") +
          "</tr></thead><tbody>" + matrix + "</tbody></table></div>" +
          '<p class="hint">« Écriture » autorise la création, la modification et la suppression ; « Lecture » limite la consultation. La navigation s\'adapte automatiquement au rôle connecté.</p>'
      }) +

      card({
        title: "Ce que ce système de rôles protège réellement",
        body: '<p class="small">Les rôles et permissions sont appliqués dans l\'interface et dans la logique JavaScript de cette application de démonstration. Comme tout le code et les données vivent dans le navigateur, une personne qui maîtrise les outils de développement peut les contourner. Une vraie séparation des droits exige un serveur qui vérifie chaque requête et une base de données protégée.</p>' +
          '<p class="small" style="margin-top:8px">Les mots de passe sont hachés localement pour ne pas être stockés en clair, mais ce hachage n\'offre pas de sécurité réelle face à quelqu\'un qui a accès au navigateur.</p>'
      })
    "</div>";

  container.querySelectorAll("[data-role]").forEach(function (select) {
    select.addEventListener("change", function () {
      const user = Store.find("users", select.dataset.role);
      if (!user) return;
      Store.update("users", user.id, { role: select.value });
      Store.log("utilisateurs", "update", user.id, "Rôle de " + user.name + " changé en " + ROLES[select.value].label);
      toast("Rôle mis à jour.", "ok");
      renderRoute();
    });
  });

  container.querySelectorAll("[data-toggle-user]").forEach(function (button) {
    button.addEventListener("click", function () {
      const user = Store.find("users", button.dataset.toggleUser);
      if (!user) return;
      if (user.id === Store.user.id) { toast("Vous ne pouvez pas désactiver votre propre compte.", "err"); return; }
      Store.update("users", user.id, { active: !user.active });
      Store.log("utilisateurs", "update", user.id, "Compte " + user.name + (user.active ? " activé" : " désactivé"));
      toast(user.active ? "Compte activé." : "Compte désactivé.", "ok");
      renderRoute();
    });
  });

  const addUser = container.querySelector("[data-add-user]");
  if (addUser) addUser.addEventListener("click", function () {
    FormBuilder.open({
      title: "Nouvel utilisateur",
      wide: true,
      fields: [
        { name: "name", label: "Nom complet", required: true },
        { name: "email", label: "E-mail", type: "email", required: true },
        { name: "role", label: "Rôle", type: "select", required: true, options: Object.keys(ROLES).map(function (key) { return { value: key, label: ROLES[key].label }; }) },
        { name: "department", label: "Département", type: "select", options: function () { return window.SEED.DEPARTMENTS; } },
        { name: "password", label: "Mot de passe provisoire", type: "password", required: true, hint: "Communiquez-le à la personne puis demandez-lui de le changer." }
      ],
      submitLabel: "Créer le compte",
      onSubmit: function (values, handle) {
        if (Store.data.users.some(function (u) { return u.email.toLowerCase() === values.email.toLowerCase(); })) {
          toast("Cette adresse e-mail est déjà utilisée.", "err");
          return;
        }
        const salt = makeSalt();
        Store.insert("users", {
          id: nextId("users", "USR"),
          name: values.name,
          email: values.email,
          role: values.role,
          department: values.department,
          active: true,
          salt: salt,
          passwordHash: hashPassword(values.password, salt)
        });
        Store.log("utilisateurs", "create", null, "Compte créé pour " + values.name);
        toast("Compte créé.", "ok");
        handle.close();
        renderRoute();
      }
    });
  });
};

/* ------------------------------------------------------------- paramètres */
PAGES.settings = function (container) {
  const settings = Store.data.settings;
  const isAdmin = Store.user && Store.user.role === "admin";

  container.innerHTML =
    pageHead({ title: "Paramètres", desc: "Organisation, alertes et gestion des données locales." }) +
    '<div class="stack">' +
      card({
        title: "Organisation",
        body: '<form id="settings-form" class="form-grid">' +
          '<div class="field"><label class="label" for="set-org">Nom de l\'organisation</label><input class="input" id="set-org" name="orgName" value="' + esc(settings.orgName) + '"' + (isAdmin ? "" : " disabled") + "></div>" +
          '<div class="field"><label class="label" for="set-currency">Devise</label><input class="input" id="set-currency" name="currency" value="' + esc(settings.currency) + '"' + (isAdmin ? "" : " disabled") + "></div>" +
          '<div class="field"><label class="label" for="set-leave">Congés annuels (jours)</label><input class="input" id="set-leave" name="annualLeaveDays" type="number" min="0" value="' + esc(settings.annualLeaveDays) + '"' + (isAdmin ? "" : " disabled") + "></div>" +
          '<div class="field"><label class="label" for="set-alert">Alerte contrats (jours avant échéance)</label><input class="input" id="set-alert" name="contractAlertDays" type="number" min="0" value="' + esc(settings.contractAlertDays) + '"' + (isAdmin ? "" : " disabled") + "></div>" +
          "</form>" +
          (isAdmin ? '<div style="margin-top:6px"><button class="btn btn-primary" data-save-settings>Enregistrer</button></div>' : '<p class="hint">Seul un administrateur peut modifier ces paramètres.</p>')
      }) +
      card({
        title: "Données de l'application",
        body: '<p class="small muted" style="margin-bottom:14px">Toutes les données vivent dans le stockage local de ce navigateur (clé « ' + esc(DB_KEY) + ' »). Rien n\'est envoyé sur un serveur.</p>' +
          '<div style="display:flex;gap:9px;flex-wrap:wrap">' +
          '<button class="btn" data-export-json>' + icon("download") + " Exporter les données</button>" +
          '<button class="btn" data-import-json>' + icon("folder") + " Importer une sauvegarde</button>" +
          '<button class="btn btn-danger" data-reset>Réinitialiser la démonstration</button>' +
          "</div>" +
          '<input type="file" id="import-file" accept="application/json" hidden>'
      }) +
      card({
        title: "Sécurité — ce que cette application fait et ne fait pas",
        body: '<div class="notice notice-warn" style="margin-top:0"><strong>Démonstration, pas une vraie authentification.</strong> ' +
          "L'écran de connexion, les rôles, la déconnexion automatique et le journal d'activité illustrent le fonctionnement d'un back-office. Mais cette application est statique : elle est entièrement exécutée par le navigateur, sans serveur qui vérifie les droits. " +
          "Les mots de passe sont hachés localement pour ne pas être stockés en clair ; cela n'empêche personne d'accéder aux données du navigateur. " +
          "Pour une mise en production, il faut un serveur d'authentification, une base de données avec droits d'accès, HTTPS et une journalisation côté serveur.</div>"
      }) +
      card({
        title: "À propos",
        body: infoGrid([
          ["Application", "Atlas Admin"],
          ["Version", "1.0"],
          ["Auteur", "Ryad Lagdim Soussi"],
          ["Technologies", "HTML, CSS, JavaScript — sans framework ni compilation"],
          ["Hébergement", "GitHub Pages (fichiers statiques)"],
          ["Données de démonstration", "Fictives, générées localement"]
        ])
      }) +
    "</div>";

  const save = container.querySelector("[data-save-settings]");
  if (save) save.addEventListener("click", function () {
    const form = container.querySelector("#settings-form");
    const data = {
      orgName: form.querySelector("#set-org").value.trim() || "Organisation",
      currency: form.querySelector("#set-currency").value.trim() || "MAD",
      annualLeaveDays: Number(form.querySelector("#set-leave").value) || 0,
      contractAlertDays: Number(form.querySelector("#set-alert").value) || 0
    };
    Object.assign(Store.data.settings, data);
    Store.save();
    Store.log("parametres", "update", null, "Paramètres de l'organisation mis à jour");
    toast("Paramètres enregistrés.", "ok");
    renderRoute();
  });

  const exportButton = container.querySelector("[data-export-json]");
  if (exportButton) exportButton.addEventListener("click", function () {
    downloadFile("atlas-admin-" + todayISO() + ".json", Store.exportJSON(), "application/json");
    toast("Sauvegarde téléchargée.", "ok");
  });

  const importButton = container.querySelector("[data-import-json]");
  const fileInput = container.querySelector("#import-file");
  if (importButton && fileInput) {
    importButton.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result));
          const payload = parsed.data || parsed;
          if (!payload || !Array.isArray(payload.employees) || !Array.isArray(payload.items)) {
            throw new Error("format");
          }
          COLLECTIONS.forEach(function (key) { if (!Array.isArray(payload[key])) payload[key] = []; });
          if (!payload.settings) payload.settings = Store.data.settings;
          Store.data = payload;
          Store.save();
          Store.log("parametres", "update", null, "Sauvegarde importée");
          toast("Sauvegarde importée.", "ok");
          renderRoute();
        } catch (error) {
          toast("Fichier invalide : importez un export généré par cette application.", "err");
        }
      };
      reader.readAsText(file);
    });
  }

  const reset = container.querySelector("[data-reset]");
  if (reset) reset.addEventListener("click", function () {
    Modal.confirm({
      title: "Réinitialiser la démonstration ?",
      message: "Toutes les modifications locales seront perdues et le jeu de données d'origine sera restauré.",
      confirmLabel: "Réinitialiser",
      danger: true
    }).then(function (confirmed) {
      if (!confirmed) return;
      Store.reset();
      Store.log("parametres", "update", null, "Données de démonstration réinitialisées");
      toast("Données de démonstration restaurées.", "ok");
      renderRoute();
    });
  });
};

/* ------------------------------------------------------------ recrutement */
const CANDIDATE_STAGES = [
  { key: "nouveau", label: "Nouveaux" },
  { key: "preselection", label: "Présélection" },
  { key: "entretien", label: "Entretien" },
  { key: "offre", label: "Offre" },
  { key: "recrute", label: "Recrutés" },
  { key: "refuse", label: "Refusés" }
];

PAGES.recruitment = function (container) {
  const canWrite = Store.canWrite("recrutement");
  const jobs = Store.data.jobs;
  const openJobs = jobs.filter(function (job) { return job.status === "ouvert"; });
  const candidates = Store.data.candidates;

  const jobRows = jobs.map(function (job) {
    const count = candidates.filter(function (c) { return c.jobId === job.id; }).length;
    return "<tr>" +
      '<td data-label="Poste"><strong>' + esc(job.title) + "</strong><br><small class=\"muted\">" + esc(job.contractType.toUpperCase()) + " · " + esc(job.location) + "</small></td>" +
      '<td data-label="Département">' + esc(job.department) + "</td>" +
      '<td data-label="Postes">' + job.openings + "</td>" +
      '<td data-label="Candidatures">' + count + "</td>" +
      '<td data-label="Publiée le">' + fmtDate(job.publishedAt) + "</td>" +
      '<td data-label="Statut">' + (job.status === "ouvert" ? '<span class="tag tag-green">Ouverte</span>' : job.status === "pourvu" ? '<span class="tag tag-blue">Pourvue</span>' : '<span class="tag tag-gray">Clôturée</span>') + "</td>" +
      '<td data-label="Actions"><div class="row-actions">' + (canWrite ? '<button class="btn btn-sm" data-edit-job="' + esc(job.id) + '">Modifier</button>' : "") + "</div></td>" +
      "</tr>";
  }).join("");

  const board = CANDIDATE_STAGES.map(function (stage) {
    const items = candidates.filter(function (c) { return c.stage === stage.key; });
    return '<div style="min-width:190px;flex:1"><p class="section-title" style="margin-bottom:8px">' + esc(stage.label) + " (" + items.length + ")</p>" +
      '<div style="display:grid;gap:8px">' + (items.length ? items.map(function (candidate) {
        const job = jobs.find(function (job) { return job.id === candidate.jobId; });
        return '<div class="card" style="padding:10px 12px"><strong style="font-size:13.5px">' + esc(candidate.name) + "</strong>" +
          '<p class="muted small">' + esc(job ? job.title : "—") + "</p>" +
          '<p class="small muted" style="margin-top:4px">' + esc(candidate.source) + (candidate.score ? " · score " + candidate.score : "") + "</p>" +
          (canWrite ? '<div style="margin-top:8px"><select class="select" style="height:30px;font-size:12px" data-stage="' + esc(candidate.id) + '">' +
            CANDIDATE_STAGES.map(function (s) { return '<option value="' + s.key + '"' + (candidate.stage === s.key ? " selected" : "") + ">" + esc(s.label) + "</option>"; }).join("") +
            "</select></div>" : "") + "</div>";
      }).join("") : '<p class="muted small">—</p>') + "</div></div>";
  }).join("");

  container.innerHTML =
    pageHead({
      title: "Recrutement",
      desc: "Offres ouvertes et suivi des candidatures.",
      actions: canWrite ? '<button class="btn" data-add-job>Nouvelle offre</button><button class="btn btn-primary" data-add-candidate>' + icon("plus") + " Candidat</button>" : ""
    }) +
    '<div class="stack">' +
      '<div class="grid grid-kpi">' +
        kpiCard({ label: "Offres ouvertes", icon: "target", value: openJobs.length, foot: openJobs.reduce(function (sum, job) { return sum + Number(job.openings || 0); }, 0) + " poste(s) à pourvoir" }) +
        kpiCard({ label: "Candidatures", icon: "users", value: candidates.length, foot: candidates.filter(function (c) { return c.stage === "nouveau"; }).length + " à analyser" }) +
        kpiCard({ label: "En entretien", icon: "check-square", value: candidates.filter(function (c) { return c.stage === "entretien"; }).length, foot: "à planifier cette semaine", tone: "warn" }) +
        kpiCard({ label: "Offres envoyées", icon: "file", value: candidates.filter(function (c) { return c.stage === "offre"; }).length, foot: "en attente de réponse" }) +
      "</div>" +
      card({ title: "Offres d'emploi", tight: true, body: '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Poste</th><th>Département</th><th>Postes</th><th>Candidatures</th><th>Publiée le</th><th>Statut</th><th>Actions</th></tr></thead><tbody>' + jobRows + "</tbody></table></div>" }) +
      card({ title: "Pipeline des candidatures", body: '<div style="display:flex;gap:12px;overflow-x:auto;padding-bottom:6px">' + board + "</div>" }) +
    "</div>";

  container.querySelectorAll("[data-stage]").forEach(function (select) {
    select.addEventListener("change", function () {
      const candidate = Store.find("candidates", select.dataset.stage);
      if (!candidate) return;
      Store.update("candidates", candidate.id, { stage: select.value });
      Store.log("recrutement", "update", candidate.id, "Candidat " + candidate.name + " déplacé vers « " + select.options[select.selectedIndex].text + " »");
      toast("Étape mise à jour.", "ok");
      renderRoute();
    });
  });

  container.querySelectorAll("[data-edit-job]").forEach(function (button) {
    button.addEventListener("click", function () {
      const job = Store.find("jobs", button.dataset.editJob);
      openJobForm(job);
    });
  });

  const addJob = container.querySelector("[data-add-job]");
  if (addJob) addJob.addEventListener("click", function () { openJobForm(null); });

  const addCandidate = container.querySelector("[data-add-candidate]");
  if (addCandidate) addCandidate.addEventListener("click", function () {
    FormBuilder.open({
      title: "Nouvelle candidature",
      wide: true,
      fields: [
        { name: "name", label: "Nom du candidat", required: true },
        { name: "jobId", label: "Offre", type: "select", required: true, options: jobs.map(function (job) { return { value: job.id, label: job.title }; }) },
        { name: "email", label: "E-mail", type: "email", required: true },
        { name: "phone", label: "Téléphone", type: "tel" },
        { name: "source", label: "Source", type: "select", options: ["LinkedIn", "Site carrière", "Cooptation", "Marocannonces", "Candidature spontanée"] },
        { name: "stage", label: "Étape", type: "select", required: true, options: CANDIDATE_STAGES.map(function (s) { return { value: s.key, label: s.label }; }) },
        { name: "note", label: "Note interne", type: "textarea", full: true }
      ],
      submitLabel: "Ajouter",
      onSubmit: function (values, handle) {
        const row = Object.assign({ id: nextId("candidates", "CAN"), appliedAt: todayISO(), score: 0 }, values);
        Store.insert("candidates", row);
        Store.log("recrutement", "create", row.id, "Candidature de " + row.name + " enregistrée");
        toast("Candidature ajoutée.", "ok");
        handle.close();
        renderRoute();
      }
    });
  });
};

function openJobForm(job) {
  FormBuilder.open({
    title: job ? "Modifier l'offre" : "Nouvelle offre",
    wide: true,
    values: job || { publishedAt: todayISO(), openings: 1, status: "ouvert" },
    fields: [
      { name: "title", label: "Intitulé du poste", required: true, full: true },
      { name: "department", label: "Département", type: "select", required: true, options: function () { return window.SEED.DEPARTMENTS; } },
      { name: "contractType", label: "Type de contrat", type: "select", required: true, options: function () { return Object.keys(CONTRACT_LABELS).map(function (k) { return { value: k, label: CONTRACT_LABELS[k] }; }); } },
      { name: "location", label: "Lieu", type: "select", required: true, options: function () { return window.SEED.SITES; } },
      { name: "openings", label: "Nombre de postes", type: "number", min: 1, required: true },
      { name: "publishedAt", label: "Date de publication", type: "date", required: true },
      { name: "status", label: "Statut", type: "select", required: true, options: [{ value: "ouvert", label: "Ouverte" }, { value: "pourvu", label: "Pourvue" }, { value: "cloture", label: "Clôturée" }] },
      { name: "description", label: "Description", type: "textarea", full: true }
    ],
    submitLabel: job ? "Enregistrer" : "Créer l'offre",
    onSubmit: function (values, handle) {
      if (job) {
        Store.update("jobs", job.id, values);
        Store.log("recrutement", "update", job.id, "Offre « " + values.title + " » modifiée");
      } else {
        const row = Object.assign({ id: nextId("jobs", "OFF"), managerId: null }, values);
        Store.insert("jobs", row);
        Store.log("recrutement", "create", row.id, "Offre « " + row.title + " » publiée");
      }
      toast("Offre enregistrée.", "ok");
      handle.close();
      renderRoute();
    }
  });
}

/* ---------------------------------------------------------------- pointage */
PAGES.attendance = function (container) {
  const days = Store.attendanceDays();
  const state = getListState("__pointage");
  if (!state.filters.date || days.indexOf(state.filters.date) === -1) state.filters.date = days[0];
  const selectedDate = state.filters.date;
  const records = Store.attendanceFor(selectedDate);
  const counts = { present: 0, retard: 0, teletravail: 0, absent: 0, conge: 0 };
  records.forEach(function (record) { counts[record.status] = (counts[record.status] || 0) + 1; });
  const rate = records.length ? Math.round(((counts.present + counts.retard + counts.teletravail) / records.length) * 100) : 0;

  const rows = records.map(function (record) {
    const employee = Store.employee(record.employeeId);
    return "<tr>" +
      '<td data-label="Employé">' + (employee ? employeeCell(employee) : "—") + "</td>" +
      '<td data-label="Arrivée">' + esc(record.checkIn || "—") + "</td>" +
      '<td data-label="Départ">' + esc(record.checkOut || "—") + "</td>" +
      '<td data-label="Heures">' + record.hours + "</td>" +
      '<td data-label="Statut">' + attendanceTag(record.status) + "</td>" +
      '<td data-label="Note">' + esc(record.note || "") + "</td>" +
      "</tr>";
  }).join("");

  const dayOptions = days.map(function (day) {
    return '<option value="' + esc(day) + '"' + (day === selectedDate ? " selected" : "") + ">" + fmtDate(day) + " — " + DAYS_FR[parseDate(day).getDay()] + "</option>";
  }).join("");

  container.innerHTML =
    pageHead({
      title: "Pointage",
      desc: "Feuille de présence quotidienne et suivi des heures.",
      actions: Store.canWrite("pointage") ? '<button class="btn btn-primary" data-add-attendance>' + icon("plus") + " Saisir un pointage</button>" : ""
    }) +
    '<div class="stack">' +
      '<div class="grid grid-kpi">' +
        kpiCard({ label: "Taux de présence", icon: "clock", value: rate + " %", foot: fmtDate(selectedDate), tone: rate >= 90 ? "ok" : "warn" }) +
        kpiCard({ label: "Présents", icon: "check", value: counts.present + counts.teletravail, foot: counts.retard + " retard(s)", tone: "ok" }) +
        kpiCard({ label: "Absents", icon: "alert", value: counts.absent, foot: "non justifiés", tone: counts.absent ? "danger" : "" }) +
        kpiCard({ label: "En congé", icon: "calendar", value: counts.conge, foot: "congés validés" }) +
      "</div>" +
      card({
        title: "Feuille de présence",
        actions: '<select class="select" style="width:auto;min-width:230px" data-day>' + dayOptions + "</select>",
        tight: true,
        body: rows ? '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Employé</th><th>Arrivée</th><th>Départ</th><th>Heures</th><th>Statut</th><th>Note</th></tr></thead><tbody>' + rows + "</tbody></table></div>" : emptyBlock("Aucun pointage", "Choisissez une autre date ou saisissez une entrée.")
      }) +
      card({ title: "Présence par jour (12 derniers jours ouvrés)", body: dailyAttendanceChart() }) +
    "</div>";

  const daySelect = container.querySelector("[data-day]");
  if (daySelect) daySelect.addEventListener("change", function () {
    state.filters.date = daySelect.value;
    renderRoute();
  });

  const addButton = container.querySelector("[data-add-attendance]");
  if (addButton) addButton.addEventListener("click", function () {
    FormBuilder.open({
      title: "Saisir un pointage",
      wide: true,
      values: { date: selectedDate, status: "present", checkIn: "08:30", checkOut: "17:30", hours: 8 },
      fields: [
        { name: "employeeId", label: "Employé", type: "select", required: true, options: Store.data.employees.map(function (e) { return { value: e.id, label: fullName(e) }; }) },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "status", label: "Statut", type: "select", required: true, options: ATTENDANCE_OPTIONS },
        { name: "checkIn", label: "Arrivée", placeholder: "08:30" },
        { name: "checkOut", label: "Départ", placeholder: "17:30" },
        { name: "hours", label: "Heures", type: "number", min: 0, step: 0.5 },
        { name: "note", label: "Note", type: "textarea", full: true }
      ],
      submitLabel: "Enregistrer",
      onSubmit: function (values, handle) {
        const row = Object.assign({ id: nextId("attendance", "PTG") }, values);
        Store.insert("attendance", row);
        Store.log("pointage", "create", row.id, "Pointage saisi pour " + fullName(Store.employee(row.employeeId)) + " le " + fmtDate(row.date));
        toast("Pointage enregistré.", "ok");
        handle.close();
        renderRoute();
      }
    });
  });
};

function dailyAttendanceChart() {
  const days = Store.attendanceDays().slice(0, 12).reverse();
  const items = days.map(function (day) {
    const records = Store.attendanceFor(day);
    const present = records.filter(function (r) { return r.status === "present" || r.status === "retard" || r.status === "teletravail"; }).length;
    return { label: fmtDate(day).slice(0, 5), value: records.length ? Math.round((present / records.length) * 100) : 0 };
  });
  return barsHTML(items, { format: function (value) { return value + " %"; } });
}

/* -------------------------------------------------------------------- paie */
PAGES.payroll = function (container) {
  const periods = Store.periods();
  const state = getListState("__paie");
  if (!state.filters.period || periods.indexOf(state.filters.period) === -1) state.filters.period = periods[0];
  const period = state.filters.period;
  const payslips = Store.data.payslips.filter(function (p) { return p.period === period; });
  const totals = Store.payslipTotals(period);
  const totalCnss = payslips.reduce(function (sum, p) { return sum + Number(p.cnss || 0); }, 0);
  const totalAmo = payslips.reduce(function (sum, p) { return sum + Number(p.amo || 0); }, 0);
  const totalIr = payslips.reduce(function (sum, p) { return sum + Number(p.ir || 0); }, 0);

  const rows = payslips.map(function (payslip) {
    const employee = Store.employee(payslip.employeeId);
    return "<tr>" +
      '<td data-label="Employé">' + (employee ? employeeCell(employee) : "—") + "</td>" +
      '<td data-label="Brut">' + fmtMoney(payslip.gross) + "</td>" +
      '<td data-label="CNSS">' + fmtMoney(payslip.cnss) + "</td>" +
      '<td data-label="AMO">' + fmtMoney(payslip.amo) + "</td>" +
      '<td data-label="IR">' + fmtMoney(payslip.ir) + "</td>" +
      '<td data-label="Prime">' + fmtMoney(payslip.bonus) + "</td>" +
      '<td data-label="Net">' + "<strong>" + fmtMoney(payslip.net) + "</strong></td>" +
      '<td data-label="État">' + payslipTag(payslip.status) + "</td>" +
      '<td data-label="Actions"><div class="row-actions"><button class="btn btn-sm" data-payslip="' + esc(payslip.id) + '">Bulletin</button></div></td>' +
      "</tr>";
  }).join("");

  container.innerHTML =
    pageHead({
      title: "Paie & bulletins",
      desc: "Masse salariale, cotisations et bulletins par période.",
      actions: '<select class="select" style="width:auto;min-width:180px" data-period>' + periods.map(function (p) {
        return '<option value="' + esc(p) + '"' + (p === period ? " selected" : "") + ">" + esc(monthLabel(p)) + "</option>";
      }).join("") + "</select>"
    }) +
    '<div class="stack">' +
      '<div class="grid grid-kpi">' +
        kpiCard({ label: "Masse salariale brute", icon: "wallet", value: fmtMoney(totals.gross), foot: totals.count + " bulletins" }) +
        kpiCard({ label: "Net à payer", icon: "receipt", value: fmtMoney(totals.net), foot: monthLabel(period) }) +
        kpiCard({ label: "Cotisations sociales", icon: "shield", value: fmtMoney(totalCnss + totalAmo), foot: "CNSS " + fmtMoney(totalCnss) + " · AMO " + fmtMoney(totalAmo) }) +
        kpiCard({ label: "Impôt sur le revenu", icon: "file", value: fmtMoney(totalIr), foot: "retenu à la source" }) +
      "</div>" +
      card({ title: "Bulletins — " + monthLabel(period), tight: true, body: '<div class="table-wrap"><table class="table responsive"><thead><tr><th>Employé</th><th>Brut</th><th>CNSS</th><th>AMO</th><th>IR</th><th>Prime</th><th>Net</th><th>État</th><th>Actions</th></tr></thead><tbody>' + rows + "</tbody></table></div>" }) +
      card({
        title: "Masse salariale par mois",
        body: barsHTML(Store.periods().slice().reverse().map(function (p) {
          const monthTotals = Store.payslipTotals(p);
          return { label: monthLabel(p).slice(0, 4), value: monthTotals.net };
        }), { format: fmtMoney })
      }) +
    "</div>";

  const periodSelect = container.querySelector("[data-period]");
  if (periodSelect) periodSelect.addEventListener("change", function () {
    state.filters.period = periodSelect.value;
    renderRoute();
  });

  container.querySelectorAll("[data-payslip]").forEach(function (button) {
    button.addEventListener("click", function () {
      const payslip = Store.find("payslips", button.dataset.payslip);
      const employee = Store.employee(payslip.employeeId);
      Modal.open({
        title: "Bulletin " + monthLabel(payslip.period),
        wide: true,
        body: '<div class="profile-head" style="margin-bottom:16px">' + (employee ? avatarHTML(employee.firstName, employee.lastName, employee.id, "lg") : "") +
          '<div><h2>' + esc(employee ? fullName(employee) : "—") + '</h2><p class="profile-sub">' + esc(employee ? employee.position : "") + " · " + esc(employee ? employee.department : "") + "</p></div></div>" +
          '<table class="table"><tbody>' +
          '<tr><td>Période</td><td style="text-align:right">' + esc(monthLabel(payslip.period)) + "</td></tr>" +
          '<tr><td>Salaire brut</td><td style="text-align:right">' + fmtMoney(payslip.gross) + "</td></tr>" +
          '<tr><td>Prime</td><td style="text-align:right">' + fmtMoney(payslip.bonus) + "</td></tr>" +
          '<tr><td>CNSS (4,48 %)</td><td style="text-align:right">-' + fmtMoney(payslip.cnss) + "</td></tr>" +
          '<tr><td>AMO (2,26 %)</td><td style="text-align:right">-' + fmtMoney(payslip.amo) + "</td></tr>" +
          '<tr><td>Impôt sur le revenu</td><td style="text-align:right">-' + fmtMoney(payslip.ir) + "</td></tr>" +
          '<tr><td><strong>Net à payer</strong></td><td style="text-align:right"><strong>' + fmtMoney(payslip.net) + "</strong></td></tr>" +
          "</tbody></table>" +
          '<p class="hint">Calcul indicatif de démonstration : les taux et barèmes réels dépendent de la réglementation en vigueur et de la situation de chaque salarié.</p>',
        footer: '<button class="btn" data-print-payslip>Imprimer</button><button class="btn btn-primary" data-close>Fermer</button>'
      });
      const print = document.querySelector("[data-print-payslip]");
      if (print) print.addEventListener("click", function () { window.print(); });
    });
  });
};
