"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearch } from "@/components/Layout/SearchContext";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export default function Navbar() {
  const { searchQuery, setSearchQuery } = useSearch();
  const { members, groups, networks } = useData();
  const { currentUser } = useAuth();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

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
    <header className="navbar">
      <div>
        <p className="navbar-eyebrow">Organisation</p>
        <h1>TSINJO AINA • Administration</h1>
      </div>

      <div className="navbar-actions">
        <div className="global-search">
          <label className="search-box" aria-label="Recherche globale">
            <span>⌕</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Recherche globale..."
            />
          </label>
          {normalizedQuery ? (
            <div className="search-results">
              {searchResults.length > 0 ? (
                searchResults.map((result) => (
                  <Link key={result.label} href={result.href} className="search-result">
                    {result.label}
                  </Link>
                ))
              ) : (
                <span className="search-empty">Aucun résultat</span>
              )}
            </div>
          ) : null}
        </div>
        <div className="notification-menu">
          <button
            className="button ghost notification-button"
            type="button"
            aria-expanded={isNotificationsOpen}
            onClick={() => setIsNotificationsOpen((current) => !current)}
          >
            Notifications
            <span className="notification-count">3</span>
          </button>
          {isNotificationsOpen ? (
            <div className="notification-panel">
              <div className="notification-panel-header">
                <strong>Notifications</strong>
                <span>3 nouvelles</span>
              </div>
              <div className="notification-item">
                <strong>Import prêt</strong>
                <span>Les données peuvent être traitées.</span>
              </div>
              <div className="notification-item">
                <strong>46 membres à vérifier</strong>
                <span>Consultez la liste des membres.</span>
              </div>
              <div className="notification-item">
                <strong>Rapport disponible</strong>
                <span>Les statistiques ont été mises à jour.</span>
              </div>
            </div>
          ) : null}
        </div>

        {currentUser ? (
          <div style={{ display: "flex", alignItems: "center", gap: "12px", borderLeft: "1px solid var(--border)", paddingLeft: "16px" }}>
            <div style={{ textAlign: "right", display: "flex", flexDirection: "column" }}>
              <span style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--foreground)", whiteSpace: "nowrap" }}>
                {currentUser.prenom} {currentUser.nom}
              </span>
              <span style={{ fontSize: "0.72rem", color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>
                {currentUser.role_applicatif === "ADMINISTRATEUR_SYSTEME" ? "Administrateur Système" : currentUser.role_applicatif === "SAISIE" ? "Saisie" : currentUser.role_applicatif === "VALIDATION" ? "Validation" : "Consultation"}
              </span>
            </div>
            <Link href="/profile" className="button primary small" style={{ fontSize: "0.85rem", padding: "8px 12px" }}>
              Mon Profil
            </Link>
          </div>
        ) : (
          <Link href="/profile" className="button primary">
            Profil
          </Link>
        )}
      </div>
    </header>
  );
}
