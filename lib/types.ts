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
}

export interface SolidariteGroup {
  name: string;
  village: string;
  fokontany: string;
  membersCount: number;
  femmesCount: number;
  hommesCount: number;
  menagesCount: number;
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
}
