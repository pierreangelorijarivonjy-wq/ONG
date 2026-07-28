/**
 * services/reports.service.ts
 * ---------------------------
 * Service pour la génération de rapports et statistiques.
 * Actuellement : calcul côté client. Futur : appel API GET /reports.
 */

import { Member, SolidariteGroup, Network, ReportStats, ReportFilter, FormationsStats, ServiceResult } from "@/lib/types";
import { toServiceError } from "@/lib/errors";

export const reportsService = {
  /** Calcule les statistiques globales à partir des données en mémoire */
  getStats(
    members: Member[],
    groups: SolidariteGroup[],
    networks: Network[],
    filter?: ReportFilter
  ): ServiceResult<ReportStats> {
    try {
      let filteredMembers = members;
      if (filter?.commune) filteredMembers = filteredMembers.filter((m) => m.commune === filter.commune);
      if (filter?.fokontany) filteredMembers = filteredMembers.filter((m) => m.fokontany === filter.fokontany);
      if (filter?.reseau) filteredMembers = filteredMembers.filter((m) => m.reseau === filter.reseau);
      if (filter?.groupName) filteredMembers = filteredMembers.filter((m) => m.groupName === filter.groupName);
      if (filter?.sexe) filteredMembers = filteredMembers.filter((m) => m.sexe === filter.sexe);
      if (filter?.autonome !== undefined) filteredMembers = filteredMembers.filter((m) => m.autonome === filter.autonome);

      const formationsStats: FormationsStats = {
        gestionSimplifiee: filteredMembers.filter((m) => m.formations.gestionSimplifiee).length,
        eau: filteredMembers.filter((m) => m.formations.eau).length,
        sol: filteredMembers.filter((m) => m.formations.sol).length,
        vegetaux: filteredMembers.filter((m) => m.formations.vegetaux).length,
        agroecologie: filteredMembers.filter((m) => m.formations.agroecologie).length,
        productionSemences: filteredMembers.filter((m) => m.formations.productionSemences).length,
        alimentationSaine: filteredMembers.filter((m) => m.formations.alimentationSaine).length,
        eah: filteredMembers.filter((m) => m.formations.eah).length,
        nutrition: filteredMembers.filter((m) => m.formations.nutrition).length,
        conservationProduits: filteredMembers.filter((m) => m.formations.conservationProduits).length,
        transformationProduits: filteredMembers.filter((m) => m.formations.transformationProduits).length,
        genre: filteredMembers.filter((m) => m.formations.genre).length,
        epracc: filteredMembers.filter((m) => m.formations.epracc).length,
      };

      const data: ReportStats = {
        totalMembers: filteredMembers.length,
        totalGroups: groups.filter((g) => !g.deleted).length,
        totalNetworks: networks.filter((n) => !n.deleted).length,
        membresAutonomes: filteredMembers.filter((m) => m.autonome).length,
        membresNonAutonomes: filteredMembers.filter((m) => !m.autonome).length,
        totalFemmes: filteredMembers.filter((m) => m.sexe === "F").length,
        totalHommes: filteredMembers.filter((m) => m.sexe === "M").length,
        totalMenages: new Set(filteredMembers.map((m) => m.noMenage)).size,
        reseauxAutonomes: networks.filter((n) => !n.deleted && n.autonome).length,
        formationsStats,
      };
      return { data, error: null, success: true };
    } catch (error) { return toServiceError(error); }
  },
};
