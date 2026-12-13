# Ruchers VL — Changelog

---

## Bêta — Charte Apicarnet

### Lot 7 : essai sans compte (bêta uniquement)
- **Mode démo** : `beta/?demo` (ou l'adresse courte `/demo/`) ouvre l'appli sans compte, avec une exploitation fictive : 5 ruchers, 90 ruches, 15 visites sur 6 mois, traitements, rappels, transhumance, déclaration annuelle.
- Tout marche comme dans la vraie appli (ajouter une visite, la grille, un rucher, le registre…), mais rien n'est envoyé à Firebase : les données restent dans la page et repartent de zéro à la fermeture.
- Les données d'un vrai compte sur le même téléphone ne sont jamais touchées (stockage local isolé en démo).
- Bandeau « Démo » + bouton **Créer mon compte** (ouvre directement le formulaire de création), fiche d'accueil, « Quitter la démo » dans le Menu.
- Écran de connexion : bouton **Essayer sans compte**. Page d'accueil du site : bouton « Essayer sans compte ».
- Nouveau fichier `js/demo.js` (chargé avant `firebase-init.js`). Service worker v4.7.0.

### Lot 6 : grille des ruches (bêta uniquement)
- Nouveau choix **Grille des ruches** dans le bouton + : une case par ruche du rucher, on tapote pour « poser un caillou » (À surveiller, Nourrie, À traiter, RAS), ou on glisse le doigt sur plusieurs cases.
- **Valider les autres ruches** passe d'un coup les ruches non marquées en RAS.
- La saisie s'enregistre comme une visite du Carnet : résumé lisible dans les marquages (« À surveiller : ruches 4, 7 », « Nourrie : ruche 12 »), détail par ruche conservé (`ruchesMarques`), intervention « Nourrissement » ajoutée quand une ruche est nourrie, note pour la prochaine visite.
- Le nombre de ruches vient de la fiche du rucher et peut être ajusté dans la grille.
- Service worker v4.6.0.

### Lot 5 : animations (bêta uniquement)
- À l'enregistrement, **l'alvéole se remplit de miel**, puis le message apparaît.
- Boutons : léger enfoncement à l'appui. Onglets : fondu rapide. Fiches : montée depuis le bas.
- Bouton + : les choix se déplient. Alertes : léger battement, une seule fois.
- Mon cheptel : les **chiffres clés défilent** jusqu'à leur valeur à l'ouverture.
- Premier lancement : le logotype s'écrit, une seule fois.
- Le réglage « réduire les animations » du téléphone est respecté.
- Service worker v4.5.0.

### Lot 4 : composants et textes (bêta uniquement)
- **Confirmations** : carte papier avec l'alvéole Apicarnet (miel pour une réussite, rouge quand il manque quelque chose) et petite vibration à la validation.
- **Bandeau de connexion** : « Hors connexion, tout est gardé. » puis « Tout est envoyé. » au retour du réseau.
- **Ton de voix** : messages plus courts, sans points d'exclamation, au vouvoiement ; les champs manquants sont nommés (« Ces champs manquent : la date et le rucher. »).
- Le motif nid d'abeille du bandeau d'accueil est retiré (charte : l'alvéole reste seule).
- Service worker v4.4.0.

### Lot 3 : navigation et intitulés (bêta uniquement)
- Nouvelle barre du bas : **Mon cheptel · Ruchers · ( + ) · Carnet · Menu**.
- Bouton central **+** toujours visible : il ouvre une feuille « Que voulez-vous noter ? » (Visite du rucher, Traitement ; la grille des ruches arrive au lot 6).
- **Santé** rejoint le **Carnet** : onglets Visites | Santé en haut de la page.
- Menu : « Admin et conformité » devient **Réglementation**, ajout d'un accès direct à la **Transhumance**.
- Le bouton flottant ne reste que pour « Nouveau rucher ».
- Service worker v4.3.0.

### Lot 2 : icônes sur mesure (bêta uniquement)
- Nouveau jeu de 35 icônes Apicarnet, style duo (trait propolis + aplat miel ou couleur de l'intervention), tiré du matériel apicole : cadre, hausse, enfumoir, fiole de traitement, seau de nourrissement, pot de récolte…
- Les emojis de l'interface sont remplacés par ces icônes, ou retirés quand ils n'apportaient rien.
- Service worker v4.2.0.

### Lot 1 : couleurs, polices, nom (bêta uniquement)
- **Nouveau nom : Apicarnet**, « Le carnet de rucher des apiculteurs ». Logotype « apicarnet. » sur l'écran de chargement et de connexion, nouvelle marque « a. » dans la barre du haut, nouvelles icônes d'appli (192, 512, maskable, Apple).
- **Palette Apicarnet** : fond cire, cartes papier, kraft pour les bordures, miel foncé assombri pour la lisibilité au soleil (4,86:1), couleurs d'état et d'intervention unifiées dans tout le code (CSS, écrans, PDF du registre).
- **Polices auto-hébergées** (Bricolage Grotesque, Lexend) : elles s'affichent aussi hors réseau, plus d'appel à Google Fonts.
- Service worker v4.1.0 : nouveaux fichiers mis en cache.
- Les données et identifiants internes ne changent pas.

---

## V2.0 — Roadmap (en cours)

### ✅ Livré

#### GPS Transhumance
Mini-carte Leaflet intégrée dans la section Transhumance. Chaque mouvement enregistré avec un rucher d'origine géolocalisé apparaît sur la carte. Si la destination contient des coordonnées GPS (format `lat, lng`), une flèche pointillée relie les deux points. Les mouvements avec GPS affichent un badge dédié dans la liste.

#### Bouton GPS dans les fiches rucher
Bouton "📍 Ma position GPS actuelle" dans les formulaires de création et d'édition de rucher. Un tap capture la position via l'API Géolocalisation et remplit automatiquement les champs lat/lng, avec affichage de la précision en mètres. Les champs manuels restent disponibles en dessous pour correction si besoin.

#### Bouton GPS dans le formulaire de mouvement
Bouton "📍 GPS" dans le champ destination du formulaire de mouvement. Permet à l'apiculteur de capturer ses coordonnées exactes depuis le terrain sans saisie manuelle.

#### Service Worker mis à jour (v1.3.12)
Modules `mouvements.js`, `documents.js`, `admin-conformite.js` et `manifest.json` ajoutés au cache offline — ces fichiers n'étaient pas disponibles hors connexion.

---

### 🔜 À faire

#### Calcul automatique du délai de retrait AMM
Quand un traitement est saisi dans le module Sanitaire, l'app calcule et affiche automatiquement la date de fin de retrait selon le produit (ex : Apivar = 6–10 semaines, Api-Bioxal = 4 semaines). Une alerte visuelle indique si on est encore dans la période de retrait. Élimine le risque d'erreur de calcul manuel = miel non conforme.

**Fichiers concernés :** `sanitaire.js`, `index.html` (modal traitement)

#### Déclaration de mouvement DDPP auto-générée
Quand un mouvement de rucher est enregistré, un bouton "Générer la déclaration DDPP" produit un PDF pré-rempli avec les informations obligatoires (nom, NAPI, date, nb ruches, adresse d'origine, lieu de destination). Prêt à envoyer par email à la DDPP en 2 taps. Obligation légale actuellement ignorée par la quasi-totalité des apiculteurs.

**Fichiers concernés :** nouveau module `ddpp.js` ou extension de `mouvements.js`, génération PDF (jsPDF ou export HTML)

#### Météo locale par rucher
Afficher les prévisions météo à l'emplacement GPS exact de chaque rucher via une API météo (OpenMeteo, gratuite et sans clé). Conditions de visite, température, vent, précipitations sur 3 jours. Particulièrement utile à La Réunion où les microclimats varient fortement entre côte et hauts.

**Fichiers concernés :** nouveau module `meteo.js`, appel API dans `ruchers.js` ou fiche rucher

#### Notifications push locales
Alertes planifiées sur 3 cas précis : ouverture de la fenêtre de déclaration annuelle DDPP (1er septembre), périodes de comptage varroa selon le calendrier 974, rucher non visité depuis plus de X jours. Repose sur le Service Worker déjà en place — pas de serveur push requis pour démarrer avec des notifications locales.

**Fichiers concernés :** `sw.js`, nouveau module `notifications.js`

---

### ⏸ Écarté pour V2

- **Multi-utilisateurs** — reporté à V3
- **Comptage Varroa structuré** — reporté, logique sanitaire à affiner
- **Suivi du stock de médicaments** — reporté, logique sanitaire à affiner

---

## V1.3 — Livré

### Nouveautés

#### Nouveau modèle de visite
Le formulaire de visite est entièrement revu : une seule saisie par rucher (et non plus par ruche individuelle). Chaque visite enregistre la date, le rucher, la météo, la force de la colonie, le marquage physique, le nombre de ruches et de ruchettes, les interventions réalisées et les observations libres.

Les données par ruche (cadres couvain/réserve/vide, ponte/reine) sont supprimées — le marquage physique (pierre, bois) suffit à identifier chaque ruche sur le terrain.

#### Effectif pré-rempli
Le nombre de ruches est pré-rempli depuis la fiche du rucher. Le nombre de ruchettes est pré-rempli depuis la dernière visite enregistrée pour ce rucher, et reste modifiable via les boutons + / −.

#### Fiche rucher enrichie
Les fiches ruchers disposent désormais d'un champ "Nb ruchettes" (en plus du nombre de ruches existant).

#### Création de compte
L'écran de connexion propose un lien "Pas encore de compte ?" pour créer un compte Firebase directement dans l'app — utile pour l'ouverture à d'autres apiculteurs en phase bêta.

#### Indicateur de synchronisation
La barre du haut affiche l'heure de la dernière synchronisation avec Firebase ("✓ Sync à l'instant", "✓ Sync il y a 3 min"…) ainsi qu'un bouton 🔄 pour forcer une resynchronisation manuelle.

#### Photos Firebase Storage
Les photos de ruchers sont désormais compressées (Canvas API, cible ~2 Mo) et stockées dans Firebase Storage — plus de limitation localStorage.

#### Édition des traitements sanitaires
Les fiches de traitement sanitaire sont maintenant modifiables (comme les visites de journal).

#### Modal de confirmation personnalisé
Les suppressions utilisent un modal intégré à l'app plutôt que le `confirm()` natif du navigateur.

#### Données vierges par défaut
L'application démarre sans ruchers ni visites pré-chargés — chaque utilisateur part d'une base propre.

### Corrections

- Fix marquage : les descriptions en champ libre (pierre, bois…) n'étaient pas sauvegardées — corrigé.
- Fix scroll iOS : la bottom navigation ne masque plus le bas du contenu (padding-bottom augmenté).
- Fix app-container : masqué par défaut, affiché uniquement après connexion Firebase.

### Registre d'élevage

Les colonnes du registre sont mises à jour : suppression des colonnes Reine et Ruches individuelles, ajout des colonnes Marquage, Force, NbRuches et NbRuchettes.

### Stack technique

- Firebase Auth (email/password + création de compte)
- Cloud Firestore (offline persistence, sync temps réel)
- Firebase Storage (photos compressées)
- HTML / CSS / JS natif — aucun bundler
- Hébergement : GitHub Pages
