/**
 * services/trash.service.ts
 * -------------------------
 * Service corbeille centralisée via API.
 * Le backend fait l'UNION SQL des 4 tables.
 */

import { TrashItem, TrashSummary } from "@/lib/types";
import { apiClient } from "@/lib/api/client";

export const trashService = {
  /** Retourne tous les éléments dans la corbeille */
  async getAll(createdBy?: number): Promise<TrashItem[]> {
    const qs = createdBy ? `?created_by=${createdBy}` : "";
    const res = await apiClient.get<TrashItem[]>(`/trash${qs}`);
    return res.data ?? [];
  },

  /** Résumé du nombre d'éléments dans la corbeille */
  async getSummary(): Promise<TrashSummary> {
    const res = await apiClient.get<TrashSummary>("/trash/summary");
    return res.data ?? { totalItems: 0, members: 0, groups: 0, networks: 0, users: 0 };
  },

  /** Restaure un élément selon son type */
  async restore(type: string, id: string | number) {
    return apiClient.post(`/trash/${type}/${id}/restore`, {});
  },

  /** Supprime définitivement un élément selon son type */
  async permanentDelete(type: string, id: string | number) {
    return apiClient.delete(`/trash/${type}/${id}`);
  },

  /** Vide toute la corbeille */
  async emptyAll(): Promise<void> {
    await apiClient.delete("/trash/empty");
  },
};
