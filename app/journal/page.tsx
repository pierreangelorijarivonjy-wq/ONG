"use client";

import React, { useState, useEffect } from "react";
import { activityService } from "@/services/activity.service";
import { ActivityLog } from "@/lib/activityLogger";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";
import Button from "@/components/UI/Button";
import { useNotification } from "@/context/NotificationContext";

export default function JournalPage() {
  const { currentUser } = useAuth();
  const { addNotification } = useNotification();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [filterAction, setFilterAction] = useState("");
  const [filterUser, setFilterUser] = useState("");

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const loadLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const data = await activityService.getAll();
      setLogs(data);
    } catch (e) {
      console.error("[JournalPage] loadLogs error", e);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  useEffect(() => {
    loadLogs();

    // Réagir aux nouveaux logs déclenchés par activityService
    window.addEventListener("tsinjo_activity_logged", loadLogs);
    return () => {
      window.removeEventListener("tsinjo_activity_logged", loadLogs);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleClearConfirm() {
    setIsClearing(true);
    await new Promise((r) => setTimeout(r, 600));
    await activityService.clear();
    setLogs([]);
    addNotification("Le journal d'activité a été vidé.", "success");
    setIsClearing(false);
    setShowClearConfirm(false);
  }

  const filteredLogs = logs.filter((log) => {
    const matchesAction = !filterAction || log.action === filterAction;
    const matchesUser =
      !filterUser ||
      log.userName.toLowerCase().includes(filterUser.toLowerCase()) ||
      log.userRole.toLowerCase().includes(filterUser.toLowerCase());
    return matchesAction && matchesUser;
  });

  const uniqueActions = Array.from(new Set(logs.map((log) => log.action)));

  if (!hasPermission(currentUser, "gerer_parametres")) {
    return (
      <section className="page-section" style={{ textAlign: "center", padding: "48px 24px" }}>
        <p style={{ fontSize: "3rem" }}>🚫</p>
        <h2>Accès Interdit</h2>
        <p className="section-copy">Seuls les administrateurs ont accès au journal d'activité.</p>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Sécurité &amp; Audit</p>
          <h2>Journal d'Activité Système ({filteredLogs.length})</h2>
        </div>
        <div>
          <Button
            variant="danger"
            onClick={() => setShowClearConfirm(true)}
            disabled={logs.length === 0}
          >
            Vider le journal
          </Button>
        </div>
      </div>

      <p className="section-copy" style={{ marginBottom: "24px" }}>
        Consultez l'historique complet des actions effectuées sur le système (connexions,
        modifications de membres, suppressions, imports, etc.).
      </p>

      {/* Filter panel */}
      <div className="panel" style={{ marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 200px" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Filtrer par type d'action</span>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", border: "1px solid var(--border)" }}
            >
              <option value="">Toutes les actions</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 200px" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Rechercher un utilisateur ou rôle</span>
            <input
              type="text"
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              placeholder="Ex: Jean ou SO"
              style={{ padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--border)" }}
            />
          </label>
        </div>
      </div>

      <div className="table-wrapper">
        {isLoadingLogs ? (
          <p style={{ textAlign: "center", padding: "32px", color: "var(--muted)" }}>
            Chargement du journal…
          </p>
        ) : filteredLogs.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date &amp; Heure</th>
                <th>Utilisateur (Collaborateur)</th>
                <th>Rôle</th>
                <th>Action</th>
                <th>Détails de l'activité</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: "nowrap", fontSize: "0.88rem" }}>
                    {new Date(log.timestamp).toLocaleString("fr-FR", {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </td>
                  <td>
                    <strong>{log.userName}</strong>
                  </td>
                  <td>
                    <span
                      className={`role-badge ${
                        log.userRole === "ADMINISTRATEUR_SYSTEME"
                          ? "admin"
                          : log.userRole === "CONSULTATION"
                          ? "consultation"
                          : log.userRole === "SAISIE"
                          ? "saisie"
                          : "validation"
                      }`}
                    >
                      {log.userRole === "ADMINISTRATEUR_SYSTEME"
                        ? "Administrateur"
                        : log.userRole === "CONSULTATION"
                        ? "Consultation"
                        : log.userRole === "SAISIE"
                        ? "Saisie"
                        : "Validation"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`action-pill ${
                        log.action.includes("Suppression")
                          ? "danger"
                          : log.action.includes("Création") || log.action.includes("Import")
                          ? "success"
                          : "neutral"
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td>
                    <code style={{ fontSize: "0.85rem", color: "var(--foreground)" }}>{log.details}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: "center", padding: "32px", color: "var(--muted)" }}>
            Aucun journal d'activité enregistré pour le moment.
          </p>
        )}
      </div>

      <ConfirmDialog
        isOpen={showClearConfirm}
        title="Vider le journal"
        message="Êtes-vous sûr de vouloir vider l'ensemble du journal d'activité de l'application ? Cette action est irréversible et supprimera tout l'historique d'audit."
        type="danger"
        onConfirm={handleClearConfirm}
        onCancel={() => setShowClearConfirm(false)}
        isConfirming={isClearing}
      />
    </section>
  );
}
