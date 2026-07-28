/**
 * lib/api/config.ts
 * -----------------
 * Configuration centrale de l'API client.
 *
 * En phase locale (localStorage), ces valeurs ne sont pas encore utilisées.
 * Lors de la migration vers un backend réel, seul ce fichier doit changer.
 */

export const API_CONFIG = {
  /** URL de base de l'API REST */
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "https://ong-tsinjoaina-backend.onrender.com",

  /** Nom de l'application */
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Tsinjo Aina",

  /** Version de l'application */
  version: process.env.NEXT_PUBLIC_VERSION ?? "1.0.0",

  /** Environnement courant */
  env: process.env.NEXT_PUBLIC_ENV ?? "development",

  /** Délai maximum d'une requête (ms) */
  timeout: 30_000,

  /** Headers par défaut envoyés à chaque requête */
  defaultHeaders: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },

  /** Préfixe du token dans les headers */
  authHeaderPrefix: "Bearer",

  /** Clé localStorage pour le token d'accès */
  accessTokenKey: "tsinjo_access_token",

  /** Clé localStorage pour le refresh token */
  refreshTokenKey: "tsinjo_refresh_token",
} as const;

/**
 * Détermine si l'application utilise un vrai backend API.
 * Retourne false tant que NEXT_PUBLIC_API_URL n'est pas configuré.
 */
export function isApiEnabled(): boolean {
  return Boolean(API_CONFIG.baseUrl);
}

export type ApiConfig = typeof API_CONFIG;
