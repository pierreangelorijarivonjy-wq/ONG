import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, AlertTriangle, X, Info } from "lucide-react";
import { activityService } from "@/services/activity.service";
import { ActivityLog } from "@/lib/activityLogger";

// Adapter un ActivityLog en notification affichable
function toNotif(log: ActivityLog) {
  const type = log.action.includes("Suppression")
    ? "error"
    : log.action.includes("Création") || log.action.includes("Import") || log.action.includes("Restauration")
    ? "success"
    : log.action.includes("Erreur")
    ? "warning"
    : "info";

  const link =
    log.action.includes("membre")
      ? "/membres"
      : log.action.includes("groupe")
      ? "/groupes"
      : log.action.includes("réseau")
      ? "/reseaux"
      : log.action.includes("Import")
      ? "/import"
      : "/journal";

  return {
    id: log.id,
    title: log.action,
    message: log.details,
    time: new Date(log.timestamp).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    type,
    dateGroup: isToday(log.timestamp) ? "Aujourd'hui" : "Récent",
    link,
  };
}

function isToday(ts: string): boolean {
  const d = new Date(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export default function NotificationsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasRead, setHasRead] = useState(false);
  const [notifications, setNotifications] = useState<ReturnType<typeof toNotif>[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  // Charger les 10 dernières activités comme notifications
  const loadNotifications = async () => {
    try {
      const logs = await activityService.getAll();
      setNotifications(logs.slice(0, 10).map(toNotif));
    } catch {
      // silently fail — pas critique pour l'UX
    }
  };

  useEffect(() => {
    loadNotifications();
    window.addEventListener("tsinjo_activity_logged", loadNotifications);
    return () => window.removeEventListener("tsinjo_activity_logged", loadNotifications);
  }, []);

  const unreadCount = hasRead ? 0 : notifications.length;

  // Toggle du panneau
  const togglePanel = () => {
    if (!isOpen) {
      setHasRead(true);
    }
    setIsOpen(!isOpen);
  };

  // Fermeture lors du clic à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Fermeture via la touche Échap (ESC)
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const clearAll = () => {
    setNotifications([]);
    setHasRead(true);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle2 size={16} style={{ color: "var(--success)" }} />;
      case "error": return <X size={16} style={{ color: "var(--danger)" }} />;
      case "warning": return <AlertTriangle size={16} style={{ color: "var(--warning)" }} />;
      case "info": default: return <Info size={16} style={{ color: "var(--primary)" }} />;
    }
  };

  const groupedNotifications = notifications.reduce((acc, notif) => {
    if (!acc[notif.dateGroup]) acc[notif.dateGroup] = [];
    acc[notif.dateGroup].push(notif);
    return acc;
  }, {} as Record<string, typeof notifications>);

  return (
    <div style={{ position: "relative" }} ref={panelRef}>
      {/* Bouton de la cloche */}
      <button
        onClick={togglePanel}
        style={{ position: "relative", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span style={{
            position: "absolute", top: "-4px", right: "-4px", background: "var(--danger)", color: "var(--text-on-primary)",
            fontSize: "0.65rem", fontWeight: "bold", width: "16px", height: "16px", display: "grid", placeItems: "center", borderRadius: "50%"
          }}>
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      
      {/* Panneau de notifications avec animation inline */}
      <div style={{
        position: "absolute", top: "calc(100% + 16px)", right: "-12px", width: "360px",
        background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg, 8px)",
        boxShadow: "var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1))", overflow: "hidden", zIndex: 100,
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? "scale(1)" : "scale(0.96)",
        pointerEvents: isOpen ? "auto" : "none",
        transition: "opacity 150ms ease-out, transform 150ms ease-out",
        transformOrigin: "top right",
        display: "flex", flexDirection: "column",
        maxHeight: "80vh",
      }}>
        {/* En-tête */}
        <div style={{ padding: "16px", borderBottom: "1px solid var(--border)", background: "var(--background)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: 600 }}>Activité récente</h4>
          {notifications.length > 0 && (
            <button onClick={clearAll} style={{
              background: "none", border: "none", color: "var(--text-muted)", fontSize: "0.8rem", cursor: "pointer", padding: "4px 8px", borderRadius: "4px"
            }} className="hoverable-btn">
              Fermer
            </button>
          )}
        </div>

        {/* Contenu - Liste des notifications ou État vide */}
        <div style={{ overflowY: "auto", flex: 1 }}>
          {notifications.length === 0 ? (
            <div style={{ padding: "40px 24px", textAlign: "center", color: "var(--text-muted)" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "12px", opacity: 0.5 }}>
                <Bell size={40} />
              </div>
              <p style={{ margin: 0, fontWeight: 500, color: "var(--text-main)" }}>Aucune activité</p>
              <p style={{ margin: "4px 0 0", fontSize: "0.9rem" }}>Vous êtes à jour.</p>
            </div>
          ) : (
            Object.entries(groupedNotifications).map(([dateGroup, items]) => (
              <div key={dateGroup}>
                <div style={{
                  padding: "8px 16px", background: "var(--sidebar-bg)",
                  fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px"
                }}>
                  {dateGroup}
                </div>
                {items.map((notif) => (
                  <Link 
                    href={notif.link} 
                    key={notif.id}
                    onClick={() => setIsOpen(false)}
                    style={{
                      display: "flex", gap: "12px", padding: "16px", borderBottom: "1px solid var(--border)", textDecoration: "none", color: "inherit", transition: "background 0.2s"
                    }}
                    className="notification-item"
                  >
                    <div style={{ paddingTop: "2px" }}>
                      {getIcon(notif.type)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
                        {notif.title}
                      </div>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "8px" }}>
                        {notif.message.length > 60 ? notif.message.slice(0, 60) + "…" : notif.message}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", opacity: 0.8 }}>
                        {notif.time}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div style={{ padding: "12px", borderTop: "1px solid var(--border)", background: "var(--background)", textAlign: "center" }}>
            <Link href="/journal" onClick={() => setIsOpen(false)} style={{
              display: "inline-block", fontSize: "0.85rem", fontWeight: 600, color: "var(--primary, #3b82f6)", textDecoration: "none"
            }}>
              Voir le journal complet
            </Link>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .hoverable-btn:hover { background: var(--border); color: var(--text-main); }
        .notification-item:hover { background: var(--background); }
      `}} />
    </div>
  );
}
