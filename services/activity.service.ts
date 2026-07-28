/**
 * services/activity.service.ts
 * ----------------------------
 * Journal d'activité via API backend.
 * POST /activity — log
 * GET  /activity — lecture
 */

import { ActivityLog } from "@/lib/activityLogger";
import { apiClient } from "@/lib/api/client";

// Types locaux pour la couche service (en attente d'intégration backend complète)
export interface ActivityUserContext {
  id: number;
  nom: string;
  prenom: string;
  role_applicatif: string;
}

export type ActivityAction = string;

export interface ActivityFilterParams {
  userId?: number;
  action?: ActivityAction;
  search?: string;
}

export const activityService = {
  /** Enregistre une action dans le journal via API */
  async log(user: ActivityUserContext | null, action: ActivityAction, details: string): Promise<void> {
    if (!user) return;
    try {
      await apiClient.post("/activity", {
        action,
        details,
        nom: user.nom,
        prenom: user.prenom,
      });
      // Déclencher l'événement pour les composants qui écoutent
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("tsinjo_activity_logged"));
      }
    } catch (error) {
      console.error("[ActivityService] Failed to log", error);
    }
  },

  /** Récupère les logs via API */
  async getAll(filters?: ActivityFilterParams): Promise<ActivityLog[]> {
    try {
      const params: Record<string, unknown> = {};
      if (filters?.userId) params.userId = filters.userId;
      if (filters?.action) params.action = filters.action;
      if (filters?.search) params.search = filters.search;

      const qs = Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
        .join("&");

      const res = await apiClient.get<ActivityLog[]>(`/activity${qs ? `?${qs}` : ""}`);
      return res.data ?? [];
    } catch (error) {
      console.error("[ActivityService] getAll failed", error);
      return [];
    }
  },

  /** Vider le journal (ADMIN) */
  async clear(): Promise<void> {
    await apiClient.delete("/activity");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("tsinjo_activity_logged"));
    }
  },

  async getByUser(userId: number): Promise<ActivityLog[]> {
    return activityService.getAll({ userId });
  },

  async getByAction(action: ActivityAction): Promise<ActivityLog[]> {
    return activityService.getAll({ action });
  },
};
