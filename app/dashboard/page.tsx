"use client";

import React, { useMemo } from "react";
import Card from "@/components/Card/Card";
import Table from "@/components/Table/Table";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { getActivityLogs } from "@/lib/activityLogger";
import { hasPermission } from "@/lib/permissions";
import Link from "next/link";

export default function DashboardPage() {
  const { members, groups, networks } = useData();
  const { currentUser, users } = useAuth();
  const activityLogs = useMemo(() => getActivityLogs(), []);

  // COMMON COMPUTATIONS
  const totalMembers = members.length;
  const autonomousCount = members.filter((m) => m.autonome).length;
  const autonomyPct = totalMembers > 0 ? ((autonomousCount / totalMembers) * 100).toFixed(0) : "0";
  const femaleCount = members.filter((m) => m.sexe === "F").length;
  const maleCount = members.filter((m) => m.sexe === "M").length;

  const totalUsers = users.length;
  const activeSosCount = users.filter((u) => u.role_applicatif === "SAISIE").length;

  const canManageUsers = hasPermission(currentUser, "gerer_utilisateurs");
  const canManageParams = hasPermission(currentUser, "gerer_parametres");
  const canImport = hasPermission(currentUser, "importer");
  const canPrint = hasPermission(currentUser, "imprimer");

  const myRecentMembers = members.slice(0, 5).map((m) => [
    m.name,
    m.responsabilite || "Simple membre",
    m.groupName || "-",
    m.autonome ? "🏆 Autonome" : "Accompagné",
  ]);

  const latestLogs = activityLogs.slice(0, 5);

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            {currentUser?.commune !== "Toutes" ? `Secteur d'intervention : ${currentUser?.commune}` : "Supervision Globale"}
          </p>
          <h2>Tableau de Bord ({currentUser?.fonction || "Bénévol"})</h2>
        </div>
        <span className="status-pill" style={{ background: "#e0f2fe", color: "#0369a1" }}>
          Rôle : {currentUser?.role_applicatif || "UTILISATEUR"}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: "24px" }}>
        <Card
          title="Membres enregistrés"
          value={totalMembers.toString()}
          hint={`${femaleCount} Femmes | ${maleCount} Hommes`}
          tone="accent"
        />
        <Card
          title="Groupes de Solidarité"
          value={groups.length.toString()}
          hint="Unités structurelles"
        />
        <Card
          title="Réseaux Actifs"
          value={networks.length.toString()}
          hint="Structures rattachées"
        />
        <Card
          title="Taux d'Autonomie"
          value={`${autonomyPct}%`}
          hint={`${autonomousCount} membres autonomes`}
        />
      </div>

      <div className="dashboard-grid">
        {/* Dynamic Panel - Left Side */}
        <div className="panel">
          <div className="panel-header">
            <h3>Derniers Membres Enregistrés</h3>
            <Link href="/membres" style={{ color: "var(--accent)", fontWeight: 600 }}>Voir tout</Link>
          </div>
          {myRecentMembers.length > 0 ? (
            <Table
              headers={["Nom", "Responsabilité", "Groupe", "Statut"]}
              rows={myRecentMembers}
            />
          ) : (
            <p style={{ color: "var(--muted)", fontStyle: "italic", padding: "16px 0" }}>
              Aucun bénéficiaire. Ajoutez-en ou importez un fichier.
            </p>
          )}
        </div>

        {/* Dynamic Panels - Right Side */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {canManageUsers && (
            <div className="panel">
              <div className="panel-header">
                <h3>Activité et Système</h3>
                <Link href="/journal" style={{ color: "var(--accent)", fontWeight: 600 }}>Journal</Link>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: "10px" }}>
                Utilisateurs Système : {totalUsers} ({activeSosCount} Saisie)
              </p>
              {latestLogs.length > 0 ? (
                <div style={{ display: "grid", gap: "10px" }}>
                  {latestLogs.slice(0, 3).map((log) => (
                    <div key={log.id} style={{ fontSize: "0.8rem", color: "var(--muted)", borderBottom: "1px solid #f1f3f0", paddingBottom: "6px" }}>
                      <strong>{log.userName}</strong> : {log.action}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}

          <div className="panel">
            <div className="panel-header">
              <h3>Raccourcis d'actions</h3>
            </div>
            <div style={{ display: "grid", gap: "10px", marginTop: "10px" }}>
              {canImport && (
                <Link href="/import" className="button primary small" style={{ textAlign: "center", textDecoration: "none" }}>
                  📥 Importer Excel
                </Link>
              )}
              {canPrint && (
                <Link href="/rapports" className="button outline small" style={{ textAlign: "center", textDecoration: "none" }}>
                  📊 Accéder aux Rapports
                </Link>
              )}
              {canManageUsers && (
                <Link href="/users" className="button edit small" style={{ textAlign: "center", textDecoration: "none" }}>
                  👥 Gérer Utilisateurs
                </Link>
              )}
              {canManageParams && (
                <Link href="/parametres" className="button danger small" style={{ textAlign: "center", textDecoration: "none", background: "var(--danger)", color: "white" }}>
                  ⚙️ Paramètres
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
