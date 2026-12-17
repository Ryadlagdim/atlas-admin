/* ==========================================================================
   Atlas Admin — jeu de données de démonstration
   Toutes les personnes, sociétés et coordonnées sont fictives.
   ========================================================================== */

window.SEED = (function () {
  const DEPARTMENTS = [
    "Direction",
    "Ressources humaines",
    "Finance & comptabilité",
    "Informatique",
    "Logistique",
    "Commercial",
    "Maintenance",
    "Qualité & HSE"
  ];

  const SITES = ["Siège — Rabat", "Dépôt — Témara", "Agence — Casablanca", "Antenne — Kénitra"];

  const users = [
    { id: "USR-01", name: "Amina Tazi", email: "admin@atlasdemo.ma", password: "Admin@2026", role: "admin", department: "Direction", active: true },
    { id: "USR-02", name: "Hicham Bennis", email: "rh@atlasdemo.ma", password: "Rh@2026", role: "rh", department: "Ressources humaines", active: true },
    { id: "USR-03", name: "Souad Amrani", email: "stock@atlasdemo.ma", password: "Stock@2026", role: "magasinier", department: "Logistique", active: true },
    { id: "USR-04", name: "Younes Kabbaj", email: "lecteur@atlasdemo.ma", password: "Lecteur@2026", role: "lecteur", department: "Finance & comptabilité", active: true }
  ];

  const employees = [
    { id: "EMP-01", firstName: "Amina", lastName: "Tazi", position: "Directrice générale", department: "Direction", site: "Siège — Rabat", email: "amina.tazi@atlasdemo.ma", phone: "+212 661 20 41 07", hireDate: "2015-03-02", salary: 32000, status: "active", managerId: null },
    { id: "EMP-02", firstName: "Hicham", lastName: "Bennis", position: "Responsable RH", department: "Ressources humaines", site: "Siège — Rabat", email: "hicham.bennis@atlasdemo.ma", phone: "+212 662 18 33 90", hireDate: "2016-09-12", salary: 19500, status: "active", managerId: "EMP-01" },
    { id: "EMP-03", firstName: "Salma", lastName: "Benali", position: "Chargée de recrutement", department: "Ressources humaines", site: "Siège — Rabat", email: "salma.benali@atlasdemo.ma", phone: "+212 663 45 12 88", hireDate: "2021-01-18", salary: 11800, status: "active", managerId: "EMP-02" },
    { id: "EMP-04", firstName: "Karim", lastName: "Ouazzani", position: "Contrôleur de gestion", department: "Finance & comptabilité", site: "Siège — Rabat", email: "karim.ouazzani@atlasdemo.ma", phone: "+212 664 77 05 31", hireDate: "2018-06-04", salary: 17400, status: "active", managerId: "EMP-01" },
    { id: "EMP-05", firstName: "Nadia", lastName: "Cherkaoui", position: "Comptable principale", department: "Finance & comptabilité", site: "Siège — Rabat", email: "nadia.cherkaoui@atlasdemo.ma", phone: "+212 665 90 74 26", hireDate: "2017-11-20", salary: 14200, status: "active", managerId: "EMP-04" },
    { id: "EMP-06", firstName: "Younes", lastName: "Kabbaj", position: "Assistant comptable", department: "Finance & comptabilité", site: "Siège — Rabat", email: "younes.kabbaj@atlasdemo.ma", phone: "+212 666 31 58 12", hireDate: "2023-02-06", salary: 8200, status: "on_leave", managerId: "EMP-04" },
    { id: "EMP-07", firstName: "Mehdi", lastName: "Alami", position: "Responsable informatique", department: "Informatique", site: "Siège — Rabat", email: "mehdi.alami@atlasdemo.ma", phone: "+212 667 12 66 45", hireDate: "2019-04-15", salary: 18600, status: "active", managerId: "EMP-01" },
    { id: "EMP-08", firstName: "Imane", lastName: "Berrada", position: "Développeuse full-stack", department: "Informatique", site: "Siège — Rabat", email: "imane.berrada@atlasdemo.ma", phone: "+212 668 40 22 73", hireDate: "2022-08-22", salary: 13500, status: "active", managerId: "EMP-07" },
    { id: "EMP-09", firstName: "Anas", lastName: "Bouhaddou", position: "Technicien support", department: "Informatique", site: "Siège — Rabat", email: "anas.bouhaddou@atlasdemo.ma", phone: "+212 669 55 19 60", hireDate: "2024-01-08", salary: 7800, status: "active", managerId: "EMP-07" },
    { id: "EMP-10", firstName: "Rachid", lastName: "Tazi", position: "Responsable logistique", department: "Logistique", site: "Dépôt — Témara", email: "rachid.tazi@atlasdemo.ma", phone: "+212 670 11 84 39", hireDate: "2016-05-30", salary: 16800, status: "active", managerId: "EMP-01" },
    { id: "EMP-11", firstName: "Souad", lastName: "Amrani", position: "Gestionnaire de stock", department: "Logistique", site: "Dépôt — Témara", email: "souad.amrani@atlasdemo.ma", phone: "+212 671 27 40 05", hireDate: "2020-10-12", salary: 9600, status: "active", managerId: "EMP-10" },
    { id: "EMP-12", firstName: "Omar", lastName: "Benjelloun", position: "Magasinier", department: "Logistique", site: "Dépôt — Témara", email: "omar.benjelloun@atlasdemo.ma", phone: "+212 672 63 92 14", hireDate: "2022-03-14", salary: 6100, status: "active", managerId: "EMP-10" },
    { id: "EMP-13", firstName: "Hajar", lastName: "El Fassi", position: "Chauffeur-livreur", department: "Logistique", site: "Dépôt — Témara", email: "hajar.elfassi@atlasdemo.ma", phone: "+212 673 08 47 51", hireDate: "2021-07-05", salary: 5800, status: "active", managerId: "EMP-10" },
    { id: "EMP-14", firstName: "Khadija", lastName: "Sabri", position: "Responsable commerciale", department: "Commercial", site: "Agence — Casablanca", email: "khadija.sabri@atlasdemo.ma", phone: "+212 674 39 60 28", hireDate: "2017-02-13", salary: 17800, status: "active", managerId: "EMP-01" },
    { id: "EMP-15", firstName: "Yassine", lastName: "Chraibi", position: "Chargé de clientèle", department: "Commercial", site: "Agence — Casablanca", email: "yassine.chraibi@atlasdemo.ma", phone: "+212 675 71 05 63", hireDate: "2022-11-07", salary: 10400, status: "active", managerId: "EMP-14" },
    { id: "EMP-16", firstName: "Sofia", lastName: "Lahlou", position: "Chargée de clientèle", department: "Commercial", site: "Antenne — Kénitra", email: "sofia.lahlou@atlasdemo.ma", phone: "+212 676 24 88 07", hireDate: "2023-06-19", salary: 9900, status: "active", managerId: "EMP-14" },
    { id: "EMP-17", firstName: "Tarik", lastName: "Belkacem", position: "Responsable maintenance", department: "Maintenance", site: "Dépôt — Témara", email: "tarik.belkacem@atlasdemo.ma", phone: "+212 677 50 36 92", hireDate: "2015-10-01", salary: 15900, status: "active", managerId: "EMP-01" },
    { id: "EMP-18", firstName: "Hamza", lastName: "Errahmani", position: "Électricien", department: "Maintenance", site: "Dépôt — Témara", email: "hamza.errahmani@atlasdemo.ma", phone: "+212 678 15 73 20", hireDate: "2020-02-24", salary: 7300, status: "active", managerId: "EMP-17" },
    { id: "EMP-19", firstName: "Zineb", lastName: "Kettani", position: "Technicienne de maintenance", department: "Maintenance", site: "Agence — Casablanca", email: "zineb.kettani@atlasdemo.ma", phone: "+212 679 62 09 45", hireDate: "2024-09-02", salary: 7600, status: "active", managerId: "EMP-17" },
    { id: "EMP-20", firstName: "Ayoub", lastName: "Naciri", position: "Responsable qualité & HSE", department: "Qualité & HSE", site: "Siège — Rabat", email: "ayoub.naciri@atlasdemo.ma", phone: "+212 680 43 27 18", hireDate: "2018-01-29", salary: 16500, status: "active", managerId: "EMP-01" },
    { id: "EMP-21", firstName: "Meriem", lastName: "Skalli", position: "Animatrice HSE", department: "Qualité & HSE", site: "Siège — Rabat", email: "meriem.skalli@atlasdemo.ma", phone: "+212 681 96 52 34", hireDate: "2022-05-16", salary: 9200, status: "active", managerId: "EMP-20" },
    { id: "EMP-22", firstName: "Reda", lastName: "Moutaoukil", position: "Assistant RH", department: "Ressources humaines", site: "Siège — Rabat", email: "reda.moutaoukil@atlasdemo.ma", phone: "+212 682 30 71 86", hireDate: "2025-09-15", salary: 6900, status: "active", managerId: "EMP-02" },
    { id: "EMP-23", firstName: "Fatima Zahra", lastName: "Idrissi", position: "Stagiaire marketing", department: "Commercial", site: "Agence — Casablanca", email: "fz.idrissi@atlasdemo.ma", phone: "+212 683 08 14 52", hireDate: "2026-09-01", salary: 3000, status: "active", managerId: "EMP-14" },
    { id: "EMP-24", firstName: "Ilyas", lastName: "Hariri", position: "Technicien logistique", department: "Logistique", site: "Dépôt — Témara", email: "ilyas.hariri@atlasdemo.ma", phone: "+212 684 77 60 29", hireDate: "2023-04-03", salary: 6400, status: "inactive", managerId: "EMP-10" }
  ];

  const contracts = [
    { id: "CT-01", employeeId: "EMP-01", type: "cdi", startDate: "2015-03-02", endDate: null, salary: 32000, status: "active", note: "Contrat cadre dirigeant" },
    { id: "CT-02", employeeId: "EMP-02", type: "cdi", startDate: "2016-09-12", endDate: null, salary: 19500, status: "active", note: "" },
    { id: "CT-03", employeeId: "EMP-03", type: "cdi", startDate: "2021-01-18", endDate: null, salary: 11800, status: "active", note: "" },
    { id: "CT-04", employeeId: "EMP-04", type: "cdi", startDate: "2018-06-04", endDate: null, salary: 17400, status: "active", note: "" },
    { id: "CT-05", employeeId: "EMP-05", type: "cdi", startDate: "2017-11-20", endDate: null, salary: 14200, status: "active", note: "" },
    { id: "CT-06", employeeId: "EMP-06", type: "cdi", startDate: "2023-02-06", endDate: null, salary: 8200, status: "active", note: "" },
    { id: "CT-07", employeeId: "EMP-07", type: "cdi", startDate: "2019-04-15", endDate: null, salary: 18600, status: "active", note: "" },
    { id: "CT-08", employeeId: "EMP-08", type: "cdi", startDate: "2022-08-22", endDate: null, salary: 13500, status: "active", note: "" },
    { id: "CT-09", employeeId: "EMP-09", type: "cdd", startDate: "2024-01-08", endDate: "2027-01-07", salary: 7800, status: "active", note: "Renouvellement à étudier" },
    { id: "CT-10", employeeId: "EMP-10", type: "cdi", startDate: "2016-05-30", endDate: null, salary: 16800, status: "active", note: "" },
    { id: "CT-11", employeeId: "EMP-11", type: "cdi", startDate: "2020-10-12", endDate: null, salary: 9600, status: "active", note: "" },
    { id: "CT-12", employeeId: "EMP-12", type: "cdd", startDate: "2025-03-14", endDate: "2027-03-13", salary: 6100, status: "active", note: "" },
    { id: "CT-13", employeeId: "EMP-13", type: "cdi", startDate: "2021-07-05", endDate: null, salary: 5800, status: "active", note: "" },
    { id: "CT-14", employeeId: "EMP-14", type: "cdi", startDate: "2017-02-13", endDate: null, salary: 17800, status: "active", note: "" },
    { id: "CT-15", employeeId: "EMP-15", type: "cdi", startDate: "2022-11-07", endDate: null, salary: 10400, status: "active", note: "" },
    { id: "CT-16", employeeId: "EMP-16", type: "cdd", startDate: "2025-06-19", endDate: "2027-02-28", salary: 9900, status: "active", note: "Passage en CDI prévu" },
    { id: "CT-17", employeeId: "EMP-17", type: "cdi", startDate: "2015-10-01", endDate: null, salary: 15900, status: "active", note: "" },
    { id: "CT-18", employeeId: "EMP-18", type: "cdi", startDate: "2020-02-24", endDate: null, salary: 7300, status: "active", note: "" },
    { id: "CT-19", employeeId: "EMP-19", type: "alternance", startDate: "2024-09-02", endDate: "2027-08-31", salary: 7600, status: "active", note: "Alternance en maintenance industrielle" },
    { id: "CT-20", employeeId: "EMP-20", type: "cdi", startDate: "2018-01-29", endDate: null, salary: 16500, status: "active", note: "" },
    { id: "CT-21", employeeId: "EMP-21", type: "cdi", startDate: "2022-05-16", endDate: null, salary: 9200, status: "active", note: "" },
    { id: "CT-22", employeeId: "EMP-22", type: "cdd", startDate: "2025-09-15", endDate: "2027-01-31", salary: 6900, status: "active", note: "" },
    { id: "CT-23", employeeId: "EMP-23", type: "stage", startDate: "2026-09-01", endDate: "2027-02-28", salary: 3000, status: "active", note: "Stage de fin d'études, 6 mois" },
    { id: "CT-24", employeeId: "EMP-24", type: "cdd", startDate: "2023-04-03", endDate: "2026-10-31", salary: 6400, status: "expired", note: "Non renouvelé" }
  ];

  const leaves = [
    { id: "CG-01", employeeId: "EMP-03", type: "vacation", startDate: "2026-12-21", endDate: "2026-12-31", days: 8, status: "pending", reason: "Congé annuel de fin d'année", requestedAt: "2026-12-10", decidedBy: null },
    { id: "CG-02", employeeId: "EMP-06", type: "sick", startDate: "2026-12-14", endDate: "2026-12-19", days: 6, status: "approved", reason: "Arrêt maladie — certificat fourni", requestedAt: "2026-12-14", decidedBy: "Hicham Bennis" },
    { id: "CG-03", employeeId: "EMP-09", type: "personal", startDate: "2027-01-05", endDate: "2027-01-06", days: 2, status: "pending", reason: "Démarches administratives personnelles", requestedAt: "2026-12-12", decidedBy: null },
    { id: "CG-04", employeeId: "EMP-12", type: "vacation", startDate: "2027-01-12", endDate: "2027-01-18", days: 6, status: "pending", reason: "Congé annuel", requestedAt: "2026-12-15", decidedBy: null },
    { id: "CG-05", employeeId: "EMP-08", type: "vacation", startDate: "2026-11-02", endDate: "2026-11-06", days: 5, status: "approved", reason: "Congé annuel", requestedAt: "2026-10-20", decidedBy: "Hicham Bennis" },
    { id: "CG-06", employeeId: "EMP-15", type: "unpaid", startDate: "2027-02-01", endDate: "2027-02-28", days: 24, status: "rejected", reason: "Congé sans solde d'un mois", requestedAt: "2026-12-02", decidedBy: "Amina Tazi" },
    { id: "CG-07", employeeId: "EMP-18", type: "vacation", startDate: "2026-12-24", endDate: "2026-12-26", days: 2, status: "approved", reason: "Congé annuel", requestedAt: "2026-12-08", decidedBy: "Tarik Belkacem" },
    { id: "CG-08", employeeId: "EMP-21", type: "sick", startDate: "2026-11-18", endDate: "2026-11-20", days: 3, status: "approved", reason: "Arrêt maladie", requestedAt: "2026-11-18", decidedBy: "Hicham Bennis" },
    { id: "CG-09", employeeId: "EMP-16", type: "vacation", startDate: "2027-01-04", endDate: "2027-01-09", days: 5, status: "pending", reason: "Congé annuel", requestedAt: "2026-12-16", decidedBy: null },
    { id: "CG-10", employeeId: "EMP-05", type: "personal", startDate: "2026-12-22", endDate: "2026-12-22", days: 1, status: "approved", reason: "Rendez-vous médical", requestedAt: "2026-12-11", decidedBy: "Karim Ouazzani" },
    { id: "CG-11", employeeId: "EMP-11", type: "vacation", startDate: "2026-12-28", endDate: "2027-01-03", days: 6, status: "pending", reason: "Congé annuel", requestedAt: "2026-12-16", decidedBy: null },
    { id: "CG-12", employeeId: "EMP-13", type: "vacation", startDate: "2026-10-12", endDate: "2026-10-16", days: 5, status: "approved", reason: "Congé annuel", requestedAt: "2026-09-28", decidedBy: "Rachid Tazi" },
    { id: "CG-13", employeeId: "EMP-23", type: "personal", startDate: "2027-01-15", endDate: "2027-01-15", days: 1, status: "pending", reason: "Soutenance de fin d'études", requestedAt: "2026-12-15", decidedBy: null },
    { id: "CG-14", employeeId: "EMP-17", type: "vacation", startDate: "2027-03-08", endDate: "2027-03-14", days: 6, status: "approved", reason: "Congé annuel", requestedAt: "2026-12-01", decidedBy: "Amina Tazi" }
  ];

  const suppliers = [
    { id: "FRN-01", name: "TechnoPlus SARL", category: "Informatique", contact: "Nabil Rami", email: "contact@technoplus-demo.ma", phone: "+212 537 61 24 80", city: "Rabat" },
    { id: "FRN-02", name: "Bureau Market", category: "Fournitures de bureau", contact: "Sanae Idrissi", email: "ventes@bureaumarket-demo.ma", phone: "+212 522 40 18 77", city: "Casablanca" },
    { id: "FRN-03", name: "Maroc Électro", category: "Électricité", contact: "Abdellah Fassi", email: "commandes@marocelectro-demo.ma", phone: "+212 537 88 02 15", city: "Salé" },
    { id: "FRN-04", name: "Hydro Services", category: "Plomberie / Eau", contact: "Mustapha Rifi", email: "service@hydroservices-demo.ma", phone: "+212 537 55 39 42", city: "Témara" },
    { id: "FRN-05", name: "Mobilier Atlas", category: "Mobilier", contact: "Loubna Kabbaj", email: "pro@mobilieratlas-demo.ma", phone: "+212 523 33 90 06", city: "Mohammedia" },
    { id: "FRN-06", name: "Sécurité Plus", category: "Sécurité", contact: "Driss Bennani", email: "info@securiteplus-demo.ma", phone: "+212 537 71 66 28", city: "Rabat" },
    { id: "FRN-07", name: "Papeterie du Centre", category: "Fournitures de bureau", contact: "Aicha Berrada", email: "contact@papeteriecentre-demo.ma", phone: "+212 537 20 74 51", city: "Rabat" },
    { id: "FRN-08", name: "NetPro Entretien", category: "Entretien", contact: "Hassan Zeroual", email: "devis@netpro-demo.ma", phone: "+212 522 90 11 63", city: "Casablanca" }
  ];

  const items = [
    { id: "ART-01", code: "ART-0001", name: "Ordinateur portable Dell Latitude 5540", category: "Informatique", quantity: 14, minQuantity: 5, unit: "unité", unitPrice: 9800, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "i5 / 16 Go / 512 Go SSD — parc bureautique" },
    { id: "ART-02", code: "ART-0002", name: "Écran Dell 24\" Full HD", category: "Informatique", quantity: 9, minQuantity: 6, unit: "unité", unitPrice: 1450, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Écran IPS 1920x1080, HDMI + DisplayPort" },
    { id: "ART-03", code: "ART-0003", name: "Clavier + souris filaire", category: "Informatique", quantity: 32, minQuantity: 10, unit: "kit", unitPrice: 220, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Kit AZERTY, USB" },
    { id: "ART-04", code: "ART-0004", name: "Câble HDMI 2 m", category: "Informatique", quantity: 4, minQuantity: 8, unit: "unité", unitPrice: 65, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "HDMI 2.0, 4K" },
    { id: "ART-05", code: "ART-0005", name: "Cartouche toner HP 26A", category: "Consommables", quantity: 6, minQuantity: 6, unit: "unité", unitPrice: 890, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Compatible LaserJet Pro M402" },
    { id: "ART-06", code: "ART-0006", name: "Ramette papier A4 80 g", category: "Fournitures de bureau", quantity: 48, minQuantity: 20, unit: "ramette", unitPrice: 52, supplierId: "FRN-07", location: "Dépôt A — rayon 2", status: "active", description: "500 feuilles, blancheur 161" },
    { id: "ART-07", code: "ART-0007", name: "Stylo bille bleu", category: "Fournitures de bureau", quantity: 240, minQuantity: 60, unit: "unité", unitPrice: 3.5, supplierId: "FRN-07", location: "Dépôt A — rayon 1", status: "active", description: "Pointe moyenne" },
    { id: "ART-08", code: "ART-0008", name: "Chemise à sangle A4", category: "Fournitures de bureau", quantity: 85, minQuantity: 40, unit: "unité", unitPrice: 7, supplierId: "FRN-02", location: "Dépôt A — rayon 1", status: "active", description: "Carton 240 g, coloris assortis" },
    { id: "ART-09", code: "ART-0009", name: "Classeur à levier A4 dos 80 mm", category: "Fournitures de bureau", quantity: 27, minQuantity: 15, unit: "unité", unitPrice: 24, supplierId: "FRN-02", location: "Dépôt A — rayon 1", status: "active", description: "" },
    { id: "ART-10", code: "ART-0010", name: "Tableau blanc 120 x 90 cm", category: "Mobilier", quantity: 3, minQuantity: 2, unit: "unité", unitPrice: 640, supplierId: "FRN-05", location: "Magasin central", status: "active", description: "Avec kit de feutres" },
    { id: "ART-11", code: "ART-0011", name: "Chaise de bureau ergonomique", category: "Mobilier", quantity: 11, minQuantity: 4, unit: "unité", unitPrice: 1750, supplierId: "FRN-05", location: "Magasin central", status: "active", description: "Assise réglable, soutien lombaire" },
    { id: "ART-12", code: "ART-0012", name: "Bureau droit 140 x 70 cm", category: "Mobilier", quantity: 5, minQuantity: 3, unit: "unité", unitPrice: 2300, supplierId: "FRN-05", location: "Magasin central", status: "active", description: "Plateau mélaminé, piètement métal" },
    { id: "ART-13", code: "ART-0013", name: "Armoire métallique 2 portes", category: "Mobilier", quantity: 2, minQuantity: 3, unit: "unité", unitPrice: 1980, supplierId: "FRN-05", location: "Dépôt B", status: "active", description: "Avec serrure" },
    { id: "ART-14", code: "ART-0014", name: "Disjoncteur 32 A", category: "Électricité", quantity: 18, minQuantity: 10, unit: "unité", unitPrice: 145, supplierId: "FRN-03", location: "Dépôt B — zone technique", status: "active", description: "Courbe C, 2 pôles" },
    { id: "ART-15", code: "ART-0015", name: "Câble électrique 2,5 mm² (rouleau 100 m)", category: "Électricité", quantity: 7, minQuantity: 4, unit: "rouleau", unitPrice: 780, supplierId: "FRN-03", location: "Dépôt B — zone technique", status: "active", description: "Souple, 3 conducteurs" },
    { id: "ART-16", code: "ART-0016", name: "Ampoule LED E27 9 W", category: "Électricité", quantity: 64, minQuantity: 30, unit: "unité", unitPrice: 28, supplierId: "FRN-03", location: "Dépôt B — zone technique", status: "active", description: "Blanc neutre 4000 K" },
    { id: "ART-17", code: "ART-0017", name: "Projecteur LED 100 W", category: "Électricité", quantity: 3, minQuantity: 5, unit: "unité", unitPrice: 520, supplierId: "FRN-03", location: "Dépôt B — zone technique", status: "active", description: "IP65, extérieur" },
    { id: "ART-18", code: "ART-0018", name: "Robinet mitigeur", category: "Plomberie / Eau", quantity: 6, minQuantity: 4, unit: "unité", unitPrice: 310, supplierId: "FRN-04", location: "Dépôt B — zone technique", status: "active", description: "Laiton chromé" },
    { id: "ART-19", code: "ART-0019", name: "Flexible de douchette", category: "Plomberie / Eau", quantity: 2, minQuantity: 6, unit: "unité", unitPrice: 45, supplierId: "FRN-04", location: "Dépôt B — zone technique", status: "active", description: "1,5 m, inox" },
    { id: "ART-20", code: "ART-0020", name: "Compteur d'eau DN20", category: "Plomberie / Eau", quantity: 4, minQuantity: 2, unit: "unité", unitPrice: 640, supplierId: "FRN-04", location: "Magasin central", status: "active", description: "Avec regards de visite" },
    { id: "ART-21", code: "ART-0021", name: "Détergent sol 5 L", category: "Entretien", quantity: 22, minQuantity: 10, unit: "bidon", unitPrice: 95, supplierId: "FRN-08", location: "Local entretien", status: "active", description: "Concentré parfum pin" },
    { id: "ART-22", code: "ART-0022", name: "Gants de protection nitrile (boîte 100)", category: "Sécurité", quantity: 12, minQuantity: 8, unit: "boîte", unitPrice: 78, supplierId: "FRN-06", location: "Local entretien", status: "active", description: "Taille M, usage unique" },
    { id: "ART-23", code: "ART-0023", name: "Casque de chantier", category: "Sécurité", quantity: 15, minQuantity: 10, unit: "unité", unitPrice: 65, supplierId: "FRN-06", location: "Local entretien", status: "active", description: "Norme EN 397" },
    { id: "ART-24", code: "ART-0024", name: "Extincteur poudre 6 kg", category: "Sécurité", quantity: 9, minQuantity: 12, unit: "unité", unitPrice: 420, supplierId: "FRN-06", location: "Local entretien", status: "active", description: "ABC, avec support" },
    { id: "ART-25", code: "ART-0025", name: "Trousse de premiers secours", category: "Sécurité", quantity: 6, minQuantity: 4, unit: "unité", unitPrice: 185, supplierId: "FRN-06", location: "Local entretien", status: "active", description: "Contenu conforme atelier" },
    { id: "ART-26", code: "ART-0026", name: "Multiprise 6 prises avec parafoudre", category: "Électricité", quantity: 13, minQuantity: 6, unit: "unité", unitPrice: 135, supplierId: "FRN-03", location: "Magasin central", status: "active", description: "3 m" },
    { id: "ART-27", code: "ART-0027", name: "Souris sans fil", category: "Informatique", quantity: 21, minQuantity: 8, unit: "unité", unitPrice: 180, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Récepteur USB, pile incluse" },
    { id: "ART-28", code: "ART-0028", name: "Cartouche d'encre couleur HP 415A", category: "Consommables", quantity: 3, minQuantity: 4, unit: "unité", unitPrice: 1150, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Magenta / cyan / jaune" },
    { id: "ART-29", code: "ART-0029", name: "Badge magnétique vierge (lot de 100)", category: "Sécurité", quantity: 5, minQuantity: 3, unit: "lot", unitPrice: 340, supplierId: "FRN-06", location: "Magasin central", status: "active", description: "PVC 1,8 mm" },
    { id: "ART-30", code: "ART-0030", name: "Étagère métallique 5 niveaux", category: "Mobilier", quantity: 4, minQuantity: 2, unit: "unité", unitPrice: 890, supplierId: "FRN-05", location: "Dépôt B", status: "active", description: "Charge 150 kg par niveau" },
    { id: "ART-31", code: "ART-0031", name: "Imprimante laser monochrome", category: "Informatique", quantity: 2, minQuantity: 1, unit: "unité", unitPrice: 2350, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Recto-verso, réseau" },
    { id: "ART-32", code: "ART-0032", name: "Vidéoprojecteur portable", category: "Informatique", quantity: 1, minQuantity: 2, unit: "unité", unitPrice: 4200, supplierId: "FRN-01", location: "Magasin central", status: "active", description: "Full HD, 3 600 lumens" }
  ];

  const movements = [
    { id: "MVT-01", itemId: "ART-01", type: "entree", quantity: 5, date: "2026-12-15", reference: "BON-2026-0184", user: "Souad Amrani", note: "Réception commande TechnoPlus" },
    { id: "MVT-02", itemId: "ART-04", type: "sortie", quantity: 6, date: "2026-12-15", reference: "BON-2026-0185", user: "Anas Bouhaddou", note: "Installation postes salle de réunion" },
    { id: "MVT-03", itemId: "ART-06", type: "sortie", quantity: 12, date: "2026-12-14", reference: "BON-2026-0182", user: "Souad Amrani", note: "Dotation trimestrielle agences" },
    { id: "MVT-04", itemId: "ART-24", type: "sortie", quantity: 4, date: "2026-12-14", reference: "BON-2026-0181", user: "Tarik Belkacem", note: "Remplacement extincteurs périmés dépôt B" },
    { id: "MVT-05", itemId: "ART-17", type: "sortie", quantity: 3, date: "2026-12-12", reference: "BON-2026-0179", user: "Hamza Errahmani", note: "Éclairage parking" },
    { id: "MVT-06", itemId: "ART-07", type: "entree", quantity: 120, date: "2026-12-11", reference: "BON-2026-0176", user: "Souad Amrani", note: "Réception Papeterie du Centre" },
    { id: "MVT-07", itemId: "ART-19", type: "sortie", quantity: 4, date: "2026-12-11", reference: "BON-2026-0177", user: "Hamza Errahmani", note: "Réparation sanitaires RDC" },
    { id: "MVT-08", itemId: "ART-02", type: "sortie", quantity: 2, date: "2026-12-10", reference: "BON-2026-0174", user: "Mehdi Alami", note: "Nouveaux postes service commercial" },
    { id: "MVT-09", itemId: "ART-05", type: "sortie", quantity: 4, date: "2026-12-09", reference: "BON-2026-0172", user: "Nadia Cherkaoui", note: "Comptabilité — impression états" },
    { id: "MVT-10", itemId: "ART-21", type: "entree", quantity: 10, date: "2026-12-08", reference: "BON-2026-0170", user: "Souad Amrani", note: "Réception NetPro Entretien" },
    { id: "MVT-11", itemId: "ART-28", type: "sortie", quantity: 2, date: "2026-12-08", reference: "BON-2026-0171", user: "Salma Benali", note: "Impression supports de recrutement" },
    { id: "MVT-12", itemId: "ART-23", type: "entree", quantity: 15, date: "2026-12-05", reference: "BON-2026-0168", user: "Souad Amrani", note: "Réception Sécurité Plus" },
    { id: "MVT-13", itemId: "ART-15", type: "sortie", quantity: 2, date: "2026-12-04", reference: "BON-2026-0166", user: "Hamza Errahmani", note: "Rénovation éclairage atelier" },
    { id: "MVT-14", itemId: "ART-11", type: "sortie", quantity: 3, date: "2026-12-03", reference: "BON-2026-0164", user: "Hicham Bennis", note: "Aménagement bureau RH" },
    { id: "MVT-15", itemId: "ART-13", type: "sortie", quantity: 1, date: "2026-12-02", reference: "BON-2026-0162", user: "Rachid Tazi", note: "Archivage dépôt B" },
    { id: "MVT-16", itemId: "ART-16", type: "sortie", quantity: 36, date: "2026-11-30", reference: "BON-2026-0158", user: "Hamza Errahmani", note: "Remplacement éclairage bureaux" },
    { id: "MVT-17", itemId: "ART-03", type: "entree", quantity: 20, date: "2026-11-28", reference: "BON-2026-0155", user: "Souad Amrani", note: "Réception TechnoPlus" },
    { id: "MVT-18", itemId: "ART-08", type: "sortie", quantity: 25, date: "2026-11-27", reference: "BON-2026-0153", user: "Nadia Cherkaoui", note: "Classement exercice 2026" },
    { id: "MVT-19", itemId: "ART-22", type: "sortie", quantity: 3, date: "2026-11-25", reference: "BON-2026-0150", user: "Meriem Skalli", note: "Dotation équipes terrain" },
    { id: "MVT-20", itemId: "ART-12", type: "sortie", quantity: 2, date: "2026-11-24", reference: "BON-2026-0148", user: "Hicham Bennis", note: "Nouveaux bureaux accueil" },
    { id: "MVT-21", itemId: "ART-26", type: "entree", quantity: 12, date: "2026-11-21", reference: "BON-2026-0145", user: "Souad Amrani", note: "Réception Maroc Électro" },
    { id: "MVT-22", itemId: "ART-09", type: "sortie", quantity: 8, date: "2026-11-20", reference: "BON-2026-0143", user: "Salma Benali", note: "Dossiers du personnel" },
    { id: "MVT-23", itemId: "ART-01", type: "sortie", quantity: 3, date: "2026-11-18", reference: "BON-2026-0141", user: "Mehdi Alami", note: "Attribution postes nomades" },
    { id: "MVT-24", itemId: "ART-20", type: "sortie", quantity: 1, date: "2026-11-17", reference: "BON-2026-0139", user: "Hamza Errahmani", note: "Remplacement compteur agence" },
    { id: "MVT-25", itemId: "ART-06", type: "entree", quantity: 60, date: "2026-11-14", reference: "BON-2026-0135", user: "Souad Amrani", note: "Réception Papeterie du Centre" },
    { id: "MVT-26", itemId: "ART-25", type: "entree", quantity: 4, date: "2026-11-12", reference: "BON-2026-0132", user: "Souad Amrani", note: "Réception Sécurité Plus" },
    { id: "MVT-27", itemId: "ART-32", type: "sortie", quantity: 1, date: "2026-11-10", reference: "BON-2026-0129", user: "Khadija Sabri", note: "Présentation client Casablanca" },
    { id: "MVT-28", itemId: "ART-30", type: "entree", quantity: 4, date: "2026-11-07", reference: "BON-2026-0126", user: "Souad Amrani", note: "Réception Mobilier Atlas" },
    { id: "MVT-29", itemId: "ART-29", type: "sortie", quantity: 2, date: "2026-11-05", reference: "BON-2026-0123", user: "Amina Tazi", note: "Badges visiteurs" },
    { id: "MVT-30", itemId: "ART-18", type: "sortie", quantity: 2, date: "2026-11-03", reference: "BON-2026-0120", user: "Hamza Errahmani", note: "Réparation sanitaires étage 1" },
    { id: "MVT-31", itemId: "ART-27", type: "entree", quantity: 25, date: "2026-10-29", reference: "BON-2026-0114", user: "Souad Amrani", note: "Réception TechnoPlus" },
    { id: "MVT-32", itemId: "ART-31", type: "entree", quantity: 2, date: "2026-10-26", reference: "BON-2026-0110", user: "Souad Amrani", note: "Réception TechnoPlus" },
    { id: "MVT-33", itemId: "ART-14", type: "sortie", quantity: 6, date: "2026-10-22", reference: "BON-2026-0106", user: "Hamza Errahmani", note: "Mise à niveau tableau électrique" },
    { id: "MVT-34", itemId: "ART-10", type: "sortie", quantity: 1, date: "2026-10-19", reference: "BON-2026-0102", user: "Ayoub Naciri", note: "Salle de formation HSE" },
    { id: "MVT-35", itemId: "ART-02", type: "entree", quantity: 6, date: "2026-10-15", reference: "BON-2026-0098", user: "Souad Amrani", note: "Réception TechnoPlus" },
    { id: "MVT-36", itemId: "ART-24", type: "entree", quantity: 8, date: "2026-10-12", reference: "BON-2026-0094", user: "Souad Amrani", note: "Réception Sécurité Plus" }
  ];

  const activity = [
    { id: "ACT-01", ts: "2026-12-17T17:42:00+01:00", userName: "Hicham Bennis", module: "conges", action: "update", target: "CG-02", label: "Congé approuvé pour Younes Kabbaj" },
    { id: "ACT-02", ts: "2026-12-17T16:05:00+01:00", userName: "Souad Amrani", module: "mouvements", action: "create", target: "MVT-02", label: "Sortie de 6 câbles HDMI enregistrée" },
    { id: "ACT-03", ts: "2026-12-17T14:18:00+01:00", userName: "Amina Tazi", module: "utilisateurs", action: "update", target: "USR-04", label: "Rôle du compte lecteur vérifié" },
    { id: "ACT-04", ts: "2026-12-17T11:32:00+01:00", userName: "Souad Amrani", module: "articles", action: "update", target: "ART-24", label: "Seuil d'alerte extincteurs porté à 12" },
    { id: "ACT-05", ts: "2026-12-17T09:04:00+01:00", userName: "Amina Tazi", module: "auth", action: "login", target: "USR-01", label: "Connexion réussie" },
    { id: "ACT-06", ts: "2026-12-16T18:47:00+01:00", userName: "Hicham Bennis", module: "employes", action: "update", target: "EMP-22", label: "Fiche de Reda Moutaoukil mise à jour" },
    { id: "ACT-07", ts: "2026-12-16T15:20:00+01:00", userName: "Souad Amrani", module: "mouvements", action: "create", target: "MVT-01", label: "Entrée de 5 ordinateurs portables enregistrée" },
    { id: "ACT-08", ts: "2026-12-16T10:11:00+01:00", userName: "Hicham Bennis", module: "contrats", action: "create", target: "CT-23", label: "Contrat de stage créé pour Fatima Zahra Idrissi" },
    { id: "ACT-09", ts: "2026-12-15T17:55:00+01:00", userName: "Souad Amrani", module: "articles", action: "update", target: "ART-19", label: "Inventaire flexible de douchette corrigé" },
    { id: "ACT-10", ts: "2026-12-15T09:12:00+01:00", userName: "Younes Kabbaj", module: "auth", action: "login", target: "USR-04", label: "Connexion réussie (lecture seule)" },
    { id: "ACT-11", ts: "2026-12-14T16:40:00+01:00", userName: "Tarik Belkacem", module: "mouvements", action: "create", target: "MVT-04", label: "Sortie de 4 extincteurs enregistrée" },
    { id: "ACT-12", ts: "2026-12-14T08:30:00+01:00", userName: "Amina Tazi", module: "auth", action: "login", target: "USR-01", label: "Connexion réussie" }
  ];

  const settings = {
    orgName: "Atlas Services",
    currency: "MAD",
    contractAlertDays: 60,
    lowStockAlert: true,
    annualLeaveDays: 18
  };

  return { DEPARTMENTS, SITES, users, employees, contracts, leaves, suppliers, items, movements, activity, settings };
})();
