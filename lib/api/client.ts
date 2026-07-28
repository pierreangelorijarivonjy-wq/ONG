/**
 * lib/api/client.ts
 * ------------------
 * Client HTTP centralisé pour tous les appels vers le backend Express.
 *
 * Usage :
 *   import { apiClient } from "@/lib/api/client";
 *   const res = await apiClient.get<Member[]>("/members");
 *   const res = await apiClient.post<Member>("/members", membersData);
 */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://ong-tsinjoaina-backend.onrender.com";

// ─── Helpers Token ─────────────────────────────────────────────────────────────

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("tsinjo_token");
}

function setToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("tsinjo_token", token);
  }
}

function removeToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("tsinjo_token");
  }
}

// ─── Type de réponse API ───────────────────────────────────────────────────────

export interface ApiResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── Fonction de base ─────────────────────────────────────────────────────────

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<ApiResult<T>> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const json = await response.json();

    // Token expiré → déconnecter automatiquement
    if (response.status === 401) {
      removeToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("tsinjo_unauthorized"));
      }
    }

    return json as ApiResult<T>;
  } catch (err) {
    console.error("[apiClient] Erreur réseau :", err);
    return {
      success: false,
      error: "Erreur réseau. Vérifiez votre connexion internet.",
    };
  }
}

// ─── Client exporté ───────────────────────────────────────────────────────────

export const apiClient = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),

  // Helpers token
  setToken,
  getToken,
  removeToken,
};
