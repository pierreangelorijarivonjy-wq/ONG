import { RoleApplicatif, ActionPermission, User } from "./types";

const ROLE_PERMISSIONS: Record<RoleApplicatif, ActionPermission[]> = {
  ADMINISTRATEUR_SYSTEME: [
    "consulter", "ajouter", "modifier", "supprimer", 
    "importer", "exporter", "imprimer", 
    "gerer_utilisateurs", "gerer_parametres"
  ],
  SAISIE: [
    "consulter", "ajouter", "modifier", "importer"
  ],
  VALIDATION: [
    "consulter", "modifier", "exporter", "imprimer", "supprimer"
  ],
  CONSULTATION: [
    "consulter", "imprimer"
  ]
};

export function hasPermission(user: User | null | undefined, action: ActionPermission): boolean {
  if (!user || !user.actif) return false;
  const permissions = ROLE_PERMISSIONS[user.role_applicatif] || [];
  return permissions.includes(action);
}

export function getRolePermissions(role: RoleApplicatif): ActionPermission[] {
  return ROLE_PERMISSIONS[role] || [];
}
