export interface ActivityLog {
  id: string;
  userId: number;
  userName: string;
  userRole: string;
  action: string;
  details: string;
  timestamp: string;
}

export function logActivity(
  user: { id: number; nom: string; prenom: string; role_applicatif: string } | null,
  action: string,
  details: string
) {
  if (!user) return;
  try {
    const logsJson = localStorage.getItem("tsinjo_activity_logs");
    const logs: ActivityLog[] = logsJson ? JSON.parse(logsJson) : [];
    const newLog: ActivityLog = {
      id: Math.random().toString(36).substring(2, 9),
      userId: user.id,
      userName: `${user.prenom} ${user.nom}`,
      userRole: user.role_applicatif,
      action,
      details,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem("tsinjo_activity_logs", JSON.stringify([newLog, ...logs].slice(0, 1000)));
    window.dispatchEvent(new Event("tsinjo_activity_logged"));
  } catch (e) {
    console.error("Failed to log activity", e);
  }
}

export function getActivityLogs(): ActivityLog[] {
  if (typeof window === "undefined") return [];
  try {
    const logsJson = localStorage.getItem("tsinjo_activity_logs");
    return logsJson ? JSON.parse(logsJson) : [];
  } catch (e) {
    console.error("Failed to get activity logs", e);
    return [];
  }
}

export function clearActivityLogs() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("tsinjo_activity_logs");
    window.dispatchEvent(new Event("tsinjo_activity_logged"));
  } catch (e) {
    console.error("Failed to clear activity logs", e);
  }
}
