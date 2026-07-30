/**
 * lib/activityLogger.ts
 * ----------------------
 * Façade de compatibilité vers activityService (API backend).
 * Les anciens appels à logActivity(), getActivityLogs() et clearActivityLogs()
 * continuent de fonctionner mais passent désormais par l'API.
 *
 * NOTE : getActivityLogs() est devenu async — les composants qui l'utilisent
 * directement (dashboard, journal) ont été mis à jour pour utiliser useEffect.
 */

import { activityService } from "@/services/activity.service";

export interface ActivityLog {
  id: string;
  userId: number;
  userName: string;
  userRole: string;
  action: string;
  details: string;
  timestamp: string;
}

/**
 * Enregistre une action dans le journal via l'API backend.
 * @deprecated Préférer activityService.log() directement.
 */
export function logActivity(
  user: { id: number; nom: string; prenom: string; role_applicatif: string } | null,
  action: string,
  details: string
) {
  // Délégation asynchrone non bloquante
  activityService.log(user, action, details).catch((e) =>
    console.error("[activityLogger] logActivity failed", e)
  );
}

/**
 * Récupère les logs via l'API.
 * @deprecated Utiliser activityService.getAll() directement (async).
 */
export async function getActivityLogsAsync(): Promise<ActivityLog[]> {
  return activityService.getAll();
}

/**
 * Alias synchrone retournant un tableau vide — utilisé uniquement lors du
 * premier rendu pour éviter les erreurs de type. Appeler getActivityLogsAsync()
 * dans un useEffect pour les données réelles.
 * @deprecated
 */
export function getActivityLogs(): ActivityLog[] {
  console.warn(
    "[activityLogger] getActivityLogs() est synchrone et retourne []. " +
    "Utilisez getActivityLogsAsync() ou activityService.getAll() dans un useEffect."
  );
  return [];
}

/**
 * Vide le journal via l'API backend.
 * @deprecated Utiliser activityService.clear() directement.
 */
export async function clearActivityLogs() {
  await activityService.clear();
}
