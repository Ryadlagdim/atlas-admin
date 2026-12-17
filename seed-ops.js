/* ==========================================================================
   Atlas Admin — données de démonstration (opérations)
   Complète seed.js : départements, pointage, paie, recrutement, formations,
   documents, demandes, achats, factures, parc matériel.
   Toutes les données sont fictives et générées localement.
   ========================================================================== */

window.SEED_MORE = (function () {
  const base = window.SEED;

  /* --------------------------------------------------------- générateur */
  let state = 20261217;
  function rnd() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  function pick(list) { return list[Math.floor(rnd() * list.length)]; }
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(date) { return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()); }
  function shift(days) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d; }
  function addMonths(date, months) { const d = new Date(date.getTime()); d.setMonth(d.getMonth() + months); return d; }

  /* ------------------------------------------------------- départements */
  const departments = [
    { id: "DEP-01", name: "Direction", code: "DIR", managerId: "EMP-01", budget: 480000, site: "Siège — Rabat", description: "Pilotage stratégique et représentation de l'entreprise." },
    { id: "DEP-02", name: "Ressources humaines", code: "RH", managerId: "EMP-02", budget: 260000, site: "Siège — Rabat", description: "Recrutement, administration du personnel, paie et formation." },
    { id: "DEP-03", name: "Finance & comptabilité", code: "FIN", managerId: "EMP-04", budget: 310000, site: "Siège — Rabat", description: "Comptabilité générale, contrôle de gestion, trésorerie." },
    { id: "DEP-04", name: "Informatique", code: "IT", managerId: "EMP-07", budget: 395000, site: "Siège — Rabat", description: "Systèmes, réseau, support utilisateurs et projets numériques." },
    { id: "DEP-05", name: "Logistique", code: "LOG", managerId: "EMP-10", budget: 520000, site: "Dépôt — Témara", description: "Réception, stockage, inventaire et distribution." },
    { id: "DEP-06", name: "Commercial", code: "COM", managerId: "EMP-14", budget: 285000, site: "Agence — Casablanca", description: "Ventes, relation client et développement." },
    { id: "DEP-07", name: "Maintenance", code: "MNT", managerId: "EMP-17", budget: 240000, site: "Dépôt — Témara", description: "Maintenance des installations, électricité et plomberie." },
    { id: "DEP-08", name: "Qualité & HSE", code: "QHSE", managerId: "EMP-20", budget: 180000, site: "Siège — Rabat", description: "Qualité, sécurité au travail et environnement." }
  ];

  /* ------------------------------------------------------------ pointage */
  const attendance = [];
  const active = base.employees.filter(function (e) { return e.status === "active" || e.status === "on_leave"; });
  const workDays = [];
  (function () {
    let cursor = shift(0);
    while (workDays.length < 12) {
      const day = cursor.getDay();
      if (day !== 0 && day !== 6) workDays.push(new Date(cursor.getTime()));
      cursor.setDate(cursor.getDate() - 1);
    }
    workDays.reverse();
  })();

  let attendanceSeq = 0;
  workDays.forEach(function (day) {
    active.forEach(function (employee) {
      const roll = rnd();
      let status = "present";
      if (employee.status === "on_leave") status = "conge";
      else if (roll > 0.955) status = "absent";
      else if (roll > 0.90) status = "retard";
      else if (roll > 0.885) status = "teletravail";

      let checkIn = null, checkOut = null;
      if (status === "present" || status === "teletravail") {
        checkIn = pad(8 + (rnd() > 0.7 ? 1 : 0)) + ":" + pad(Math.floor(rnd() * 25)) ;
        checkOut = "17:" + pad(Math.floor(rnd() * 55));
      } else if (status === "retard") {
        checkIn = "09:" + pad(20 + Math.floor(rnd() * 35));
        checkOut = "17:" + pad(Math.floor(rnd() * 55));
      }
      attendanceSeq++;
      attendance.push({
        id: "PTG-" + pad(attendanceSeq),
        employeeId: employee.id,
        date: iso(day),
        status: status,
        checkIn: checkIn,
        checkOut: checkOut,
        hours: status === "present" || status === "retard" || status === "teletravail" ? 8 - (status === "retard" ? 1 : 0) : 0,
        note: status === "absent" ? "Non justifié" : ""
      });
    });
  });

  /* ---------------------------------------------------------------- paie */
  const payslips = [];
  let payslipSeq = 0;
  const now = shift(0);
  for (let m = 2; m >= 0; m--) {
    const monthDate = addMonths(now, -m);
    const period = monthDate.getFullYear() + "-" + pad(monthDate.getMonth() + 1);
    active.forEach(function (employee) {
      const gross = Number(employee.salary || 0);
      const cnss = Math.round(gross * 0.0448);
      const amo = Math.round(gross * 0.0226);
      const taxable = gross - cnss - amo;
      const ir = Math.round(Math.max(0, taxable * 0.10 - 250));
      const bonus = employee.status === "active" && rnd() > 0.86 ? 500 + Math.round(rnd() * 8) * 100 : 0;
      const net = gross - cnss - amo - ir + bonus;
      payslipSeq++;
      payslips.push({
        id: "BUL-" + pad(payslipSeq),
        employeeId: employee.id,
        period: period,
        gross: gross,
        bonus: bonus,
        cnss: cnss,
        amo: amo,
        ir: ir,
        net: net,
        status: m === 0 ? "en_preparation" : "paye",
        paidOn: m === 0 ? null : iso(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0))
      });
    });
  }

  /* ---------------------------------------------------------- recrutement */
  const jobs = [
    { id: "OFF-01", title: "Développeur full-stack", department: "Informatique", contractType: "cdi", location: "Siège — Rabat", openings: 1, status: "ouvert", publishedAt: iso(shift(-24)), managerId: "EMP-07", description: "Applications internes (JavaScript, API REST), 2 ans d'expérience minimum." },
    { id: "OFF-02", title: "Magasinier", department: "Logistique", contractType: "cdd", location: "Dépôt — Témara", openings: 2, status: "ouvert", publishedAt: iso(shift(-11)), managerId: "EMP-10", description: "Réception, rangement, préparation de commandes." },
    { id: "OFF-03", title: "Chargé de clientèle", department: "Commercial", contractType: "cdi", location: "Agence — Casablanca", openings: 1, status: "ouvert", publishedAt: iso(shift(-5)), managerId: "EMP-14", description: "Suivi du portefeuille clients et relances." },
    { id: "OFF-04", title: "Assistant comptable", department: "Finance & comptabilité", contractType: "cdd", location: "Siège — Rabat", openings: 1, status: "pourvu", publishedAt: iso(shift(-58)), managerId: "EMP-04", description: "Saisie, rapprochements bancaires, déclarations." },
    { id: "OFF-05", title: "Technicien HSE", department: "Qualité & HSE", contractType: "cdi", location: "Siège — Rabat", openings: 1, status: "cloture", publishedAt: iso(shift(-90)), managerId: "EMP-20", description: "Animation sécurité, audits et indicateurs HSE." }
  ];

  const candidates = [
    { id: "CAN-01", jobId: "OFF-01", name: "Yassir El Hachimi", email: "y.elhachimi@mail-demo.ma", phone: "+212 611 22 34 56", stage: "entretien", appliedAt: iso(shift(-18)), source: "LinkedIn", score: 82, note: "Bon niveau JavaScript, à revoir sur SQL." },
    { id: "CAN-02", jobId: "OFF-01", name: "Loubna Ait Ali", email: "l.aitail@mail-demo.ma", phone: "+212 612 45 78 90", stage: "offre", appliedAt: iso(shift(-21)), source: "Site carrière", score: 91, note: "Offre envoyée, réponse attendue cette semaine." },
    { id: "CAN-03", jobId: "OFF-01", name: "Othmane Bahri", email: "o.bahri@mail-demo.ma", phone: "+212 613 33 21 11", stage: "preselection", appliedAt: iso(shift(-6)), source: "Cooptation", score: 74, note: "" },
    { id: "CAN-04", jobId: "OFF-02", name: "Mohamed Ait Lahcen", email: "m.aitlahcen@mail-demo.ma", phone: "+212 614 77 88 99", stage: "entretien", appliedAt: iso(shift(-9)), source: "Marocannonces", score: 68, note: "Disponible immédiatement." },
    { id: "CAN-05", jobId: "OFF-02", name: "Said Benjelloun", email: "s.benjelloun@mail-demo.ma", phone: "+212 615 12 34 00", stage: "recrute", appliedAt: iso(shift(-14)), source: "Site carrière", score: 79, note: "Démarre le mois prochain." },
    { id: "CAN-06", jobId: "OFF-02", name: "Nabil Kherraz", email: "n.kherraz@mail-demo.ma", phone: "+212 616 98 76 54", stage: "refuse", appliedAt: iso(shift(-15)), source: "Marocannonces", score: 41, note: "Pas de permis cariste." },
    { id: "CAN-07", jobId: "OFF-03", name: "Hanane Bensaid", email: "h.bensaid@mail-demo.ma", phone: "+212 617 55 44 33", stage: "preselection", appliedAt: iso(shift(-4)), source: "LinkedIn", score: 76, note: "" },
    { id: "CAN-08", jobId: "OFF-03", name: "Ilias Moutawakil", email: "i.moutawakil@mail-demo.ma", phone: "+212 618 22 11 00", stage: "nouveau", appliedAt: iso(shift(-2)), source: "Site carrière", score: 0, note: "CV à analyser." },
    { id: "CAN-09", jobId: "OFF-03", name: "Sanae Rifai", email: "s.rifai@mail-demo.ma", phone: "+212 619 43 21 09", stage: "entretien", appliedAt: iso(shift(-7)), source: "Cooptation", score: 85, note: "Très bon relationnel." },
    { id: "CAN-10", jobId: "OFF-04", name: "Ahmed Chafik", email: "a.chafik@mail-demo.ma", phone: "+212 620 11 22 33", stage: "recrute", appliedAt: iso(shift(-55)), source: "Site carrière", score: 88, note: "Recruté, contrat signé." },
    { id: "CAN-11", jobId: "OFF-05", name: "Khadija Naciri", email: "k.naciri@mail-demo.ma", phone: "+212 621 66 77 88", stage: "refuse", appliedAt: iso(shift(-70)), source: "LinkedIn", score: 52, note: "Poste finalement gelé." },
    { id: "CAN-12", jobId: "OFF-01", name: "Reda Fassi", email: "r.fassi@mail-demo.ma", phone: "+212 622 88 99 11", stage: "nouveau", appliedAt: iso(shift(-1)), source: "LinkedIn", score: 0, note: "" }
  ];

  /* ---------------------------------------------------------- formations */
  const trainings = [
    { id: "FOR-01", title: "Sécurité au poste de travail", category: "HSE", trainer: "Ayoub Naciri", startDate: iso(shift(-30)), endDate: iso(shift(-29)), location: "Salle de formation — Siège", seats: 15, status: "terminee", cost: 12000 },
    { id: "FOR-02", title: "Excel avancé — tableaux de bord", category: "Bureautique", trainer: "Karim Ouazzani", startDate: iso(shift(9)), endDate: iso(shift(10)), location: "Salle de formation — Siège", seats: 12, status: "planifiee", cost: 18000 },
    { id: "FOR-03", title: "Gestes et postures — manutention", category: "HSE", trainer: "Meriem Skalli", startDate: iso(shift(3)), endDate: iso(shift(3)), location: "Dépôt — Témara", seats: 20, status: "planifiee", cost: 9000 },
    { id: "FOR-04", title: "Cybersécurité et mots de passe", category: "Informatique", trainer: "Mehdi Alami", startDate: iso(shift(-14)), endDate: iso(shift(-14)), location: "Visioconférence", seats: 30, status: "terminee", cost: 0 },
    { id: "FOR-05", title: "Accueil client et gestion des réclamations", category: "Commercial", trainer: "Khadija Sabri", startDate: iso(shift(21)), endDate: iso(shift(22)), location: "Agence — Casablanca", seats: 10, status: "planifiee", cost: 15000 },
    { id: "FOR-06", title: "Premiers secours au travail", category: "HSE", trainer: "Croissant-Rouge (prestataire)", startDate: iso(shift(35)), endDate: iso(shift(36)), location: "Dépôt — Témara", seats: 12, status: "planifiee", cost: 22000 }
  ];

  const enrollments = [];
  let enrollmentSeq = 0;
  const byDepartment = {};
  base.employees.forEach(function (e) { (byDepartment[e.department] = byDepartment[e.department] || []).push(e); });
  trainings.forEach(function (training) {
    const pool = training.category === "HSE" ? (byDepartment["Maintenance"] || []).concat(byDepartment["Logistique"] || [])
      : training.category === "Commercial" ? (byDepartment["Commercial"] || [])
      : training.category === "Informatique" ? (byDepartment["Informatique"] || [])
      : training.category === "Bureautique" ? (byDepartment["Finance & comptabilité"] || []).concat(byDepartment["Ressources humaines"] || [])
      : active;
    const count = Math.min(training.seats, 4 + Math.floor(rnd() * 4));
    const chosen = pool.slice(0, count);
    chosen.forEach(function (employee) {
      enrollmentSeq++;
      const done = training.status === "terminee";
      enrollments.push({
        id: "INS-" + pad(enrollmentSeq),
        trainingId: training.id,
        employeeId: employee.id,
        status: done ? (rnd() > 0.12 ? "termine" : "absent") : "inscrit",
        result: done && rnd() > 0.12 ? 70 + Math.floor(rnd() * 30) : null
      });
    });
  });

  /* ---------------------------------------------------------- documents */
  const documents = [
    { id: "DOC-01", name: "Règlement intérieur 2026", type: "Politique interne", owner: "org", category: "RH", date: "2026-01-05", expiry: "2027-01-05", ref: "POL-RI-2026", status: "valide", description: "Version signée par la direction, applicable à tout le personnel." },
    { id: "DOC-02", name: "Charte informatique", type: "Politique interne", owner: "org", category: "Informatique", date: "2026-02-12", expiry: "2028-02-12", ref: "POL-IT-2026", status: "valide", description: "Usage des ressources informatiques et des mots de passe." },
    { id: "DOC-03", name: "Contrat de travail — Amina Tazi", type: "Contrat", owner: "EMP-01", category: "RH", date: "2015-03-02", expiry: null, ref: "CT-01", status: "valide", description: "" },
    { id: "DOC-04", name: "Contrat de travail — Hicham Bennis", type: "Contrat", owner: "EMP-02", category: "RH", date: "2016-09-12", expiry: null, ref: "CT-02", status: "valide", description: "" },
    { id: "DOC-05", name: "Contrat CDD — Anas Bouhaddou", type: "Contrat", owner: "EMP-09", category: "RH", date: "2024-01-08", expiry: "2027-01-07", ref: "CT-09", status: "a_renouveler", description: "Échéance à anticiper avec le responsable informatique." },
    { id: "DOC-06", name: "Attestation CNSS — Salma Benali", type: "Attestation", owner: "EMP-03", category: "RH", date: "2026-11-20", expiry: null, ref: "ATT-2026-114", status: "valide", description: "Demandée pour dossier de crédit." },
    { id: "DOC-07", name: "Certificat de formation sécurité — Hamza Errahmani", type: "Certificat", owner: "EMP-18", category: "HSE", date: "2026-11-18", expiry: "2028-11-18", ref: "CERT-HSE-332", status: "valide", description: "" },
    { id: "DOC-08", name: "Certificat d'aptitude électrique — Tarik Belkacem", type: "Certificat", owner: "EMP-17", category: "HSE", date: "2024-06-10", expiry: "2027-01-15", ref: "CERT-ELEC-077", status: "a_renouveler", description: "Recyclage à planifier avant l'échéance." },
    { id: "DOC-09", name: "Contrat de prestation — NetPro Entretien", type: "Contrat fournisseur", owner: "FRN-08", category: "Achats", date: "2026-03-01", expiry: "2027-02-28", ref: "CT-FRN-2026-08", status: "valide", description: "Nettoyage des locaux, 3 passages par semaine." },
    { id: "DOC-10", name: "Contrat de maintenance — Sécurité Plus", type: "Contrat fournisseur", owner: "FRN-06", category: "Achats", date: "2025-09-15", expiry: "2026-12-31", ref: "CT-FRN-2025-06", status: "expire_bientot", description: "Vérification annuelle des extincteurs et badges." },
    { id: "DOC-11", name: "Procédure d'inventaire annuel", type: "Procédure", owner: "org", category: "Logistique", date: "2026-10-01", expiry: null, ref: "PRO-LOG-012", status: "valide", description: "Déroulé du comptage physique et rapprochement des écarts." },
    { id: "DOC-12", name: "Politique de congés et absences", type: "Politique interne", owner: "org", category: "RH", date: "2026-01-15", expiry: null, ref: "POL-RH-2026-02", status: "valide", description: "Droits annuels, report, absences exceptionnelles." },
    { id: "DOC-13", name: "Fiche de poste — Gestionnaire de stock", type: "Fiche de poste", owner: "EMP-11", category: "RH", date: "2025-10-12", expiry: null, ref: "FP-LOG-003", status: "valide", description: "" },
    { id: "DOC-14", name: "Rapport d'audit HSE 2026", type: "Rapport", owner: "org", category: "HSE", date: "2026-09-30", expiry: null, ref: "RAP-HSE-2026", status: "valide", description: "12 actions correctives, 9 clôturées." },
    { id: "DOC-15", name: "Attestation d'assurance flotte", type: "Assurance", owner: "org", category: "Logistique", date: "2026-01-01", expiry: "2027-01-01", ref: "ASS-FLOTTE-26", status: "expire_bientot", description: "Véhicules utilitaires du dépôt." },
    { id: "DOC-16", name: "Convention de stage — Fatima Zahra Idrissi", type: "Convention", owner: "EMP-23", category: "RH", date: "2026-09-01", expiry: "2027-02-28", ref: "CONV-2026-23", status: "valide", description: "Stage de fin d'études, 6 mois." },
    { id: "DOC-17", name: "Certificat de conformité électrique — Dépôt B", type: "Certificat", owner: "org", category: "Maintenance", date: "2025-05-20", expiry: "2026-12-20", ref: "CERT-CONS-451", status: "expire_bientot", description: "Contrôle réglementaire à renouveler." },
    { id: "DOC-18", name: "Grille salariale 2026", type: "Référentiel", owner: "org", category: "RH", date: "2026-01-01", expiry: "2026-12-31", ref: "REF-RH-2026", status: "valide", description: "Document interne, diffusion restreinte direction et RH." }
  ];

  /* ----------------------------------------------------------- demandes */
  const requests = [
    { id: "DEM-01", type: "materiel", subject: "Écran supplémentaire pour poste comptable", employeeId: "EMP-05", createdAt: iso(shift(-2)), status: "en_attente", priority: "normale", detail: "Double écran pour la saisie des états financiers.", decidedBy: null },
    { id: "DEM-02", type: "teletravail", subject: "Télétravail 2 jours par semaine", employeeId: "EMP-08", createdAt: iso(shift(-4)), status: "approuvee", priority: "normale", detail: "Mardi et jeudi, en accord avec le responsable informatique.", decidedBy: "Hicham Bennis" },
    { id: "DEM-03", type: "avance", subject: "Avance sur salaire — 3 000 MAD", employeeId: "EMP-12", createdAt: iso(shift(-1)), status: "en_attente", priority: "haute", detail: "Frais médicaux imprévus, remboursement sur 2 mois.", decidedBy: null },
    { id: "DEM-04", type: "formation", subject: "Inscription formation Excel avancé", employeeId: "EMP-05", createdAt: iso(shift(-6)), status: "approuvee", priority: "normale", detail: "Formation FOR-02.", decidedBy: "Amina Tazi" },
    { id: "DEM-05", type: "materiel", subject: "Téléphone professionnel", employeeId: "EMP-15", createdAt: iso(shift(-9)), status: "refusee", priority: "basse", detail: "Ligne supplémentaire pour les clients de l'agence.", decidedBy: "Khadija Sabri" },
    { id: "DEM-06", type: "deplacement", subject: "Déplacement Kénitra — audit fournisseur", employeeId: "EMP-20", createdAt: iso(shift(-3)), status: "en_attente", priority: "normale", detail: "Deux jours, véhicule de service demandé.", decidedBy: null },
    { id: "DEM-07", type: "conge_exceptionnel", subject: "Congé exceptionnel — mariage", employeeId: "EMP-16", createdAt: iso(shift(-12)), status: "approuvee", priority: "normale", detail: "3 jours, justificatif fourni.", decidedBy: "Hicham Bennis" },
    { id: "DEM-08", type: "materiel", subject: "Casque audio pour open space", employeeId: "EMP-09", createdAt: iso(shift(-5)), status: "en_attente", priority: "basse", detail: "Réduction du bruit, support téléphonique.", decidedBy: null },
    { id: "DEM-09", type: "achat", subject: "Achat de 4 extincteurs 6 kg", employeeId: "EMP-17", createdAt: iso(shift(-7)), status: "approuvee", priority: "haute", detail: "Stock sous le seuil, mise en conformité dépôt B.", decidedBy: "Amina Tazi" },
    { id: "DEM-10", type: "formation", subject: "Recyclage habilitation électrique", employeeId: "EMP-18", createdAt: iso(shift(-8)), status: "en_attente", priority: "haute", detail: "Certificat arrivant à échéance en janvier.", decidedBy: null },
    { id: "DEM-11", type: "deplacement", subject: "Salon professionnel Casablanca", employeeId: "EMP-14", createdAt: iso(shift(-15)), status: "approuvee", priority: "normale", detail: "Deux jours, badge exposant.", decidedBy: "Amina Tazi" },
    { id: "DEM-12", type: "teletravail", subject: "Télétravail exceptionnel — 3 jours", employeeId: "EMP-21", createdAt: iso(shift(-11)), status: "refusee", priority: "basse", detail: "Animations HSE sur site cette semaine.", decidedBy: "Ayoub Naciri" }
  ];

  /* --------------------------------------------------------- commandes */
  const purchaseOrders = [
    { id: "CMD-01", reference: "BC-2026-0141", supplierId: "FRN-01", createdAt: iso(shift(-8)), expectedAt: iso(shift(4)), status: "envoyee", requestedBy: "Mehdi Alami", lines: [ { itemId: "ART-04", quantity: 20, unitPrice: 60 }, { itemId: "ART-28", quantity: 6, unitPrice: 1100 } ], note: "Réassort câbles et toners couleur." },
    { id: "CMD-02", reference: "BC-2026-0142", supplierId: "FRN-06", createdAt: iso(shift(-6)), expectedAt: iso(shift(2)), status: "partielle", requestedBy: "Tarik Belkacem", lines: [ { itemId: "ART-24", quantity: 6, unitPrice: 410 } ], note: "Mise en conformité dépôt B, livraison partielle reçue." },
    { id: "CMD-03", reference: "BC-2026-0143", supplierId: "FRN-07", createdAt: iso(shift(-3)), expectedAt: iso(shift(6)), status: "envoyee", requestedBy: "Souad Amrani", lines: [ { itemId: "ART-06", quantity: 40, unitPrice: 50 }, { itemId: "ART-07", quantity: 100, unitPrice: 3.2 } ], note: "" },
    { id: "CMD-04", reference: "BC-2026-0144", supplierId: "FRN-03", createdAt: iso(shift(-2)), expectedAt: iso(shift(9)), status: "brouillon", requestedBy: "Hamza Errahmani", lines: [ { itemId: "ART-17", quantity: 5, unitPrice: 505 }, { itemId: "ART-14", quantity: 10, unitPrice: 140 } ], note: "En attente de validation budgétaire." },
    { id: "CMD-05", reference: "BC-2026-0138", supplierId: "FRN-05", createdAt: iso(shift(-24)), expectedAt: iso(shift(-12)), status: "recue", requestedBy: "Hicham Bennis", lines: [ { itemId: "ART-11", quantity: 6, unitPrice: 1700 } ], note: "Chaises reçues et réparties." },
    { id: "CMD-06", reference: "BC-2026-0139", supplierId: "FRN-04", createdAt: iso(shift(-19)), expectedAt: iso(shift(-9)), status: "recue", requestedBy: "Hamza Errahmani", lines: [ { itemId: "ART-18", quantity: 6, unitPrice: 300 }, { itemId: "ART-19", quantity: 8, unitPrice: 42 } ], note: "" },
    { id: "CMD-07", reference: "BC-2026-0140", supplierId: "FRN-08", createdAt: iso(shift(-14)), expectedAt: iso(shift(-7)), status: "recue", requestedBy: "Souad Amrani", lines: [ { itemId: "ART-21", quantity: 15, unitPrice: 92 } ], note: "Livré au local entretien." },
    { id: "CMD-08", reference: "BC-2026-0145", supplierId: "FRN-01", createdAt: iso(shift(-1)), expectedAt: iso(shift(12)), status: "envoyee", requestedBy: "Mehdi Alami", lines: [ { itemId: "ART-32", quantity: 2, unitPrice: 4100 }, { itemId: "ART-02", quantity: 4, unitPrice: 1420 } ], note: "Équipement salle de réunion." },
    { id: "CMD-09", reference: "BC-2026-0136", supplierId: "FRN-02", createdAt: iso(shift(-32)), expectedAt: iso(shift(-20)), status: "annulee", requestedBy: "Souad Amrani", lines: [ { itemId: "ART-08", quantity: 60, unitPrice: 6.8 } ], note: "Annulée, meilleur prix obtenu chez Papeterie du Centre." },
    { id: "CMD-10", reference: "BC-2026-0137", supplierId: "FRN-06", createdAt: iso(shift(-28)), expectedAt: iso(shift(-18)), status: "recue", requestedBy: "Meriem Skalli", lines: [ { itemId: "ART-22", quantity: 10, unitPrice: 75 }, { itemId: "ART-25", quantity: 4, unitPrice: 180 } ], note: "" }
  ];

  const invoices = [
    { id: "FAC-01", number: "F-2026-0881", supplierId: "FRN-01", orderId: "CMD-01", issueDate: iso(shift(-7)), dueDate: iso(shift(23)), amount: 7800, status: "a_payer", category: "Informatique" },
    { id: "FAC-02", number: "F-2026-0879", supplierId: "FRN-06", orderId: "CMD-02", issueDate: iso(shift(-5)), dueDate: iso(shift(25)), amount: 2460, status: "a_payer", category: "Sécurité" },
    { id: "FAC-03", number: "F-2026-0876", supplierId: "FRN-07", orderId: "CMD-03", issueDate: iso(shift(-2)), dueDate: iso(shift(28)), amount: 2320, status: "a_payer", category: "Fournitures de bureau" },
    { id: "FAC-04", number: "F-2026-0861", supplierId: "FRN-05", orderId: "CMD-05", issueDate: iso(shift(-22)), dueDate: iso(shift(-2)), amount: 10200, status: "en_retard", category: "Mobilier" },
    { id: "FAC-05", number: "F-2026-0858", supplierId: "FRN-04", orderId: "CMD-06", issueDate: iso(shift(-18)), dueDate: iso(shift(2)), amount: 2136, status: "a_payer", category: "Plomberie / Eau" },
    { id: "FAC-06", number: "F-2026-0855", supplierId: "FRN-08", orderId: "CMD-07", issueDate: iso(shift(-13)), dueDate: iso(shift(7)), amount: 1380, status: "payee", category: "Entretien" },
    { id: "FAC-07", number: "F-2026-0849", supplierId: "FRN-03", orderId: null, issueDate: iso(shift(-30)), dueDate: iso(shift(-10)), amount: 4210, status: "payee", category: "Électricité" },
    { id: "FAC-08", number: "F-2026-0842", supplierId: "FRN-01", orderId: null, issueDate: iso(shift(-45)), dueDate: iso(shift(-25)), amount: 5640, status: "en_retard", category: "Informatique" },
    { id: "FAC-09", number: "F-2026-0838", supplierId: "FRN-02", orderId: null, issueDate: iso(shift(-52)), dueDate: iso(shift(-32)), amount: 1875, status: "payee", category: "Fournitures de bureau" },
    { id: "FAC-10", number: "F-2026-0883", supplierId: "FRN-01", orderId: "CMD-08", issueDate: iso(shift(-1)), dueDate: iso(shift(29)), amount: 13900, status: "a_payer", category: "Informatique" },
    { id: "FAC-11", number: "F-2026-0867", supplierId: "FRN-06", orderId: "CMD-10", issueDate: iso(shift(-16)), dueDate: iso(shift(4)), amount: 1470, status: "a_payer", category: "Sécurité" },
    { id: "FAC-12", number: "F-2026-0831", supplierId: "FRN-05", orderId: null, issueDate: iso(shift(-61)), dueDate: iso(shift(-41)), amount: 3450, status: "payee", category: "Mobilier" }
  ];

  /* ------------------------------------------------------- parc matériel */
  const assets = [
    { id: "ACT-01", label: "Dell Latitude 5540", type: "ordinateur", serial: "DL-5540-8821", employeeId: "EMP-01", purchaseDate: "2024-03-11", warrantyEnd: "2027-03-11", value: 9800, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-02", label: "Dell Latitude 5540", type: "ordinateur", serial: "DL-5540-8834", employeeId: "EMP-07", purchaseDate: "2024-03-11", warrantyEnd: "2027-03-11", value: 9800, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-03", label: "MacBook Air M2", type: "ordinateur", serial: "MB-AIR-4471", employeeId: "EMP-08", purchaseDate: "2025-01-20", warrantyEnd: "2027-01-20", value: 14500, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-04", label: "Dell Latitude 5440", type: "ordinateur", serial: "DL-5440-1102", employeeId: "EMP-03", purchaseDate: "2025-06-02", warrantyEnd: "2028-06-02", value: 8900, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-05", label: "Dell Latitude 5440", type: "ordinateur", serial: "DL-5440-1118", employeeId: "EMP-09", purchaseDate: "2025-06-02", warrantyEnd: "2028-06-02", value: 8900, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-06", label: "Dell Latitude 5540", type: "ordinateur", serial: "DL-5540-9902", employeeId: null, purchaseDate: "2024-03-11", warrantyEnd: "2027-03-11", value: 9800, status: "en_stock", site: "Magasin central" },
    { id: "ACT-07", label: "iPhone 13", type: "telephone", serial: "IP13-7721", employeeId: "EMP-14", purchaseDate: "2023-09-18", warrantyEnd: "2025-09-18", value: 8400, status: "en_service", site: "Agence — Casablanca" },
    { id: "ACT-08", label: "Samsung Galaxy A54", type: "telephone", serial: "SG-A54-3390", employeeId: "EMP-15", purchaseDate: "2025-02-14", warrantyEnd: "2027-02-14", value: 3200, status: "en_service", site: "Agence — Casablanca" },
    { id: "ACT-09", label: "Samsung Galaxy A54", type: "telephone", serial: "SG-A54-3402", employeeId: "EMP-16", purchaseDate: "2025-02-14", warrantyEnd: "2027-02-14", value: 3200, status: "en_service", site: "Antenne — Kénitra" },
    { id: "ACT-10", label: "Renault Kangoo — 12345-A-6", type: "vehicule", serial: "VF1-KNG-2021", employeeId: "EMP-13", purchaseDate: "2021-05-06", warrantyEnd: "2026-05-06", value: 148000, status: "en_service", site: "Dépôt — Témara" },
    { id: "ACT-11", label: "Renault Master — 67890-B-6", type: "vehicule", serial: "VF1-MST-2019", employeeId: "EMP-10", purchaseDate: "2019-11-12", warrantyEnd: "2024-11-12", value: 232000, status: "en_service", site: "Dépôt — Témara" },
    { id: "ACT-12", label: "Imprimante HP LaserJet M404", type: "peripherique", serial: "HP-M404-5521", employeeId: null, purchaseDate: "2023-04-03", warrantyEnd: "2026-04-03", value: 2350, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-13", label: "Vidéoprojecteur Epson EB-FH52", type: "peripherique", serial: "EP-FH52-118", employeeId: null, purchaseDate: "2024-07-15", warrantyEnd: "2027-07-15", value: 4200, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-14", label: "Badge d'accès — direction", type: "badge", serial: "BDG-0001", employeeId: "EMP-01", purchaseDate: "2025-01-05", warrantyEnd: null, value: 40, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-15", label: "Badge d'accès — logistique", type: "badge", serial: "BDG-0042", employeeId: "EMP-10", purchaseDate: "2025-01-05", warrantyEnd: null, value: 40, status: "en_service", site: "Dépôt — Témara" },
    { id: "ACT-16", label: "Dell Latitude 5440", type: "ordinateur", serial: "DL-5440-1130", employeeId: "EMP-22", purchaseDate: "2025-09-15", warrantyEnd: "2028-09-15", value: 8900, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-17", label: "Dell Latitude 5440", type: "ordinateur", serial: "DL-5440-1125", employeeId: "EMP-24", purchaseDate: "2025-06-02", warrantyEnd: "2028-06-02", value: 8900, status: "en_reparation", site: "Magasin central" },
    { id: "ACT-18", label: "Écran Dell 24\"", type: "peripherique", serial: "DL-E24-7781", employeeId: "EMP-05", purchaseDate: "2024-09-09", warrantyEnd: "2027-09-09", value: 1450, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-19", label: "Écran Dell 24\"", type: "peripherique", serial: "DL-E24-7794", employeeId: "EMP-04", purchaseDate: "2024-09-09", warrantyEnd: "2027-09-09", value: 1450, status: "en_service", site: "Siège — Rabat" },
    { id: "ACT-20", label: "Toyota Hilux — 24680-C-6", type: "vehicule", serial: "TY-HLX-2022", employeeId: null, purchaseDate: "2022-02-28", warrantyEnd: "2027-02-28", value: 289000, status: "en_stock", site: "Dépôt — Témara" }
  ];

  return {
    DEPARTMENTS_EXTRA: departments,
    departments: departments,
    attendance: attendance,
    payslips: payslips,
    jobs: jobs,
    candidates: candidates,
    trainings: trainings,
    enrollments: enrollments,
    documents: documents,
    requests: requests,
    purchaseOrders: purchaseOrders,
    invoices: invoices,
    assets: assets
  };
})();
