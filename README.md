# Atlas Admin — Système de gestion administrative

Application web de gestion administrative complète, exécutée entièrement dans le navigateur :
ressources humaines, paie, recrutement, formations, annuaire, documents, demandes, stock,
achats, factures, parc matériel, rôles et journal d'activité.

**Démonstration en ligne :** https://ryadlagdim.github.io/atlas-admin/

Aucun serveur, aucune installation, aucune compilation : ce sont des fichiers statiques
(HTML, CSS, JavaScript) hébergés sur GitHub Pages.

---

## Comptes de démonstration

| Rôle | E-mail | Mot de passe | Accès |
| --- | --- | --- | --- |
| Administrateur | `admin@atlasdemo.ma` | `Admin@2026` | Tous les modules |
| Responsable RH | `rh@atlasdemo.ma` | `Rh@2026` | Personnel, contrats, congés, pointage, paie, recrutement, formations, documents, demandes |
| Gestionnaire de stock | `stock@atlasdemo.ma` | `Stock@2026` | Articles, mouvements, fournisseurs, commandes, factures, parc matériel |
| Lecteur | `lecteur@atlasdemo.ma` | `Lecteur@2026` | Consultation uniquement |

Les boutons sous le formulaire remplissent automatiquement les identifiants.

---

## Modules

**Pilotage**

- **Tableau de bord** — indicateurs (effectif, contrats à échéance, congés en attente, valeur du stock,
  factures en retard, taux de présence), graphiques, alertes prioritaires, activité récente.
- **Rapports & exports** — synthèses (masse salariale par département, congés par type, achats par
  fournisseur) et export CSV de chaque jeu de données, export JSON complet.
- **Alertes** — alertes calculées en direct : contrats à renouveler, stock bas, congés et demandes en
  attente, factures échues, documents à renouveler.

**Ressources humaines**

- **Employés** — dossiers complets, recherche et filtres, fiche détaillée avec QR code, solde de congés,
  équipements et documents rattachés.
- **Contrats** — CDI, CDD, stage, alternance ; suivi des échéances et alertes.
- **Congés & absences** — demandes, validation en un clic, soldes.
- **Pointage** — feuille de présence quotidienne, retards, télétravail, taux de présence par jour.
- **Paie & bulletins** — masse salariale, cotisations (CNSS, AMO), IR, bulletin détaillé imprimable.
- **Recrutement** — offres d'emploi et pipeline de candidatures (nouveau → entretien → offre → recruté).
- **Formations** — sessions, participants, résultats, coûts.

**Organisation**

- **Annuaire** — trombinoscope avec coordonnées, filtres par département et site.
- **Départements** — organigramme, responsables, effectifs, budgets.
- **Documents** — registre documentaire (contrats, certificats, politiques) avec échéances.
- **Demandes & validations** — matériel, télétravail, avances, déplacements, formations.

**Stock & achats**

- **Articles** — catalogue, seuils d'alerte, emplacements, codes QR.
- **Mouvements** — entrées et sorties avec bon de référence ; le stock est mis à jour automatiquement.
- **Fournisseurs** — contacts, catégories, volume facturé.
- **Commandes d'achat** — bons de commande, lignes, réceptions.
- **Factures** — échéances, statuts de paiement, retard.
- **Parc & équipements** — ordinateurs, téléphones, véhicules et badges affectés au personnel.

**Système**

- **Utilisateurs & rôles** — comptes, attribution des rôles, matrice des permissions.
- **Journal d'activité** — historique horodaté de toutes les créations, modifications, suppressions,
  validations et connexions.
- **Paramètres** — organisation, devise, seuils d'alerte, export/import des données, réinitialisation.

---

## Fonctionnalités transverses

- **Recherche globale** dans la barre supérieure (employés, articles, fournisseurs, contrats),
  navigable au clavier, raccourci `/`.
- **Recherche et filtres** sur chaque liste, tri par colonne, pagination, export CSV.
- **Codes QR** générés localement pour les fiches employés, articles et équipements, avec
  téléchargement en PNG et copie du lien direct.
- **Rôles et permissions** appliqués à la navigation, aux boutons d'action et aux routes.
- **Déconnexion automatique** après 30 minutes d'inactivité.
- **Responsive** : barre latérale escamotable et tableaux transformés en cartes sur téléphone.
- **Accessibilité** : navigation clavier, libellés ARIA, contrastes et styles de focus visibles.
- **Impression** : pages de synthèse et bulletins imprimables.

---

## Sécurité : ce que cette application fait et ne fait pas

**C'est une démonstration, pas une authentification réelle.**

L'écran de connexion, les rôles, la matrice de permissions, l'expiration de session et le journal
d'activité sont là pour montrer comment fonctionne un back-office. Mais l'application est
entièrement statique : tout le code et toutes les données sont dans le navigateur. Il n'y a aucun
serveur pour vérifier les droits, donc :

- une personne qui maîtrise les outils de développement du navigateur peut lire et modifier les
  données locales, contourner les rôles et appeler n'importe quelle fonction ;
- les mots de passe sont hachés localement pour ne pas être stockés en clair, ce qui n'apporte
  **aucune** protection réelle ;
- les données ne sont pas chiffrées et restent sur le poste utilisé.

Pour un usage réel, il faut un serveur qui authentifie et autorise chaque requête, une base de
données avec droits d'accès, HTTPS, une journalisation côté serveur et une politique de mots de
passe. Les noms, entreprises, montants et coordonnées de cette démonstration sont fictifs.

---

## Données et persistance

- Toutes les données sont stockées dans le `localStorage` du navigateur, sous la clé
  `atlas.admin.v1`. Elles survivent au rechargement de la page, pas au changement de navigateur.
- Le jeu de démonstration est généré au premier lancement : 24 employés, 8 départements,
  pointage sur 12 jours ouvrés, 3 mois de bulletins, offres et candidatures, formations,
  documents, demandes, 32 articles, mouvements, fournisseurs, commandes, factures et 20 équipements.
- **Paramètres → Données** : exporter une sauvegarde JSON, en importer une, ou réinitialiser la
  démonstration.

---

## Structure du projet

```
index.html          structure de la page (écran de connexion + coquille de l'application)
app.css             design system complet (thèmes, composants, responsive, impression)
seed.js             données de démonstration : personnel, stock, fournisseurs, activité
seed-ops.js         données de démonstration : pointage, paie, recrutement, achats, parc
store.js            persistance, session, rôles, permissions, indicateurs, recherche
components.js       composants partagés : icônes, tableaux, formulaires, modales, QR, graphes
modules.js          registre des modules : colonnes, filtres, champs de formulaire
views.js            listes génériques et fiches détaillées
pages.js            pages sur mesure : tableau de bord, alertes, rapports, annuaire, départements
pages2.js           pages sur mesure : utilisateurs, paramètres, recrutement, pointage, paie
app.js              amorçage, connexion, routage, recherche globale, interactions
vendor-qrcode.js    générateur de codes QR (qrcode-generator, licence MIT)
```

Aucune dépendance à installer, aucun build : ouvrir `index.html` suffit (mais GitHub Pages est
nécessaire pour que les liens QR pointent vers une adresse valide).

---

## Ajouter un module

L'application est construite autour d'un registre : un nouveau module coûte une entrée de menu,
une description de données et, si besoin, une page.

1. **Navigation** — dans `store.js`, ajouter une entrée à `MODULES` :
   `{ key: "vehicules", label: "Véhicules", icon: "truck", group: "Stock & achats", route: "#/vehicules" }`.
2. **Droits** — dans `ROLES` (toujours `store.js`), ajouter `"vehicules"` aux listes `modules`
   et/ou `write` des rôles concernés.
3. **Données** — dans `store.js`, ajouter la collection à `COLLECTIONS` (et, si elle doit être
   persistée, à `Store.seed()`).
4. **Registre** — dans `modules.js`, ajouter une entrée à `REGISTRY` : collection, titre,
   `searchKeys`, `columns` (avec un `render` par colonne), `filters` et `fields` (le formulaire).
   La liste, la recherche, le tri, la pagination, l'export CSV, le formulaire d'ajout et de
   modification sont alors générés automatiquement.
5. **Route** — dans `app.js`, ajouter la route : `"vehicules": { module: "vehicules", list: "vehicules", title: "Véhicules" }`
   (ou `page: "nomDeLaPage"` pour une page sur mesure, `detail: viewVehicule` pour une fiche).
6. **Page sur mesure (optionnel)** — écrire `PAGES.nomDeLaPage = function (container) { ... }`
   dans `pages.js` ou `pages2.js`, en réutilisant `pageHead`, `card`, `infoGrid`, `barsHTML`,
   `donutHTML`, `tableHTML`, `FormBuilder.open`, `Modal.open` et `toast`.
7. **Données de démonstration (optionnel)** — ajouter la collection dans `seed-ops.js`.

La recherche globale (`Store.search`), le journal d'activité et les alertes se branchent sur les
mêmes données ; pour les inclure, ajouter un bloc dans `Store.search()` et, si nécessaire, dans
`Store.notifications()`.

---

## Licence

Code sous licence MIT. Le générateur de codes QR (`vendor-qrcode.js`) est distribué sous licence
MIT par Kazuhiko Arase (qrcode-generator).

Réalisé par **Ryad Lagdim Soussi**.
