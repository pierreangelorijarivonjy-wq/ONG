"use client";

import React, { useMemo, useState, useEffect } from "react";
import Card from "@/components/Card/Card";
import Table from "@/components/Table/Table";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { activityService } from "@/services/activity.service";
import { ActivityLog } from "@/lib/activityLogger";
import { hasPermission } from "@/lib/permissions";
import Link from "next/link";
import Button from "@/components/UI/Button";
import { Upload, BarChart3, Users, Settings, Activity } from "lucide-react";

export default function DashboardPage() {
  const { members, groups, networks } = useData();
  const { currentUser, users } = useAuth();
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Charger les logs récents depuis l'API
  useEffect(() => {
    if (currentUser && hasPermission(currentUser, "gerer_utilisateurs")) {
      activityService.getAll().then(setActivityLogs).catch(console.error);
    }
  }, [currentUser]);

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
    m.autonome ? "Autonome" : "Accompagné",
  ]);

  const latestLogs = activityLogs.slice(0, 5);

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p style={{ margin: "0 0 6px", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--primary)", fontWeight: 700 }}>
            {currentUser?.commune !== "Toutes" ? `Secteur d'intervention : ${currentUser?.commune}` : "Supervision Globale"}
          </p>
          <h2>Tableau de Bord ({currentUser?.fonction || "Bénévole"})</h2>
        </div>
        <span className="status-pill" style={{ background: "var(--primary)", color: "var(--text-on-primary)", padding: "6px 14px" }}>
          Rôle : {currentUser?.role_applicatif || "UTILISATEUR"}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: "32px" }}>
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

      <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.2fr", gap: "24px" }}>
        {/* Dynamic Panel - Left Side */}
        <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "20px", background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 600 }}>Derniers Membres Enregistrés</h3>
            <Link href="/membres" style={{ color: "var(--primary)", fontWeight: 500, fontSize: "0.9rem" }}>Voir tout</Link>
          </div>
          {myRecentMembers.length > 0 ? (
            <Table
              headers={["Nom", "Responsabilité", "Groupe", "Statut"]}
              rows={myRecentMembers}
            />
          ) : (
            <div style={{ textAlign: "center", padding: "32px 0" }}>
               <Activity size={32} color="var(--border)" style={{ margin: "0 auto 12px" }} />
               <p style={{ color: "var(--text-muted)", margin: 0 }}>
                 Aucun bénéficiaire. Ajoutez-en ou importez un fichier.
               </p>
            </div>
          )}
        </div>

        {/* Dynamic Panels - Right Side */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {canManageUsers && (
            <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "20px", background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 600 }}>Activité et Système</h3>
                <Link href="/journal" style={{ color: "var(--primary)", fontWeight: 500, fontSize: "0.9rem" }}>Journal complet</Link>
              </div>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "16px", padding: "12px", background: "var(--background)", borderRadius: "var(--radius-md)" }}>
                <strong>Utilisateurs Système :</strong> {totalUsers} ({activeSosCount} rôles Saisie)
              </p>
              {latestLogs.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {latestLogs.slice(0, 3).map((log) => (
                    <div key={log.id} style={{ fontSize: "0.85rem", color: "var(--text-muted)", borderBottom: "1px solid var(--border)", paddingBottom: "8px" }}>
                      <strong style={{ color: "var(--text-main)" }}>{log.userName}</strong> : {log.action}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Aucune activité récente.</p>
              )}
            </div>
          )}

          <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "20px", background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: "1.15rem", fontWeight: 600 }}>Raccourcis d'actions</h3>
            <div style={{ display: "grid", gap: "12px" }}>
              {canImport && (
                <Link href="/import" style={{ textDecoration: "none" }}>
                  <Button variant="primary" icon={<Upload size={18} />} style={{ width: "100%", justifyContent: "flex-start" }}>
                    Importer un fichier Excel
                  </Button>
                </Link>
              )}
              {canPrint && (
                <Link href="/rapports" style={{ textDecoration: "none" }}>
                  <Button variant="secondary" icon={<BarChart3 size={18} />} style={{ width: "100%", justifyContent: "flex-start" }}>
                    Accéder aux Rapports
                  </Button>
                </Link>
              )}
              {canManageUsers && (
                <Link href="/users" style={{ textDecoration: "none" }}>
                  <Button variant="outline" icon={<Users size={18} />} style={{ width: "100%", justifyContent: "flex-start" }}>
                    Gérer les Utilisateurs
                  </Button>
                </Link>
              )}
              {canManageParams && (
                <Link href="/parametres" style={{ textDecoration: "none" }}>
                  <Button variant="danger" icon={<Settings size={18} />} style={{ width: "100%", justifyContent: "flex-start" }}>
                    Paramètres Système
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 900px) {
           div[style*="gridTemplateColumns: 1.8fr 1.2fr"] {
             grid-template-columns: 1fr !important;
           }
        }
      `}} />
    </section>
  );
}
