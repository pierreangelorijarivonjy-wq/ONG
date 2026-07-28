/**
 * services/auth.service.ts
 * ------------------------
 * Service d'authentification via l'API backend.
 * POST /auth/login  → JWT stocké dans localStorage
 * POST /auth/logout → supprime le token
 * GET  /auth/me     → profil utilisateur courant
 */

import { User } from "@/lib/types";
import { Session, LoginCredentials, LoginResult } from "@/lib/types/auth.types";
import { ServiceResult } from "@/lib/types/common.types";
import { apiClient } from "@/lib/api/client";

export const authService = {
  /** Connecte un utilisateur → reçoit JWT + profil */
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    try {
      const result = await apiClient.post<{ token: string; user: User }>(
        "/auth/login",
        {
          usernameOrEmail: credentials.usernameOrEmail,
          mot_de_passe: credentials.mot_de_passe,
        }
      );

      if (!result.success || !result.data) {
        return { success: false, error: result.error ?? "Erreur de connexion." };
      }

      // Stocker le token JWT
      apiClient.setToken(result.data.token);

      // Stocker le profil utilisateur
      if (typeof window !== "undefined") {
        localStorage.setItem("tsinjo_user", JSON.stringify(result.data.user));
      }

      const session: Session = {
        userId: result.data.user.id,
        username: result.data.user.username,
        role_applicatif: result.data.user.role_applicatif,
        loginAt: new Date().toISOString(),
      };

      return { success: true, session };
    } catch (error) {
      return { success: false, error: "Erreur réseau. Vérifiez votre connexion." };
    }
  },

  /** Déconnecte l'utilisateur */
  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout", {});
    } finally {
      apiClient.removeToken();
      if (typeof window !== "undefined") {
        localStorage.removeItem("tsinjo_user");
      }
    }
  },

  /** Récupère le profil depuis le cache localStorage */
  getSession(): User | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem("tsinjo_user");
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },

  /** Récupère le profil frais depuis l'API */
  async fetchMe(): Promise<ServiceResult<User>> {
    const result = await apiClient.get<User>("/auth/me");
    if (!result.success || !result.data) {
      return { success: false, data: null, error: result.error ?? "Impossible de récupérer le profil." };
    }
    // Mettre à jour le cache
    if (typeof window !== "undefined") {
      localStorage.setItem("tsinjo_user", JSON.stringify(result.data));
    }
    return { success: true, data: result.data, error: null };
  },

  saveSession(user: User): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("tsinjo_user", JSON.stringify(user));
    }
  },

  clearSession(): void {
    apiClient.removeToken();
    if (typeof window !== "undefined") {
      localStorage.removeItem("tsinjo_user");
    }
  },

  async refreshToken(): Promise<ServiceResult<string>> {
    return { data: null, error: "Non implémenté.", success: false };
  },
};
