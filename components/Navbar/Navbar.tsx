"use client";

import Link from "next/link";
import { useSearch } from "@/components/Layout/SearchContext";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";
import { Search, Menu } from "lucide-react";
import NotificationsPanel from "./NotificationsPanel";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function Navbar() {
  const { searchQuery, setSearchQuery } = useSearch();
  const { members, groups, networks } = useData();
  const { currentUser } = useAuth();

  const searchIndex = [
    ...members.map((m) => ({
      label: `${m.name} · ${m.responsabilite || "Membre"} · GS ${m.groupName}`,
      href: "/membres",
    })),
    ...groups.map((g) => ({
      label: `${g.name} · GS · ${g.village} / ${g.fokontany}`,
      href: "/groupes",
    })),
    ...networks.map((n) => ({
      label: `${n.name} · Réseau`,
      href: "/reseaux",
    })),
  ];

  if (hasPermission(currentUser, "importer")) {
    searchIndex.push({ label: "Import Excel · Chargement de fichiers XLSX", href: "/import" });
  }
  searchIndex.push({ label: "Statistiques · Analyse d'impact & Parité", href: "/statistiques" });
  searchIndex.push({ label: "Profil · Mon compte", href: "/profile" });

  if (hasPermission(currentUser, "gerer_utilisateurs")) {
    searchIndex.push({ label: "Utilisateurs · Gestion de l'équipe", href: "/users" });
  }
  if (hasPermission(currentUser, "gerer_parametres")) {
    searchIndex.push({ label: "Journal d'activité · Historique sécurité", href: "/journal" });
    searchIndex.push({ label: "Paramètres · Sécurité & Système", href: "/parametres" });
  }
  if (hasPermission(currentUser, "exporter")) {
    searchIndex.push({ label: "Rapports · Extraction et Impression", href: "/rapports" });
  }

  const normalizedQuery = normalizeSearch(searchQuery);
  const searchResults = normalizedQuery
    ? searchIndex
        .filter((item) => normalizeSearch(item.label).includes(normalizedQuery))
        .slice(0, 8)
    : [];

  return (
    <header className="navbar" style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "10px 24px",
      background: "var(--nav-bg)",
      borderBottom: "1px solid var(--border)",
      position: "sticky",
      top: 0,
      zIndex: 40
    }}>
      {/* Mobile Menu Icon Placeholder */}
      <div className="mobile-menu-trigger" style={{ display: "none" }}>
        <button style={{ background: "none", border: "none", color: "var(--text-main)" }}><Menu size={24} /></button>
      </div>

      <div style={{ flex: 1, maxWidth: "480px" }}>
        <div className="search-box" style={{ position: "relative" }}>
          <Search size={18} color="var(--text-muted)" style={{ position: "absolute", left: "16px" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Rechercher des membres, groupes..."
            style={{ paddingLeft: "42px", width: "100%", background: "transparent", border: "none", outline: "none", boxShadow: "none" }}
          />
        </div>
        {normalizedQuery && (
          <div style={{
            position: "absolute", top: "100%", left: "32px", width: "min(400px, 90vw)", 
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", 
            boxShadow: "var(--shadow-lg)", padding: "8px", marginTop: "8px", zIndex: 100
          }}>
            {searchResults.length > 0 ? (
              searchResults.map((result) => (
                <Link key={result.label} href={result.href} style={{
                  display: "block", padding: "10px 12px", borderRadius: "6px", color: "var(--text-main)", fontSize: "0.9rem"
                }} className="search-result-item">
                  {result.label}
                </Link>
              ))
            ) : (
              <span style={{ display: "block", padding: "10px 12px", color: "var(--text-muted)", fontSize: "0.9rem" }}>Aucun résultat</span>
            )}
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "24px", marginLeft: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <ThemeToggle />
          <NotificationsPanel />
        </div>

        {currentUser && (
          <Link href="/profile" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none", borderLeft: "1px solid var(--border)", paddingLeft: "24px" }}>
            <div style={{ textAlign: "right" }}>
              <span style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", color: "var(--text-main)" }}>
                {currentUser.prenom} {currentUser.nom}
              </span>
              <span style={{ display: "block", fontSize: "0.75rem", color: "var(--primary)", fontWeight: 500 }}>
                {currentUser.role_applicatif === "ADMINISTRATEUR_SYSTEME" ? "Admin" : currentUser.role_applicatif}
              </span>
            </div>
            <div style={{
              width: "40px", height: "40px", borderRadius: "50%", background: "var(--primary)",
              color: "var(--text-on-primary)", display: "grid", placeItems: "center", fontWeight: "bold", fontSize: "1.1rem"
            }}>
              {currentUser.prenom.charAt(0)}{currentUser.nom.charAt(0)}
            </div>
          </Link>
        )}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .search-result-item:hover {
          background: var(--background);
        }
        @media (max-width: 768px) {
          .mobile-menu-trigger {
            display: block !important;
          }
        }
      `}} />
    </header>
  );
}
