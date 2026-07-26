"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";
import { ActionPermission } from "@/lib/types";
import { useData } from "@/context/DataContext";
import { 
  LayoutDashboard, Users, UsersRound, Network, 
  Upload, BarChart3, FileText, Settings, 
  ShieldAlert, UserCircle, LogOut, Trash2
} from "lucide-react";

export default function Sidebar() {
  const { currentUser, logout, deletedUsers } = useAuth();
  const { deletedMembers, deletedGroups, deletedNetworks } = useData();
  const pathname = usePathname();

  const corbeilleCount = (deletedMembers?.length || 0) + (deletedGroups?.length || 0) + (deletedNetworks?.length || 0) + (deletedUsers?.length || 0);

  const allLinks = [
    { href: "/dashboard", label: "Dashboard", description: "Vue d’ensemble", icon: LayoutDashboard, requiredPermission: "consulter" },
    { href: "/membres", label: "Membres", description: "Profil & état", icon: Users, requiredPermission: "consulter" },
    { href: "/groupes", label: "Groupes solidaires", description: "Unités de base", icon: UsersRound, requiredPermission: "consulter" },
    { href: "/reseaux", label: "Réseaux", description: "Coopératives", icon: Network, requiredPermission: "consulter" },
    { href: "/import", label: "Import Excel", description: "Charger XLSX", icon: Upload, requiredPermission: "importer" },
    { href: "/statistiques", label: "Statistiques", description: "Impact", icon: BarChart3, requiredPermission: "consulter" },
    { href: "/rapports", label: "Rapports", description: "Filtres et impression", icon: FileText, requiredPermission: "imprimer" },
    { href: "/users", label: "Équipe", description: "Gestion des accès", icon: ShieldAlert, requiredPermission: "gerer_utilisateurs" },
    { href: "/journal", label: "Journal d'activité", description: "Traces de sécurité", icon: FileText, requiredPermission: "gerer_parametres" }, 
    { href: "/parametres", label: "Paramètres", description: "Maintenance", icon: Settings, requiredPermission: "gerer_parametres" },
    { href: "/corbeille", label: "Corbeille", description: "Restaurer éléments", icon: Trash2, requiredPermission: null, badge: corbeilleCount }, 
    { href: "/profile", label: "Mon profil", description: "Paramètres de compte", icon: UserCircle, requiredPermission: null }, 
  ];

  const activeLinks = currentUser
    ? allLinks.filter((link) => 
        !link.requiredPermission || hasPermission(currentUser, link.requiredPermission as ActionPermission)
      )
    : [];

  return (
    <aside className="sidebar" style={{
      width: "240px",
      minWidth: "240px",
      flexShrink: 0,
      background: "var(--sidebar-bg)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      padding: "24px 16px",
      zIndex: 50
    }}>
      <div className="brand-block" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "0 8px", marginBottom: "32px" }}>
        <div style={{
          width: "44px", height: "44px", flexShrink: 0
        }}>
          <img src="/logo.jpg" alt="Logo" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", background: "var(--surface)", boxShadow: "var(--shadow-sm)", border: "1.5px solid var(--border)" }} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, color: "var(--text-main)", letterSpacing: "-0.02em" }}>TSINJO AINA</h2>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>Espace Professionnel</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", paddingRight: "4px" }} className="sidebar-scrollable">
        <p style={{ margin: "0 0 12px 12px", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: 600 }}>Menu principal</p>
        <nav style={{ display: "flex", flexDirection: "column", gap: "6px" }} aria-label="Navigation principale">
          {activeLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  textDecoration: "none",
                  transition: "var(--transition)",
                  background: isActive ? "var(--primary)" : "transparent",
                  color: isActive ? "var(--text-on-primary)" : "var(--text-muted)",
                  fontWeight: isActive ? 600 : 500,
                }}
                className={isActive ? "sidebar-link-active" : "sidebar-link"}
              >
                <Icon size={20} color={isActive ? "var(--text-on-primary)" : "var(--text-muted)"} style={{ opacity: isActive ? 1 : 0.7 }} />
                <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                  <span style={{ fontSize: "0.95rem" }}>{link.label}</span>
                </div>
                {link.badge !== undefined && link.badge > 0 && (
                  <span style={{
                    background: "var(--danger)",
                    color: "var(--text-on-primary)",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: "10px",
                    marginLeft: "auto"
                  }}>
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginTop: "16px" }}>
        <button
          onClick={logout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "none",
            border: "none",
            width: "100%",
            textAlign: "left",
            cursor: "pointer",
            padding: "10px 12px",
            borderRadius: "var(--radius-md)",
            color: "var(--danger)",
            fontWeight: 500,
            transition: "var(--transition)",
          }}
          className="sidebar-link-danger"
        >
          <LogOut size={20} />
          <span style={{ fontSize: "0.95rem" }}>Déconnexion</span>
        </button>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .sidebar-link:hover {
          background: var(--focus-ring) !important;
          color: var(--primary) !important;
        }
        .sidebar-link:hover svg {
          color: var(--primary) !important;
          opacity: 1 !important;
        }
        .sidebar-link-danger:hover {
          background: var(--danger-bg) !important;
        }
      `}} />
    </aside>
  );
}
