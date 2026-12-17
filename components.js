/* ==========================================================================
   Atlas Admin — composants partagés (icônes, tables, formulaires, QR, graphes)
   ========================================================================== */

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 5.5a3 3 0 0 1 0 5.6"/><path d="M19 20a5.5 5.5 0 0 0-3-4.9"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  wallet: '<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/><circle cx="17" cy="14.5" r="1.2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  cap: '<path d="M3 9l9-4 9 4-9 4-9-4z"/><path d="M7 11.5V16c0 1.7 2.2 3 5 3s5-1.3 5-3v-4.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5"/>',
  sitemap: '<rect x="9" y="2.5" width="6" height="5" rx="1.2"/><rect x="2.5" y="16" width="6" height="5" rx="1.2"/><rect x="15.5" y="16" width="6" height="5" rx="1.2"/><path d="M12 7.5V12M5.5 16v-4h13v4"/>',
  folder: '<path d="M3 7.5A2 2 0 0 1 5 5.5h4l2 2.5h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  "check-square": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12.5l2.8 2.8L16.5 9"/>',
  box: '<path d="M12 2.8l8.5 4.7v9L12 21.2 3.5 16.5v-9z"/><path d="M3.5 7.5L12 12.2l8.5-4.7M12 12.2v9"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  truck: '<rect x="1.5" y="6" width="12" height="10" rx="1.5"/><path d="M13.5 9.5H18l3 3.5V16h-7.5"/><circle cx="5.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2.5 3.5h3l2.5 11h10.5l2-7.5H6"/>',
  receipt: '<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21z"/><path d="M9 8h6M9 12h6"/>',
  laptop: '<rect x="4" y="4.5" width="16" height="11" rx="1.8"/><path d="M2.5 19h19"/>',
  shield: '<path d="M12 3l7.5 3v6c0 4.4-3 8-7.5 9.2C7.5 20 4.5 16.4 4.5 12V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  activity: '<path d="M2.5 12.5h4l2.5-7 4 14 2.5-7h6"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 13.6H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.7 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9.5A1.7 1.7 0 0 0 10.5 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M13.5 6.5l3 3"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  download: '<path d="M12 3v12"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4 20h16"/>',
  print: '<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  alert: '<path d="M12 3.5l9.5 16.5H2.5z"/><path d="M12 9.5v4.5M12 17h.01"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M20 20v.01"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 6.5l9 6.5 9-6.5"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h6"/>',
  briefcase: '<rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M2.5 12h19"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'
};

function icon(name, cls) {
  const path = ICONS[name] || ICONS.grid;
  return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
}

/* ------------------------------------------------------------------ toast */
function toast(message, type) {
  const wrap = document.getElementById("toast-wrap");
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = "toast" + (type ? " " + type : "");
  el.setAttribute("role", "status");
  el.innerHTML = '<span>' + esc(message) + '</span><button class="toast-close" aria-label="Fermer">✕</button>';
  wrap.appendChild(el);
  const remove = function () { el.remove(); };
  el.querySelector(".toast-close").addEventListener("click", remove);
  setTimeout(remove, type === "err" ? 5200 : 3200);
}

/* ------------------------------------------------------------------ modal */
const Modal = {
  stack: [],

  open: function (options) {
    const root = document.getElementById("modal-root");
    const wrap = document.createElement("div");
    wrap.className = "modal";
    wrap.innerHTML =
      '<div class="scrim" data-close="1"></div>' +
      '<div class="modal-card' + (options.wide ? " wide" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(options.title || "") + '">' +
        '<div class="modal-head"><h2>' + esc(options.title || "") + '</h2>' +
        '<button class="icon-btn" data-close="1" aria-label="Fermer">✕</button></div>' +
        '<div class="modal-body"></div>' +
        (options.footer ? '<div class="modal-foot"></div>' : "") +
      "</div>";
    const body = wrap.querySelector(".modal-body");
    if (typeof options.body === "string") body.innerHTML = options.body;
    else if (options.body) body.appendChild(options.body);
    if (options.footer) {
      const foot = wrap.querySelector(".modal-foot");
      if (typeof options.footer === "string") foot.innerHTML = options.footer;
      else foot.appendChild(options.footer);
    }
    root.appendChild(wrap);
    const previousFocus = document.activeElement;

    const handle = {
      el: wrap,
      body: body,
      close: function () {
        wrap.remove();
        Modal.stack = Modal.stack.filter(function (m) { return m !== handle; });
        if (previousFocus && previousFocus.focus) previousFocus.focus();
      }
    };
    Modal.stack.push(handle);

    wrap.addEventListener("click", function (event) {
      const target = event.target.closest("[data-close]");
      if (target) handle.close();
    });

    setTimeout(function () {
      const focusable = wrap.querySelector("input, select, textarea, button.btn-primary");
      if (focusable) focusable.focus();
    }, 30);

    if (options.onMount) options.onMount(handle);
    return handle;
  },

  confirm: function (options) {
    return new Promise(function (resolve) {
      const footer = document.createElement("div");
      footer.style.display = "flex";
      footer.style.gap = "9px";
      const cancel = document.createElement("button");
      cancel.className = "btn";
      cancel.textContent = options.cancelLabel || "Annuler";
      const ok = document.createElement("button");
      ok.className = "btn " + (options.danger ? "btn-danger" : "btn-primary");
      ok.textContent = options.confirmLabel || "Confirmer";
      footer.appendChild(cancel);
      footer.appendChild(ok);

      const handle = Modal.open({
        title: options.title || "Confirmer",
        body: '<p style="font-size:14.5px;color:var(--ink-2)">' + esc(options.message || "") + "</p>",
        footer: footer
      });
      let settled = false;
      const finish = function (value) {
        if (settled) return;
        settled = true;
        handle.close();
        resolve(value);
      };
      cancel.addEventListener("click", function () { finish(false); });
      ok.addEventListener("click", function () { finish(true); });
      handle.el.addEventListener("click", function (event) {
        if (event.target.closest(".scrim")) finish(false);
      });
    });
  },

  closeTop: function () {
    const top = Modal.stack[Modal.stack.length - 1];
    if (top) top.close();
    return Boolean(top);
  }
};

/* ---------------------------------------------------------------- drawer */
const Drawer = {
  open: function (options) {
    const root = document.getElementById("drawer-root");
    const wrap = document.createElement("div");
    wrap.className = "drawer";
    wrap.innerHTML =
      '<div class="scrim" data-close="1"></div>' +
      '<aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="' + esc(options.title || "") + '">' +
        '<div class="drawer-head"><div class="drawer-title"><h2>' + esc(options.title || "") + "</h2>" +
        (options.sub ? '<p class="drawer-sub">' + options.sub + "</p>" : "") + "</div>" +
        '<div class="drawer-head-actions"></div>' +
        '<button class="icon-btn" data-close="1" aria-label="Fermer">✕</button></div>' +
        '<div class="drawer-body"></div>' +
      "</aside>";
    const body = wrap.querySelector(".drawer-body");
    if (typeof options.body === "string") body.innerHTML = options.body;
    else if (options.body) body.appendChild(options.body);
    if (options.actions) wrap.querySelector(".drawer-head-actions").appendChild(options.actions);
    root.appendChild(wrap);

    const handle = {
      el: wrap,
      body: body,
      close: function () { wrap.remove(); }
    };
    wrap.addEventListener("click", function (event) {
      if (event.target.closest("[data-close]")) handle.close();
    });
    if (options.onMount) options.onMount(handle);
    return handle;
  }
};

/* ---------------------------------------------------------- formulaires */
const FormBuilder = {
  /**
   * Construit un formulaire à partir d'une description de champs.
   * field = { name, label, type, options, required, hint, placeholder, full, min, step, value }
   */
  render: function (fields, values) {
    const html = ['<div class="form-grid">'];
    fields.forEach(function (field) {
      const value = values && values[field.name] !== undefined ? values[field.name] : (field.value !== undefined ? field.value : "");
      const id = "f-" + field.name;
      const full = field.full || field.type === "textarea" ? " full" : "";
      html.push('<div class="field' + full + '" data-field="' + esc(field.name) + '">');
      html.push('<label class="label" for="' + id + '">' + esc(field.label) + (field.required ? ' <span aria-hidden="true" style="color:var(--danger)">*</span>' : "") + "</label>");

      if (field.type === "select") {
        const options = typeof field.options === "function" ? field.options() : (field.options || []);
        html.push('<select class="select" id="' + id + '" name="' + esc(field.name) + '"' + (field.required ? " required" : "") + ">");
        html.push('<option value="">— Choisir —</option>');
        options.forEach(function (option) {
          const optValue = typeof option === "string" ? option : option.value;
          const optLabel = typeof option === "string" ? option : option.label;
          html.push('<option value="' + esc(optValue) + '"' + (String(value) === String(optValue) ? " selected" : "") + ">" + esc(optLabel) + "</option>");
        });
        html.push("</select>");
      } else if (field.type === "textarea") {
        html.push('<textarea class="input" id="' + id + '" name="' + esc(field.name) + '" rows="3" placeholder="' + esc(field.placeholder || "") + '"' + (field.required ? " required" : "") + ">" + esc(value) + "</textarea>");
      } else if (field.type === "checkbox") {
        html.push('<label class="check" style="margin:8px 0 0"><input type="checkbox" id="' + id + '" name="' + esc(field.name) + '"' + (value ? " checked" : "") + '><span>' + esc(field.hint || "Activer") + "</span></label>");
      } else {
        const inputType = field.type || "text";
        html.push('<input class="input" id="' + id + '" name="' + esc(field.name) + '" type="' + esc(inputType) + '"' +
          (field.step ? ' step="' + esc(field.step) + '"' : "") +
          (field.min !== undefined ? ' min="' + esc(field.min) + '"' : "") +
          ' value="' + esc(value) + '" placeholder="' + esc(field.placeholder || "") + '"' +
          (field.required ? " required" : "") + (field.readonly ? " readonly" : "") + ">");
      }
      if (field.hint && field.type !== "checkbox") html.push('<p class="hint">' + esc(field.hint) + "</p>");
      html.push('<p class="error-text" data-error="' + esc(field.name) + '" hidden></p>');
      html.push("</div>");
    });
    html.push("</div>");
    return html.join("");
  },

  read: function (container, fields) {
    const values = {};
    let firstInvalid = null;
    fields.forEach(function (field) {
      const input = container.querySelector('[name="' + field.name + '"]');
      if (!input) return;
      let value = field.type === "checkbox" ? input.checked : input.value;
      if (typeof value === "string") value = value.trim();
      const errorEl = container.querySelector('[data-error="' + field.name + '"]');
      const wrapper = input.closest(".field");
      let error = "";

      if (field.required && (value === "" || value === null || value === undefined)) {
        error = "Ce champ est obligatoire.";
      } else if (value !== "" && field.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
        error = "Adresse e-mail invalide.";
      } else if (value !== "" && (field.type === "number") && isNaN(Number(value))) {
        error = "Valeur numérique attendue.";
      } else if (value !== "" && field.validate) {
        error = field.validate(value) || "";
      }

      if (errorEl) {
        errorEl.textContent = error;
        errorEl.hidden = !error;
      }
      if (input.classList) input.classList.toggle("invalid", Boolean(error));
      if (wrapper) wrapper.classList.toggle("has-error", Boolean(error));
      if (error && !firstInvalid) firstInvalid = input;

      if (field.type === "number" && value !== "") value = Number(value);
      values[field.name] = value;
    });
    if (firstInvalid) firstInvalid.focus();
    return { valid: !firstInvalid, values: values };
  },

  /** Ouvre une modale de formulaire et renvoie une promesse des valeurs. */
  open: function (config) {
    const fields = config.fields;
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "9px";
    const cancel = document.createElement("button");
    cancel.className = "btn";
    cancel.textContent = "Annuler";
    const submit = document.createElement("button");
    submit.className = "btn btn-primary";
    submit.textContent = config.submitLabel || "Enregistrer";
    footer.appendChild(cancel);
    footer.appendChild(submit);

    const handle = Modal.open({
      title: config.title,
      wide: config.wide,
      body: '<form id="modal-form" novalidate>' + FormBuilder.render(fields, config.values) + "</form>",
      footer: footer
    });

    const form = handle.el.querySelector("#modal-form");
    const attempt = function () {
      const result = FormBuilder.read(form, fields);
      if (!result.valid) return;
      if (config.onSubmit) config.onSubmit(result.values, handle);
      else handle.close();
    };
    submit.addEventListener("click", attempt);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      attempt();
    });
    cancel.addEventListener("click", function () { handle.close(); });
    return handle;
  }
};

/* --------------------------------------------------------- table helpers */
function sortRows(rows, state, columns) {
  if (!state.sortKey) return rows;
  const column = columns.find(function (c) { return c.key === state.sortKey; });
  const direction = state.sortDir === "desc" ? -1 : 1;
  return rows.slice().sort(function (a, b) {
    const va = column && column.sortValue ? column.sortValue(a) : a[state.sortKey];
    const vb = column && column.sortValue ? column.sortValue(b) : b[state.sortKey];
    if (va === vb) return 0;
    if (va === null || va === undefined) return 1;
    if (vb === null || vb === undefined) return -1;
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * direction;
    return String(va).localeCompare(String(vb), "fr") * direction;
  });
}

function tableHTML(config) {
  const columns = config.columns;
  const rows = config.rows;
  const state = config.state || {};
  const responsive = config.responsive !== false;
  if (!rows.length) {
    return '<div class="empty"><strong>' + esc(config.emptyTitle || "Aucun résultat") + "</strong>" +
      esc(config.emptyText || "Modifiez la recherche ou les filtres, ou ajoutez un nouvel élément.") + "</div>";
  }
  const head = columns.map(function (column) {
    if (column.hidden) return "";
    const sorted = state.sortKey === column.key;
    const sortable = column.sortable !== false;
    return '<th class="' + (sortable ? "sortable " : "") + (sorted ? "sorted" : "") + '"' +
      (sortable ? ' data-sort="' + esc(column.key) + '" tabindex="0" role="button"' : "") +
      (column.align === "right" ? ' style="text-align:right"' : "") + ">" +
      esc(column.label) + (sortable ? '<span class="sort-arrow">' + (sorted ? (state.sortDir === "desc" ? "▼" : "▲") : "↕") + "</span>" : "") + "</th>";
  }).join("");

  const body = rows.map(function (row, index) {
    const cells = columns.map(function (column) {
      if (column.hidden) return "";
      const content = column.render ? column.render(row, index) : esc(row[column.key]);
      return '<td data-label="' + esc(column.label) + '"' + (column.align === "right" ? ' class="num"' : "") + ">" + content + "</td>";
    }).join("");
    const clickable = config.onRowClick ? ' class="clickable" data-row="' + esc(row.id) + '" tabindex="0"' : "";
    return "<tr" + clickable + ">" + cells + "</tr>";
  }).join("");

  return '<div class="table-wrap"><table class="table' + (responsive ? " responsive" : "") + '"><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table></div>";
}

function pagerHTML(state, total, pageSize) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(state.page || 1, pages);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return '<div class="pager"><span class="count">' + from + "–" + to + " sur " + total + " élément" + (total > 1 ? "s" : "") + "</span>" +
    '<div style="display:flex;gap:6px;align-items:center">' +
    '<button class="btn btn-sm" data-page="' + (page - 1) + '"' + (page <= 1 ? " disabled" : "") + ">Précédent</button>" +
    '<span class="count">Page ' + page + " / " + pages + "</span>" +
    '<button class="btn btn-sm" data-page="' + (page + 1) + '"' + (page >= pages ? " disabled" : "") + ">Suivant</button>" +
    "</div></div>";
}

function paginate(rows, state, pageSize) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (state.page > pages) state.page = pages;
  const start = (state.page - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

function matchQuery(row, keys, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  return keys.some(function (key) {
    const value = typeof key === "function" ? key(row) : row[key];
    return String(value === undefined || value === null ? "" : value).toLowerCase().indexOf(q) !== -1;
  });
}

/* ------------------------------------------------------------- graphiques */
function barsHTML(items, options) {
  const opts = options || {};
  const max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
  if (!items.length) return '<p class="muted small">Aucune donnée.</p>';
  return '<div class="bars">' + items.map(function (item) {
    const pct = Math.round((item.value / max) * 100);
    return '<div class="bar-row"><span class="bar-label" title="' + esc(item.label) + '">' + esc(item.label) + "</span>" +
      '<span class="bar-track"><span class="bar-fill" style="width:' + pct + '%"></span></span>' +
      '<span class="bar-value">' + (opts.format ? opts.format(item.value) : fmtNumber(item.value)) + "</span></div>";
  }).join("") + "</div>";
}

const CHART_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#64748b"];

function donutHTML(items, options) {
  const opts = options || {};
  const size = opts.size || 148;
  const stroke = opts.stroke || 22;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce(function (sum, item) { return sum + item.value; }, 0) || 1;
  let offset = 0;
  const segments = items.map(function (item, index) {
    const fraction = item.value / total;
    const dash = fraction * circumference;
    const segment = '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + radius + '" fill="none" stroke="' +
      CHART_COLORS[index % CHART_COLORS.length] + '" stroke-width="' + stroke + '" stroke-dasharray="' + dash + " " + (circumference - dash) +
      '" stroke-dashoffset="' + (-offset) + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/>';
    offset += dash;
    return segment;
  }).join("");

  const legend = items.map(function (item, index) {
    return '<div class="legend-row"><span class="swatch" style="background:' + CHART_COLORS[index % CHART_COLORS.length] + '"></span>' +
      "<span>" + esc(item.label) + '</span><span class="legend-value">' + (opts.format ? opts.format(item.value) : fmtNumber(item.value)) + "</span></div>";
  }).join("");

  return '<div class="donut-wrap"><svg class="donut" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Répartition">' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + radius + '" fill="none" stroke="#eef2f7" stroke-width="' + stroke + '"/>' +
    segments + "</svg>" + '<div class="donut-legend">' + legend + "</div></div>";
}

function sparkHTML(buckets) {
  const max = Math.max.apply(null, buckets.map(function (b) { return Math.max(b.in, b.out); }).concat([1]));
  return '<div class="spark">' + buckets.map(function (bucket) {
    return '<div class="spark-col" title="' + esc(bucket.label) + " : " + bucket.in + " entrées / " + bucket.out + " sorties" + '">' +
      '<div class="spark-bar in" style="height:' + Math.round((bucket.in / max) * 100) + '%"></div>' +
      '<div class="spark-bar out" style="height:' + Math.round((bucket.out / max) * 100) + '%"></div>' +
      "</div>";
  }).join("") + '</div><div class="spark-axis">' + buckets.map(function (b) { return "<span>" + esc(b.label) + "</span>"; }).join("") + "</div>";
}

/* ------------------------------------------------------------------- QR */
function qrCanvas(text, size) {
  const target = size || 132;
  const canvas = document.createElement("canvas");
  canvas.width = target;
  canvas.height = target;
  canvas.setAttribute("aria-label", "Code QR : " + text);
  if (typeof qrcode !== "function") {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, target, target);
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.fillText("QR indisponible", 8, target / 2);
    return canvas;
  }
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const cell = target / count;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, target, target);
  ctx.fillStyle = "#0f172a";
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) {
        ctx.fillRect(Math.floor(col * cell), Math.floor(row * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
  return canvas;
}

function qrBoxHTML(text, size) {
  return '<div class="qr-box" data-qr="' + esc(text) + '" data-qr-size="' + (size || 132) + '"></div>';
}

function hydrateQR(root) {
  (root || document).querySelectorAll("[data-qr]").forEach(function (box) {
    if (box.dataset.done === "1") return;
    box.appendChild(qrCanvas(box.dataset.qr, Number(box.dataset.qrSize) || 132));
    box.dataset.done = "1";
  });
}

function downloadQR(text, filename) {
  const canvas = qrCanvas(text, 480);
  const link = document.createElement("a");
  link.download = (filename || "code-qr") + ".png";
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/* --------------------------------------------------------------- helpers */
function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
}

function downloadCSV(filename, columns, rows) {
  const escapeCell = function (value) {
    const str = String(value === null || value === undefined ? "" : value).replace(/"/g, '""');
    return '"' + str + '"';
  };
  const lines = [columns.map(function (c) { return escapeCell(c.label); }).join(";")];
  rows.forEach(function (row) {
    lines.push(columns.map(function (c) {
      const value = c.value ? c.value(row) : row[c.key];
      return escapeCell(value);
    }).join(";"));
  });
  downloadFile(filename, "\ufeff" + lines.join("\r\n"), "text/csv;charset=utf-8");
}

function avatarHTML(first, last, seed, size) {
  return '<span class="avatar ' + (size ? size + " " : "") + avatarClass(seed) + '">' + esc(initials(first, last)) + "</span>";
}

function employeeCell(employee) {
  if (!employee) return '<span class="muted">—</span>';
  return '<div class="cell-main">' + avatarHTML(employee.firstName, employee.lastName, employee.id) +
    "<span><strong>" + esc(fullName(employee)) + "</strong><small>" + esc(employee.position) + "</small></span></div>";
}

/* --- libelles des cles internes : jamais de valeur technique a l ecran --- */
const KEY_LABELS = {
     contrat: "Contrat",
     stock: "Stock",
     conge: "Congé",
     demande: "Demande",
     facture: "Facture",
     document: "Document",
     inscrit: "Inscrit",
     termine: "Terminé",
     absent: "Absent"
};

function keyLabel(key, fallback) {
     return KEY_LABELS[key] || fallback || key;
}
