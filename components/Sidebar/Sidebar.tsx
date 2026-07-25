"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import { hasPermission } from "@/lib/permissions";
import { ActionPermission } from "@/lib/types";

export default function Sidebar() {
  const { currentUser, logout } = useAuth();
  const pathname = usePathname();

  const allLinks = [
    { href: "/dashboard", label: "Dashboard", description: "Vue d’ensemble globale", requiredPermission: "consulter" },
    { href: "/membres", label: "Membres", description: "Profil et état", requiredPermission: "consulter" },
    { href: "/groupes", label: "Groupes de Solidarité", description: "Unités de base", requiredPermission: "consulter" },
    { href: "/reseaux", label: "Réseaux", description: "Coopératives", requiredPermission: "consulter" },
    { href: "/import", label: "Import Excel", description: "Charger XLSX", requiredPermission: "importer" },
    { href: "/statistiques", label: "Statistiques", description: "Indicateurs d'impact", requiredPermission: "consulter" },
    { href: "/rapports", label: "Rapports", description: "Filtres et impression", requiredPermission: "imprimer" },
    { href: "/users", label: "Utilisateurs", description: "Équipe & Rôles", requiredPermission: "gerer_utilisateurs" },
    { href: "/journal", label: "Journal d'activité", description: "Traces de sécurité", requiredPermission: "consulter" }, // Actually maybe gerer_parametres or full admin? But let's let all see journal, or only those who can manage users. Let's say gerer_parametres
    { href: "/parametres", label: "Paramètres", description: "Accès & Maintenance", requiredPermission: "gerer_parametres" },
    { href: "/profile", label: "Mon profil", description: "Mon compte", requiredPermission: null }, // Everyone with an account can see their profile
  ];

  const activeLinks = currentUser
    ? allLinks.filter((link) => 
        !link.requiredPermission || hasPermission(currentUser, link.requiredPermission as ActionPermission)
      )
    : [];

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <div className="brand-mark">TA</div>
        <div>
          <h2>TSINJO AINA</h2>
          <p>Système SIG</p>
        </div>
      </div>

      <div className="sidebar-section" style={{ flex: 1 }}>
        <p className="sidebar-title">Menu principal</p>
        <nav className="nav-links" aria-label="Navigation principale">
          {activeLinks.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive ? "active" : ""}`}
              >
                <span>{link.label}</span>
                <small>{link.description}</small>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-section border-top" style={{ borderTop: "1px solid #1f423c", paddingTop: "14px" }}>
        <button
          onClick={logout}
          className="nav-link"
          style={{
            background: "none",
            border: "none",
            width: "100%",
            textAlign: "left",
            cursor: "pointer",
            padding: "11px 13px",
            alignItems: "flex-start"
          }}
        >
          <span style={{ color: "#fca5a5" }}>Déconnexion</span>
          <small style={{ color: "#fca5a5", opacity: 0.8 }}>Fermer la session</small>
        </button>
      </div>
    </aside>
  );
}
