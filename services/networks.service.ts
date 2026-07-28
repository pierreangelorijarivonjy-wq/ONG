/**
 * services/networks.service.ts
 * ----------------------------
 * Service CRUD pour les Réseaux de Solidarité via API.
 */

import { Network, NetworkSearchParams, ServiceResult } from "@/lib/types";
import { apiClient } from "@/lib/api/client";

function buildQuery(params: Record<string, unknown>): string {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  return q ? `?${q}` : "";
}

export const networksService = {
  async getAll(createdBy?: number): Promise<ServiceResult<Network[]>> {
    const qs = buildQuery({ created_by: createdBy });
    const res = await apiClient.get<Network[]>(`/networks${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  async getDeleted(createdBy?: number): Promise<ServiceResult<Network[]>> {
    const qs = buildQuery({ created_by: createdBy });
    const res = await apiClient.get<Network[]>(`/networks/deleted${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  async getByName(name: string): Promise<ServiceResult<Network>> {
    const qs = buildQuery({ search: name });
    const res = await apiClient.get<Network[]>(`/networks${qs}`);
    const found = res.data?.find((n) => n.name === name) ?? null;
    return { data: found, error: found ? null : "Réseau introuvable.", success: !!found };
  },

  async create(network: Network): Promise<ServiceResult<Network>> {
    const res = await apiClient.post<Network>("/networks", network);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async update(_oldName: string, network: Network): Promise<ServiceResult<Network>> {
    const res = await apiClient.put<Network>(`/networks/${network.id}`, network);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async softDelete(name: string, _deletedBy?: number): Promise<ServiceResult<Network>> {
    const found = await networksService.getByName(name);
    if (!found.data?.id) return { data: null, error: "Réseau introuvable.", success: false };
    const res = await apiClient.delete(`/networks/${found.data.id}`);
    return { data: null, error: res.error ?? null, success: res.success };
  },

  async restore(name: string): Promise<ServiceResult<Network>> {
    const found = await networksService.getByName(name);
    if (!found.data?.id) return { data: null, error: "Réseau introuvable.", success: false };
    const res = await apiClient.post(`/networks/${found.data.id}/restore`, {});
    return { data: null, error: res.error ?? null, success: res.success };
  },

  async permanentDelete(name: string): Promise<ServiceResult<boolean>> {
    const found = await networksService.getByName(name);
    if (!found.data?.id) return { data: false, error: "Réseau introuvable.", success: false };
    const res = await apiClient.delete(`/networks/${found.data.id}/permanent`);
    return { data: res.success, error: res.error ?? null, success: res.success };
  },

  async search(params: NetworkSearchParams): Promise<ServiceResult<Network[]>> {
    const qs = buildQuery({
      search: params.search,
      autonome: params.autonome,
      created_by: params.created_by,
    });
    const res = await apiClient.get<Network[]>(`/networks${qs}`);
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  persistAll(_networks: Network[]): void {
    console.warn("[networksService] persistAll() non supporté en mode API.");
  },
};
