/**
 * services/members.service.ts
 * ---------------------------
 * Service CRUD pour les membres via l'API backend.
 * Remplace localStorage par des appels HTTP vers Express.
 * L'interface est identique — aucun Context ni page n'a besoin d'être modifié.
 */

import { Member, MemberSearchParams, ServiceResult } from "@/lib/types";
import { apiClient } from "@/lib/api/client";

function buildQuery(params: Record<string, unknown>): string {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  return q ? `?${q}` : "";
}

export const membersService = {
  /** Tous les membres actifs */
  async getAll(createdBy?: number): Promise<ServiceResult<Member[]>> {
    const qs = buildQuery({ created_by: createdBy });
    const res = await apiClient.get<Member[]>(`/members${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  /** Membres supprimés */
  async getDeleted(createdBy?: number): Promise<ServiceResult<Member[]>> {
    const qs = buildQuery({ created_by: createdBy });
    const res = await apiClient.get<Member[]>(`/members/deleted${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  /** Membre par ID */
  async getById(id: number): Promise<ServiceResult<Member>> {
    const res = await apiClient.get<Member>(`/members/${id}`);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  /** Créer un membre */
  async create(member: Member): Promise<ServiceResult<Member>> {
    const res = await apiClient.post<Member>("/members", member);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  /** Mettre à jour un membre */
  async update(member: Member): Promise<ServiceResult<Member>> {
    const res = await apiClient.put<Member>(`/members/${member.id}`, member);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  /** Suppression logique */
  async softDelete(id: number, _deletedBy?: number): Promise<ServiceResult<Member>> {
    const res = await apiClient.delete(`/members/${id}`);
    return { data: null, error: res.error ?? null, success: res.success };
  },

  /** Restaurer depuis la corbeille */
  async restore(id: number): Promise<ServiceResult<Member>> {
    const res = await apiClient.post(`/members/${id}/restore`, {});
    return { data: null, error: res.error ?? null, success: res.success };
  },

  /** Suppression définitive */
  async permanentDelete(id: number): Promise<ServiceResult<boolean>> {
    const res = await apiClient.delete(`/members/${id}/permanent`);
    return { data: res.success, error: res.error ?? null, success: res.success };
  },

  /** Recherche par critères */
  async search(params: MemberSearchParams): Promise<ServiceResult<Member[]>> {
    const qs = buildQuery({
      search: params.search,
      groupName: params.groupName,
      reseau: params.reseau,
      commune: params.commune,
      sexe: params.sexe,
      created_by: params.created_by,
    });
    const res = await apiClient.get<Member[]>(`/members${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  /** Import en lot — POST multiple membres */
  async importBatch(
    members: Member[],
    createdBy: number,
    replace: boolean,
    _existingAll: Member[]
  ): Promise<ServiceResult<Member[]>> {
    const res = await apiClient.post<Member[]>("/members/import", {
      members,
      createdBy,
      replace,
    });
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  /** Non supporté en mode API */
  persistAll(_members: Member[]): void {
    console.warn("[membersService] persistAll() non supporté en mode API.");
  },
};
