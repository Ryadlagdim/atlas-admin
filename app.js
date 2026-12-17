/* ==========================================================================
   Atlas Admin — amorçage, connexion, routage et interactions globales
   ========================================================================== */

const ROUTES = {
  "tableau-de-bord": { module: "dashboard", page: "dashboard", title: "Tableau de bord" },
  "rapports": { module: "rapports", page: "reports", title: "Rapports & exports" },
  "alertes": { module: "notifications", page: "alerts", title: "Alertes" },

  "employes": { module: "employes", list: "employes", title: "Employés" },
  "employe": { module: "employes", detail: viewEmployee, parent: "employes", title: "Fiche employé" },
  "contrats": { module: "contrats", list: "contrats", title: "Contrats" },
  "contrat": { module: "contrats", detail: viewContract, parent: "contrats", title: "Contrat" },
  "conges": { module: "conges", list: "conges", title: "Congés & absences" },
  "conge": { module: "conges", detail: viewLeave, parent: "conges", title: "Demande de congé" },
  "pointage": { module: "pointage", page: "attendance", title: "Pointage" },
  "paie": { module: "paie", page: "payroll", title: "Paie & bulletins" },
  "recrutement": { module: "recrutement", page: "recruitment", title: "Recrutement" },
  "formations": { module: "formations", list: "formations", title: "Formations" },
  "formation": { module: "formations", detail: viewTraining, parent: "formations", title: "Formation" },

  "annuaire": { module: "annuaire", page: "directory", title: "Annuaire" },
  "departements": { module: "departements", page: "departments", title: "Départements" },
  "documents": { module: "documents", list: "documents", title: "Documents" },
  "document": { module: "documents", detail: viewDocument, parent: "documents", title: "Document" },
  "demandes": { module: "demandes", list: "demandes", title: "Demandes & validations" },
  "demande": { module: "demandes", detail: viewRequest, parent: "demandes", title: "Demande" },

  "articles": { module: "articles", list: "articles", title: "Articles" },
  "article": { module: "articles", detail: viewItem, parent: "articles", title: "Fiche article" },
  "mouvements": { module: "mouvements", list: "mouvements", title: "Mouvements" },
  "fournisseurs": { module: "fournisseurs", list: "fournisseurs", title: "Fournisseurs" },
  "fournisseur": { module: "fournisseurs", detail: viewSupplier, parent: "fournisseurs", title: "Fournisseur" },
  "commandes": { module: "commandes", list: "commandes", title: "Commandes d'achat" },
  "commande": { module: "commandes", detail: viewOrder, parent: "commandes", title: "Commande" },
  "factures": { module: "factures", list: "factures", title: "Factures" },
  "facture": { module: "factures", detail: viewInvoice, parent: "factures", title: "Facture" },
  "actifs": { module: "actifs", list: "actifs", title: "Parc & équipements" },
  "actif": { module: "actifs", detail: viewAsset, parent: "actifs", title: "Équipement" },

  "utilisateurs": { module: "utilisateurs", page: "users", title: "Utilisateurs & rôles" },
  "journal": { module: "journal", list: "journal", title: "Journal d'activité" },
  "parametres": { module: "parametres", page: "settings", title: "Paramètres" }
};

const DEFAULT_ROUTE = "tableau-de-bord";

/* --------------------------------------------------------------- éléments */
const el = {
  loginScreen: document.getElementById("login-screen"),
  app: document.getElementById("app"),
  nav: document.getElementById("nav"),
  view: document.getElementById("view"),
  pageTitle: document.getElementById("page-title"),
  pageSub: document.getElementById("page-sub"),
  search: document.getElementById("global-search"),
  searchResults: document.getElementById("search-results"),
  bellCount: document.getElementById("bell-count"),
  sidebar: document.getElementById("sidebar"),
  scrim: document.getElementById("scrim")
};

/* ------------------------------------------------------------------- menu */
function renderNav(activeKey) {
  const modules = Store.visibleModules();
  const groups = [];
  modules.forEach(function (module) {
    let group = groups.find(function (g) { return g.name === module.group; });
    if (!group) { group = { name: module.group, items: [] }; groups.push(group); }
    group.items.push(module);
  });

  const alerts = Store.notifications();
  const badges = {
    conges: Store.pendingLeaves().length,
    demandes: Store.data.requests.filter(function (r) { return r.status === "en_attente"; }).length,
    alertes: alerts.filter(function (a) { return a.severity !== "info"; }).length,
    articles: Store.lowStockItems().length
  };

  el.nav.innerHTML = groups.map(function (group) {
    return '<div class="nav-group"><p class="nav-group-title">' + esc(group.name) + "</p>" +
      group.items.map(function (module) {
        const badge = badges[module.key];
        return '<a class="nav-item' + (module.key === activeKey ? " active" : "") + '" href="' + module.route + '" data-nav="' + module.key + '">' +
          '<span class="nav-icon">' + icon(module.icon) + "</span><span>" + esc(module.label) + "</span>" +
          (badge ? '<span class="nav-badge' + (module.key === "articles" ? " warn" : "") + '">' + badge + "</span>" : "") +
          "</a>";
      }).join("") + "</div>";
  }).join("");

  el.nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeSidebar);
  });

  const user = Store.user;
  if (user) {
    document.getElementById("user-avatar").textContent = initials(user.name.split(" ")[0], user.name.split(" ")[1] || "");
    document.getElementById("user-avatar").className = "avatar " + avatarClass(user.id);
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("user-role").textContent = ROLES[user.role] ? ROLES[user.role].label : user.role;
  }
}

function updateBell() {
  const alerts = Store.notifications().filter(function (alert) { return alert.severity !== "info"; });
  if (!el.bellCount) return;
  if (alerts.length) {
    el.bellCount.hidden = false;
    el.bellCount.textContent = alerts.length > 99 ? "99+" : alerts.length;
  } else {
    el.bellCount.hidden = true;
  }
}

/* ---------------------------------------------------------------- routage */
function parseHash() {
  const raw = String(location.hash || "").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  return { key: parts[0] || DEFAULT_ROUTE, id: parts[1] || null };
}

function renderRoute() {
  if (!Store.user) return;
  const route = parseHash();
  let definition = ROUTES[route.key];
  if (!definition) {
    location.hash = "#/" + DEFAULT_ROUTE;
    return;
  }
  if (!Store.canSee(definition.module)) {
    el.pageTitle.textContent = "Accès non autorisé";
    el.pageSub.textContent = "Votre rôle ne donne pas accès à ce module.";
    el.view.innerHTML = card({
      body: emptyBlock("Accès refusé", "Le rôle « " + (ROLES[Store.user.role] ? ROLES[Store.user.role].label : Store.user.role) + " » n'a pas accès au module " + (definition.title || route.key) + ". Contactez un administrateur si vous pensez qu'il s'agit d'une erreur.")
    });
    renderNav(null);
    return;
  }

  el.pageTitle.textContent = definition.title;
  el.pageSub.textContent = "";
  document.title = definition.title + " · Atlas Admin";
  el.view.innerHTML = "";
  el.view.scrollTop = 0;

  if (definition.page) {
    PAGES[definition.page](el.view, route.id);
  } else if (definition.list) {
    const config = REGISTRY[definition.list];
    const activeState = getListState(definition.list);
    el.pageSub.textContent = config.desc;
    el.view.innerHTML = listPageHTML(definition.list);
    bindList(el.view, definition.list);
    if (!activeState.sortKey) activeState.sortKey = (config.defaultSort || {}).key;
  } else if (definition.detail) {
    definition.detail(el.view, route.id);
  }

  renderNav(definition.parent || definition.module);
  updateBell();
  hydrateQR(el.view);
  bindQrActions(el.view);
  if (window.innerWidth < 900) closeSidebar();
}

/* --------------------------------------------------------------- recherche */
let searchIndex = -1;

function renderSearchResults(results) {
  if (!results.length) {
    el.searchResults.innerHTML = '<p class="sr-empty">Aucun résultat.</p>';
  } else {
    let lastGroup = null;
    let index = 0;
    el.searchResults.innerHTML = results.map(function (result) {
      let html = "";
      if (result.group !== lastGroup) {
        html += '<p class="sr-group">' + esc(result.group) + "</p>";
        lastGroup = result.group;
      }
      const marker = '<span class="avatar sm ' + (result.color || "") + '">' + (result.avatar || "•") + "</span>";
      html += '<button class="sr-item" data-result="' + index + '" data-route="' + esc(result.route) + '">' + marker +
        '<span class="sr-main"><strong>' + esc(result.title) + "</strong><small>" + esc(result.sub) + "</small></span></button>";
      index++;
      return html;
    }).join("");
  }
  el.searchResults.hidden = false;
  el.search.setAttribute("aria-expanded", "true");
  searchIndex = -1;
}

function closeSearch() {
  el.searchResults.hidden = true;
  el.search.setAttribute("aria-expanded", "false");
  searchIndex = -1;
}

function bindSearch() {
  el.search.addEventListener("input", debounce(function () {
    const term = el.search.value.trim();
    if (term.length < 2) { closeSearch(); return; }
    renderSearchResults(Store.search(term));
  }, 160));

  el.search.addEventListener("keydown", function (event) {
    const items = Array.from(el.searchResults.querySelectorAll(".sr-item"));
    if (event.key === "ArrowDown" && items.length) {
      event.preventDefault();
      searchIndex = Math.min(items.length - 1, searchIndex + 1);
      items.forEach(function (item, i) { item.classList.toggle("active", i === searchIndex); });
      items[searchIndex].scrollIntoView({ block: "nearest" });
    } else if (event.key === "ArrowUp" && items.length) {
      event.preventDefault();
      searchIndex = Math.max(0, searchIndex - 1);
      items.forEach(function (item, i) { item.classList.toggle("active", i === searchIndex); });
      items[searchIndex].scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      const target = items[searchIndex] || items[0];
      if (target) {
        event.preventDefault();
        location.hash = target.dataset.route;
        el.search.value = "";
        closeSearch();
        el.search.blur();
      }
    } else if (event.key === "Escape") {
      closeSearch();
      el.search.blur();
    }
  });

  el.searchResults.addEventListener("click", function (event) {
    const item = event.target.closest("[data-route]");
    if (!item) return;
    location.hash = item.dataset.route;
    el.search.value = "";
    closeSearch();
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest("#search-box")) closeSearch();
  });
}

/* ---------------------------------------------------------------- sidebar */
function openSidebar() {
  el.sidebar.classList.add("open");
  el.scrim.hidden = false;
  const menu = document.getElementById("menu-btn");
  if (menu) menu.setAttribute("aria-expanded", "true");
}

function closeSidebar() {
  el.sidebar.classList.remove("open");
  el.scrim.hidden = true;
  const menu = document.getElementById("menu-btn");
  if (menu) menu.setAttribute("aria-expanded", "false");
}

/* ------------------------------------------------------------- connexion */
function renderDemoAccounts() {
  const list = document.getElementById("demo-list");
  if (!list) return;
  list.innerHTML = window.SEED.users.map(function (user) {
    return '<button type="button" class="demo-btn" data-demo-email="' + esc(user.email) + '" data-demo-password="' + esc(user.password) + '">' +
      '<span class="avatar ' + avatarClass(user.id) + '">' + esc(initials(user.name.split(" ")[0], user.name.split(" ")[1])) + "</span>" +
      "<span><strong>" + esc(user.name) + "</strong><small>" + esc(ROLES[user.role].label) + " · " + esc(user.email) + "</small></span></button>";
  }).join("");
  list.querySelectorAll("[data-demo-email]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.getElementById("login-email").value = button.dataset.demoEmail;
      document.getElementById("login-password").value = button.dataset.demoPassword;
      document.getElementById("login-submit").focus();
    });
  });
}

function bindLogin() {
  const form = document.getElementById("login-form");
  const errorBox = document.getElementById("login-error");
  const toggle = document.getElementById("toggle-password");
  const password = document.getElementById("login-password");

  toggle.addEventListener("click", function () {
    const isPassword = password.type === "password";
    password.type = isPassword ? "text" : "password";
    toggle.textContent = isPassword ? "Masquer" : "Afficher";
    toggle.setAttribute("aria-label", isPassword ? "Masquer le mot de passe" : "Afficher le mot de passe");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value;
    const pass = password.value;
    const remember = document.getElementById("remember-me").checked;
    const result = Store.login(email, pass, remember);
    if (!result.ok) {
      errorBox.textContent = result.error;
      errorBox.hidden = false;
      password.focus();
      password.select();
      return;
    }
    errorBox.hidden = true;
    enterApp();
  });
}

function enterApp() {
  el.loginScreen.hidden = true;
  el.app.hidden = false;
  document.getElementById("login-form").reset();
  document.getElementById("login-error").hidden = true;
  renderNav(null);
  if (!location.hash || location.hash === "#" || location.hash === "#/") {
    location.hash = "#/" + DEFAULT_ROUTE;
  }
  renderRoute();
}

function showLogin() {
  el.app.hidden = true;
  el.loginScreen.hidden = false;
  renderDemoAccounts();
  const email = document.getElementById("login-email");
  if (email) setTimeout(function () { email.focus(); }, 60);
}

function logout(reason) {
  Store.logout(reason);
  showLogin();
  if (reason) toast(reason, "err");
}

/* --------------------------------------------------------- interactions */
function bindGlobal() {
  document.getElementById("logout-btn").addEventListener("click", function () {
    logout("Vous avez été déconnecté.");
  });

  document.getElementById("menu-btn").addEventListener("click", openSidebar);
  document.getElementById("sidebar-close").addEventListener("click", closeSidebar);
  el.scrim.addEventListener("click", closeSidebar);

  document.getElementById("bell-btn").addEventListener("click", function () {
    if (Store.canSee("notifications")) location.hash = "#/alertes";
    else toast("Votre rôle ne donne pas accès aux alertes.", "err");
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (Modal.closeTop()) return;
      closeSearch();
      return;
    }
    const tag = (event.target.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select" || event.target.isContentEditable;
    if (event.key === "/" && !typing) {
      event.preventDefault();
      el.search.focus();
    }
  });

  window.addEventListener("hashchange", function () {
    renderRoute();
    el.view.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  ["click", "keydown", "touchstart"].forEach(function (eventName) {
    document.addEventListener(eventName, debounce(function () {
      if (Store.user) Store.touchSession();
    }, 4000), { passive: true });
  });

  setInterval(function () {
    if (!Store.user) return;
    if (Store.sessionAge() > IDLE_LIMIT_MS) logout("Session expirée après 30 minutes d'inactivité.");
  }, 60000);
}

/* ------------------------------------------------------------ démarrage */
function boot() {
  Store.init();
  renderDemoAccounts();
  bindLogin();
  bindGlobal();
  bindSearch();
  if (Store.user) enterApp();
  else showLogin();
  updateBell();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
