import { Formations } from "./types";

export function checkAgroecology(f: { eau: boolean; sol: boolean; vegetaux: boolean }): boolean {
  return f.eau && f.sol && f.vegetaux;
}

export function checkNutrition(f: { alimentationSaine: boolean; eah: boolean }): boolean {
  return f.alimentationSaine && f.eah;
}

export function checkAutonomy(f: {
  gestionSimplifiee: boolean;
  eau: boolean;
  sol: boolean;
  vegetaux: boolean;
  productionSemences: boolean;
  alimentationSaine: boolean;
  eah: boolean;
  conservationProduits: boolean;
  transformationProduits: boolean;
  genre: boolean;
  epracc: boolean;
}): boolean {
  return (
    f.gestionSimplifiee &&
    checkAgroecology(f) &&
    f.productionSemences &&
    checkNutrition(f) &&
    f.conservationProduits &&
    f.transformationProduits &&
    f.genre &&
    f.epracc
  );
}

export function computeFormations(f: Omit<Formations, "agroecologie" | "nutrition">): Formations {
  const agroecologie = checkAgroecology(f);
  const nutrition = checkNutrition(f);
  return {
    ...f,
    agroecologie,
    nutrition,
  };
}
