# Guide d'administration — EDM

Guide d'utilisation de la plateforme EDM (application web interne, réservée au personnel EDM).

> Les abonnés / clients n'ont **jamais** accès à cette application. Ils disposeront d'une application mobile dédiée (à venir).

---

## 1. Connexion

1. Ouvrez l'URL fournie par l'administrateur (ex. `http://localhost:3000`).
2. Saisissez votre **adresse email professionnelle** et votre **mot de passe**.
3. Cliquez sur **Se connecter**.

À la connexion, vous êtes redirigé vers votre page d'accueil selon votre rôle.
`Mot de passe oublié` → saisissez votre email, un lien de réinitialisation vous est envoyé.

**Important :** la session se ferme automatiquement si vous restez inactif. Déconnectez-vous via l'icône utilisateur en haut à droite pour toute utilisation partagée d'un poste.

### Comptes de démonstration (développement uniquement)

| Email | Rôle |
|---|---|
| `admin@example.com` | Administrateur |
| `superviseur@example.com` | Superviseur Régional |
| `technicien@example.com` | Technicien Terrain |
| `controleur@example.com` | Agent de Contrôle |
| `commercial@example.com` | Agent Commercial |

(mot de passe : `password`)

---

## 2. Rôles et périmètres

Chaque utilisateur est rattaché à **un rôle** qui détermine les menus visibles et les actions possibles.

| Rôle | Missions principales | Menus accessibles |
|---|---|---|
| **Administrateur** | Gérer tout le système : utilisateurs, rôles, paramètres, tous les modules | Tout (dont Tableau de bord, Consommations, Statistiques, Journal d'audit, Utilisateurs) |
| **Superviseur Régional** | Pilotage et validation : rapports, incidents, missions, inspections, réclamations | Rapports, Incidents, Missions, Inspections, Réclamations, Abonnés, Compteurs, Installations, Localisation, Notifications, Documents, Paramètres |
| **Technicien Terrain** | Interventions terrain et relèves | Abonnés, Compteurs, Incidents, Missions, Inspections, Localisation, Installations, Notifications, Paramètres |
| **Agent de Contrôle** | Contrôle et validation des données | Abonnés, Compteurs, Réclamations, Incidents, Inspections, Localisation, Notifications, Paramètres |
| **Agent Commercial** | Gestion des abonnés et service client | Abonnés, Réclamations, Localisation, Notifications, Paramètres |

> **Paramètres** est visible par tous les rôles : chaque agent y gère son profil et ses préférences.
> Seuls les onglets **Système** et **Rôles** (configuration de la plateforme et gestion des droits) sont réservés aux administrateurs.
>
> Les rôles listés ci-dessus sont fournis au démarrage. L'administrateur peut en créer d'autres depuis **Paramètres → Rôles** et cocher leurs droits d'accès (*Voir les incidents*, *Ajouter un abonné*, *Modifier un abonné*, *Supprimer un abonné*, ...).

Si un menu est invisible pour vous, c'est que votre rôle n'y a pas accès. Un accès direct par URL est bloqué.

---

## 3. Les écrans de gestion (principes communs)

La plupart des modules (Abonnés, Compteurs, Missions, etc.) fonctionnent de la même façon :

- **Liste / tableau** : visualisez toutes les fiches, avec **recherche** et **filtres** en haut.
- **Nouveau / Modifier** : bouton principal (`Nouveau compteur`, `Nouvelle mission`…) pour créer ; icône crayon ✏️ pour modifier.
- **Supprimer** : icône poubelle 🗑️ — toujours confirmée par une boîte de dialogue avant validation.
- **Icône document 📄 ( « Générer le rapport PDF » )** : crée instantanément un PDF de la fiche et **l'enregistre automatiquement dans Documents** (voir § 6).

Règle générale : chaque action se termine par **Enregistrer** ; les champs obligatoires sont marqués `*`.

---

## 4. Parcours par module

### Pilotage
- **Tableau de bord** (admin) : vue d'ensemble chiffrée de l'activité.
- **Statistiques** (admin) : graphiques et indicateurs de performance (consommations, incidents, missions…).
- **Rapports / Journal d'audit** (admin) : rapports officiels ; le journal trace qui a fait quoi et quand.

### Territoire
- **Localisation** : référentiel **géographique** (régions, localités, quartiers) utilisé partout ailleurs. Ce n'est pas l'adresse des abonnés.
- **Abonnés** : fiches des abonnés (identité, type particulier/entreprise, coordonnées, statut du compte, adresse).
- **Installations** : branchements existants (type, connexion, puissance souscrite, statut), rattachés à un abonné.

### Réseau
- **Compteurs** : parc des compteurs (numéro, type, marque, modèle, puissance, statut, index initial).
- **Consommations** (admin) : relevés et historique des consommations.
- **Incidents** : signalements (panne, coup de foudre, fraude…) avec déclarant, priorité, statut et historique de traitement.

### Travaux
- **Missions** : ordres de travail attribués à des agents (superviseur, dates, priorité, statut). Le statut se change directement dans la liste.
- **Inspections** : contrôles techniques réalisés sur le terrain (résultat, conformité, points de contrôle, incidents constatés).

### Service
- **Réclamations** : demandes clients (catégorie, canal, priorité, statut, agent traitant).
- **Notifications** : alertes destinées aux équipes (ex. incident signalé).

### Administration
- **Utilisateurs** (admin) : gestion des comptes du personnel (création, rôle, statut actif/inactif).
- **Documents** : contient **tous** les fichiers (PDF générés, pièces jointes) avec possibilité de téléchargement.
- **Paramètres** : profil personnel, préférences d'affichage et de notification, configuration de la plateforme (admin). Voir § 5.5.

---

## 5. Tâches d'administration courantes

### 5.1 Créer un utilisateur
1. Menu **Utilisateurs** → **Nouvel utilisateur**.
2. Renseignez : nom, prénom, **code employé**, **email**, **rôle** (définit ses droits).
3. Choisissez un statut **Actif** (ou Inactif pour désactiver le compte sans le supprimer).
4. **Enregistrer** : le mot de passe initial est à fournir par l'administrateur, l'utilisateur pourra le changer via « Mot de passe oublié ».

### 5.2 Attacher / changer le rôle d'un utilisateur
1. **Utilisateurs** → icône crayon sur le compte concerné.
2. Changez le **rôle**, puis **Enregistrer**. Les menus de l'utilisateur s'ajustent immédiatement (il doit se reconnecter pour rafraîchir).

### 5.3 Générer un rapport PDF (fiche d'une entité)
Disponible sur : Abonnés, Compteurs, Installations, Missions, Rapports, Réclamations, Incidents, Inspections.
1. Ouvrez le module concerné.
2. Cliquez sur l'icône 📄 de la ligne souhaitée (« Générer le rapport PDF »).
3. Le PDF est généré et téléchargé sur votre ordinateur.
4. Le PDF est téléchargé sur votre ordinateur et **archivé automatiquement** dans **Documents** (avec la date, l'auteur et le numéro de l'entité).

### 5.4 Suivre la vie d'un dossier (mission, incident, réclamation)
1. Ouvrez le module (Missions, Incidents, Réclamations).
2. Utilisez le **menu déroulant de statut** dans le tableau pour faire évoluer le dossier (ex. EN ATTENTE → EN COURS → TERMINÉ).
3. Le changement est enregistré immédiatement et **traçé** (historique / journal d'audit).

### 5.5 Paramètres (profil, préférences, configuration)

Menu **Paramètres** (section *Système*). La page compte **quatre onglets** :

| Onglet | Accès | Contenu |
|---|---|---|
| **Profil** | tous les agents | informations personnelles + mot de passe |
| **Préférences** | tous les agents | affichage de l'interface + canaux de notification |
| **Système** | administrateurs uniquement | configuration de la plateforme |
| **Rôles** | administrateurs uniquement | création des rôles et choix de leurs droits d'accès |

#### Onglet « Profil » — tous les agents

**Informations personnelles**
1. Renseignez prénom, nom, email et téléphone.
2. **Enregistrer**. Le nom affiché dans la barre supérieure est mis à jour immédiatement.
3. Le **matricule**, le **rôle** et le **statut** du compte ne sont pas modifiables ici : ils relèvent de l'administrateur (menu *Utilisateurs*).

**Mot de passe**
1. Saisissez le **mot de passe actuel**, le **nouveau mot de passe** et sa **confirmation**.
2. **Modifier le mot de passe**.

> ⚠️ Le changement de mot de passe **ferme toutes vos sessions actives** (y compris la session courante) : l'application vous ramène à l'écran de connexion. Reconnectez-vous avec le nouveau mot de passe.

#### Onglet « Préférences » — tous les agents

**Affichage de l'interface**

| Préférence | Choix | Effet |
|---|---|---|
| Thème de l'interface | Clair / Sombre / Système | Appliqué immédiatement, puis conservé pour vos prochaines sessions |
| Densité d'affichage | Confortable / Compacte | Change la compacité des tableaux et des cartes dans toute l'application |
| Format de date | JJ/MM/AAAA / AAAA-MM-JJ / MM/JJ/AAAA | Format de toutes les dates affichées (consommations, incidents, rapports…) |

**Notifications** : quatre interrupteurs — *Notifications dans l'application*, *par email*, *par SMS*, *push*. Un canal désactivé n'est plus utilisé pour vous notifier ; l'application continue de fonctionner normalement.

- **Enregistrer** : conserve vos choix sur votre compte.
- **Réinitialiser** : revient aux valeurs par défaut (demande confirmation).
- La préférence **Format de date** peut rester sur *Paramètre système* : elle suit alors le format défini par l'administrateur dans l'onglet *Système*.

#### Onglet « Système » — administrateurs uniquement

Configuration de la plateforme, regroupée par thème :

| Groupe | Paramètre | Effet |
|---|---|---|
| **Général** | Nom de l'application | Affiché dans le logo, la barre supérieure et l'onglet du navigateur |
| | Format de date par défaut | Format utilisé par les agents n'ayant pas défini de préférence personnelle |
| **Organisation** | Nom de l'organisme | Affiché dans l'interface et sur les documents générés |
| | Email / Téléphone / Adresse de contact | Coordonnées affichées dans la fenêtre « Contact » (icône `?` de la barre supérieure) |
| **Consommation** | Prix unitaire par kWh | Tarif de référence de la colonne « Montant estimé » des consommations |
| | Seuil d'alerte de consommation | Valeur pré-remplie à la création d'une alerte de consommation |
| **Sécurité** | Longueur minimale du mot de passe | Nombre minimal de caractères exigé pour un mot de passe |
| **Notifications** | Canal de notification par défaut | Canal proposé lors de la création d'une notification |

- **Enregistrer** : applique les valeurs ; le nom de l'application et les coordonnées sont rafraîchis immédiatement dans l'interface.
- **Réinitialiser** : restaure les valeurs par défaut (demande confirmation).

> Les modifications de configuration sont réservées au rôle **Administrateur** : les autres rôles ne voient pas cet onglet et ne peuvent pas y accéder directement par URL.

#### Onglet « Rôles » — administrateurs uniquement

Permet de créer des rôles sur mesure et de définir précisément ce qu'ils peuvent faire.

1. Renseignez le **nom** du rôle (ex. « Ingénieur ») et une **description** courte.
2. Dans la liste **Droits d'accès**, cochez les actions autorisées : *Voir les incidents*, *Ajouter un abonné*, *Modifier un abonné*, *Supprimer un abonné*, *Exporter les rapports*... Les droits sont regroupés par domaine et affichés en clair, sans code technique.
3. **Créer le rôle**. Les utilisateurs auxquels ce rôle est ensuite attribué (menu *Utilisateurs*) héritent immédiatement de ces droits.
4. Pour ajuster un rôle existant : icône crayon ✏️, cochez ou décochez les droits, puis **Enregistrer**.

- **Rechercher** : filtre les rôles par nom ou description.
- **Supprimer** : possible uniquement si aucun utilisateur ne possède encore ce rôle.

> ⚠️ Un rôle sans aucun droit coché ne donne accès à aucune page. Cochez au minimum les droits de consultation nécessaires.

---

## 6. Les Documents

Le menu **Documents** centralise :
- les **PDF générés automatiquement** depuis les fiches (missions, compteurs, rapports, installations, abonnés, réclamations, incidents, inspections) : entité d'origine, type, taille, auteur et date ;
- les **pièces importées manuellement** (contrats, factures, certificats, scans) via **Importer un document**.

Pour ouvrir un document : cliquez sur son icône de téléchargement.

Chaque nouvelle génération crée une **nouvelle ligne** : l'historique des versions est conservé.

> Astuce : pour retrouver un rapport d'une mission, filtrez par type `RAPPORT` ou par l'étiquette de l'entité.

---

## 7. Bonnes pratiques

- Ne partagez **jamais** votre mot de passe ; utilisez des **mots de passe forts**.
- Vérifiez toujours les données avant de **supprimer** (suppression définitive, sans retour).
- Les modifications importantes sont **journalisées** : contrôlez régulièrement le Journal d'audit.
- En cas de doute sur un droit d'accès, contactez l'**administrateur** de la plateforme.