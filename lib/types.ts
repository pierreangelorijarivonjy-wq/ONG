export interface Formations {
  gestionSimplifiee: boolean;
  
  // Agroécologie
  eau: boolean;
  sol: boolean;
  vegetaux: boolean;
  agroecologie: boolean; // Validé si eau && sol && vegetaux
  
  productionSemences: boolean;
  
  // Nutrition
  alimentationSaine: boolean;
  eah: boolean;
  nutrition: boolean; // Validé si alimentationSaine && eah
  
  conservationProduits: boolean;
  transformationProduits: boolean;
  genre: boolean;
  epracc: boolean;
  
  autre: string; // Formation libre additionnelle
}

export interface Member {
  id: number;
  name: string;
  chefMenage: string;
  noMenage: string;
  groupName: string;
  groupCreationDate: string;
  village: string;
  fokontany: string;
  commune: string;
  age: number;
  sexe: "M" | "F";
  responsabilite: string; // Ex: Président(e), Trésorier(e), Secretaire, Simple membre, Conseiller, etc.
  reseau: string;
  formations: Formations;
  autonome: boolean; // Validé si toutes les formations obligatoires sont true
  created_by?: number;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: number;
}

export interface SolidariteGroup {
  name: string;
  village: string;
  fokontany: string;
  membersCount: number;
  femmesCount: number;
  hommesCount: number;
  menagesCount: number;
  created_by?: number;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: number;
}

export interface Network {
  name: string;
  gsMembers: string[]; // Noms des Groupes de Solidarité associés
  femmesCount: number;
  hommesCount: number;
  menagesCount: number;
  devActivity: boolean;
  plaidoyer: boolean;
  devPlan: boolean;
  autonome: boolean;
  created_by?: number;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: number;
}

export type RoleApplicatif = "ADMINISTRATEUR_SYSTEME" | "SAISIE" | "CONSULTATION" | "VALIDATION";
export type ActionPermission = "consulter" | "ajouter" | "modifier" | "supprimer" | "importer" | "exporter" | "imprimer" | "gerer_utilisateurs" | "gerer_parametres";

export interface User {
  id: number;
  nom: string;
  prenom: string;
  username: string;
  email: string;
  telephone: string;
  mot_de_passe: string;
  role_applicatif: RoleApplicatif;
  actif: boolean;
  fonction: string;
  commune: string;
  created_at: string;
  updated_at: string;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: number;
}

