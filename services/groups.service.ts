/**
 * services/groups.service.ts
 * --------------------------
 * Service CRUD pour les Groupes de Solidarité via API.
 */

import { SolidariteGroup, GroupSearchParams, ServiceResult } from "@/lib/types";
import { apiClient } from "@/lib/api/client";

function buildQuery(params: Record<string, unknown>): string {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  return q ? `?${q}` : "";
}

export const groupsService = {
  async getAll(createdBy?: number): Promise<ServiceResult<SolidariteGroup[]>> {
    const qs = buildQuery({ created_by: createdBy });
    const res = await apiClient.get<SolidariteGroup[]>(`/groups${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  async getDeleted(createdBy?: number): Promise<ServiceResult<SolidariteGroup[]>> {
    const qs = buildQuery({ created_by: createdBy });
    const res = await apiClient.get<SolidariteGroup[]>(`/groups/deleted${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  async getByName(name: string): Promise<ServiceResult<SolidariteGroup>> {
    // Recherche par nom via le filtre search
    const qs = buildQuery({ search: name });
    const res = await apiClient.get<SolidariteGroup[]>(`/groups${qs}`);
    const found = res.data?.find((g) => g.name === name) ?? null;
    return { data: found, error: found ? null : "Groupe introuvable.", success: !!found };
  },

  async create(group: SolidariteGroup): Promise<ServiceResult<SolidariteGroup>> {
    const res = await apiClient.post<SolidariteGroup>("/groups", group);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async update(_oldName: string, group: SolidariteGroup): Promise<ServiceResult<SolidariteGroup>> {
    const res = await apiClient.put<SolidariteGroup>(`/groups/${group.id}`, group);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async softDelete(name: string, _deletedBy?: number): Promise<ServiceResult<SolidariteGroup>> {
    // Résoudre l'ID depuis le nom
    const found = await groupsService.getByName(name);
    if (!found.data?.id) return { data: null, error: "Groupe introuvable.", success: false };
    const res = await apiClient.delete(`/groups/${found.data.id}`);
    return { data: null, error: res.error ?? null, success: res.success };
  },

  async restore(name: string): Promise<ServiceResult<SolidariteGroup>> {
    const found = await groupsService.getByName(name);
    if (!found.data?.id) return { data: null, error: "Groupe introuvable.", success: false };
    const res = await apiClient.post(`/groups/${found.data.id}/restore`, {});
    return { data: null, error: res.error ?? null, success: res.success };
  },

  async permanentDelete(name: string): Promise<ServiceResult<boolean>> {
    const found = await groupsService.getByName(name);
    if (!found.data?.id) return { data: false, error: "Groupe introuvable.", success: false };
    const res = await apiClient.delete(`/groups/${found.data.id}/permanent`);
    return { data: res.success, error: res.error ?? null, success: res.success };
  },

  async search(params: GroupSearchParams): Promise<ServiceResult<SolidariteGroup[]>> {
    const qs = buildQuery({
      search: params.search,
      village: params.village,
      fokontany: params.fokontany,
      created_by: params.created_by,
    });
    const res = await apiClient.get<SolidariteGroup[]>(`/groups${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  persistAll(_groups: SolidariteGroup[]): void {
    console.warn("[groupsService] persistAll() non supporté en mode API.");
  },
};
