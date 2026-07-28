/**
 * services/users.service.ts
 * -------------------------
 * Service CRUD pour les utilisateurs via API.
 */

import { User, CreateUserInput, ServiceResult } from "@/lib/types";
import { apiClient } from "@/lib/api/client";

export const usersService = {
  async getAll(): Promise<ServiceResult<User[]>> {
    const res = await apiClient.get<User[]>("/users");
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  async getDeleted(): Promise<ServiceResult<User[]>> {
    const res = await apiClient.get<User[]>("/users/deleted");
    return { data: res.data ?? [], error: res.error ?? null, success: res.success };
  },

  /** Non supporté en mode API — utiliser getAll() */
  getAllRaw(): User[] {
    console.warn("[usersService] getAllRaw() non supporté en mode API. Utilisez getAll().");
    return [];
  },

  async getById(id: number): Promise<ServiceResult<User>> {
    const res = await apiClient.get<User>(`/users/${id}`);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async create(input: CreateUserInput): Promise<ServiceResult<User>> {
    const res = await apiClient.post<User>("/users", input);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async update(user: User): Promise<ServiceResult<User>> {
    const res = await apiClient.put<User>(`/users/${user.id}`, user);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  async softDelete(id: number, _deletedBy?: number): Promise<ServiceResult<User>> {
    const res = await apiClient.delete(`/users/${id}`);
    return { data: null, error: res.error ?? null, success: res.success };
  },

  async restore(id: number): Promise<ServiceResult<User>> {
    const res = await apiClient.post(`/users/${id}/restore`, {});
    return { data: null, error: res.error ?? null, success: res.success };
  },

  async permanentDelete(id: number): Promise<ServiceResult<boolean>> {
    const res = await apiClient.delete(`/users/${id}/permanent`);
    return { data: res.success, error: res.error ?? null, success: res.success };
  },

  async toggleActif(id: number): Promise<ServiceResult<{ id: number; actif: boolean }>> {
    const res = await apiClient.patch<{ id: number; actif: boolean }>(`/users/${id}/toggle-actif`);
    return { data: res.data ?? null, error: res.error ?? null, success: res.success };
  },

  persistAll(_users: User[]): void {
    console.warn("[usersService] persistAll() non supporté en mode API.");
  },
};
