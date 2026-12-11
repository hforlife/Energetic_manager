/**
 * Catalogue des permissions : génération automatique du code
 * (module.action) et du libellé, sans saisie manuelle.
 *
 * L'administrateur choisit :
 *   Module  →  Incidents
 *   Action  →  Voir
 * Le code `incidents.view` et le libellé « Voir les incidents »
 * sont générés automatiquement.
 *
 * Le backend expose le même catalogue via GET /permissions/catalog ;
 * ce fichier contient une copie de secours si l'API est indisponible.
 */

export interface PermissionModule {
  code: string;
  label: string;
  singular: string;
  pluralArticle: string;
  singularArticle: string;
}

export interface PermissionAction {
  code: string;
  label: string;
  description?: string;
}

export interface PermissionCatalog {
  modules: PermissionModule[];
  actions: PermissionAction[];
}

export const FALLBACK_CATALOG: PermissionCatalog = {
  modules: [
    { code: 'dashboard', label: 'Tableau de bord', singular: 'tableau de bord', pluralArticle: 'le tableau de bord', singularArticle: 'le tableau de bord' },
    { code: 'users', label: 'Utilisateurs', singular: 'utilisateur', pluralArticle: 'les utilisateurs', singularArticle: 'un utilisateur' },
    { code: 'roles', label: 'Rôles', singular: 'rôle', pluralArticle: 'les rôles', singularArticle: 'un rôle' },
    { code: 'subscribers', label: 'Abonnés', singular: 'abonné', pluralArticle: 'les abonnés', singularArticle: 'un abonné' },
    { code: 'meters', label: 'Compteurs', singular: 'compteur', pluralArticle: 'les compteurs', singularArticle: 'un compteur' },
    { code: 'consumptions', label: 'Consommations', singular: 'consommation', pluralArticle: 'les consommations', singularArticle: 'une consommation' },
    { code: 'complaints', label: 'Réclamations', singular: 'réclamation', pluralArticle: 'les réclamations', singularArticle: 'une réclamation' },
    { code: 'incidents', label: 'Incidents', singular: 'incident', pluralArticle: 'les incidents', singularArticle: 'un incident' },
    { code: 'missions', label: 'Missions', singular: 'mission', pluralArticle: 'les missions', singularArticle: 'une mission' },
    { code: 'reports', label: 'Rapports', singular: 'rapport', pluralArticle: 'les rapports', singularArticle: 'un rapport' },
    { code: 'inspection', label: 'Inspections', singular: 'inspection', pluralArticle: 'les inspections', singularArticle: 'une inspection' },
    { code: 'audit', label: "Journal d'audit", singular: "journal d'audit", pluralArticle: "le journal d'audit", singularArticle: "le journal d'audit" },
    { code: 'settings', label: 'Paramètres', singular: 'paramètre', pluralArticle: 'les paramètres', singularArticle: 'un paramètre' },
    { code: 'statistics', label: 'Statistiques', singular: 'statistique', pluralArticle: 'les statistiques', singularArticle: 'une statistique' },
    { code: 'localisation', label: 'Localisation', singular: 'localisation', pluralArticle: 'la localisation', singularArticle: 'la localisation' },
    { code: 'installations', label: 'Installations', singular: 'installation', pluralArticle: 'les installations', singularArticle: 'une installation' },
    { code: 'notifications', label: 'Notifications', singular: 'notification', pluralArticle: 'les notifications', singularArticle: 'une notification' },
    { code: 'documents', label: 'Documents', singular: 'document', pluralArticle: 'les documents', singularArticle: 'un document' },
    { code: 'profile', label: 'Profil', singular: 'profil', pluralArticle: 'le profil', singularArticle: 'son profil' },
  ],
  actions: [
    { code: 'view', label: 'Voir', description: 'Consulter / lister les éléments' },
    { code: 'create', label: 'Créer', description: 'Créer un élément' },
    { code: 'edit', label: 'Modifier', description: 'Modifier un élément' },
    { code: 'delete', label: 'Supprimer', description: 'Supprimer un élément' },
    { code: 'manage', label: 'Gérer', description: 'Tous les droits (créer, modifier, supprimer)' },
    { code: 'export', label: 'Exporter', description: 'Exporter les données' },
  ],
};

/** Génère le code automatique : `incidents` + `view` → `incidents.view` */
export function generatePermissionCode(moduleCode: string, actionCode: string): string {
  const m = (moduleCode || '').trim().toLowerCase();
  const a = (actionCode || '').trim().toLowerCase();
  if (!m || !a) return '';
  return `${m}.${a}`;
}

/** Génère le libellé automatique : « Voir les incidents » */
export function generatePermissionName(
  catalog: PermissionCatalog,
  moduleCode: string,
  actionCode: string,
): string {
  const moduleDef = catalog.modules.find((m) => m.code === moduleCode);
  const action = catalog.actions.find((a) => a.code === actionCode);

  if (!moduleDef || !action) return '';

  if (moduleCode === 'profile' && actionCode === 'manage') {
    return 'Gérer son profil';
  }

  if (moduleCode === 'dashboard' && actionCode === 'view') {
    return 'Voir le tableau de bord';
  }

  switch (actionCode) {
    case 'view':
      return `Voir ${moduleDef.pluralArticle}`;
    case 'create':
      return `Créer ${moduleDef.singularArticle}`;
    case 'edit':
      return `Modifier ${moduleDef.singularArticle}`;
    case 'delete':
      return `Supprimer ${moduleDef.singularArticle}`;
    case 'manage':
      return `Gérer ${moduleDef.pluralArticle}`;
    case 'export':
      return `Exporter ${moduleDef.pluralArticle}`;
    default:
      return '';
  }
}

/** Découpe un code existant (`incidents.view`) en module + action */
export function parsePermissionCode(code: string): {
  module: string;
  action: string;
} {
  const parts = (code || '').split('.', 2);
  return {
    module: parts[0] ?? '',
    action: parts[1] ?? '',
  };
}

export const CUSTOM_VALUE = '__custom__';
