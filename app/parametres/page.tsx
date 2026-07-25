"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { hasPermission } from "@/lib/permissions";

export default function ParametresPage() {
  const { resetUsers, currentUser } = useAuth();
  const { resetData } = useData();

  const canManageParams = hasPermission(currentUser, "gerer_parametres");

  function handleResetAll() {
    const confirmReset = confirm(
      "ATTENTION : Cette action va réinitialiser l'ensemble des données de l'application (membres, groupes, réseaux) ainsi que la liste des utilisateurs à leurs valeurs par défaut d'usine.\n\nVoulez-vous continuer ?"
    );
    if (confirmReset) {
      resetData();
      resetUsers();
      alert("L'application a été entièrement réinitialisée.");
      window.location.reload();
    }
  }

  if (!canManageParams) {
    return (
      <section className="page-section">
        <h2>Accès Interdit</h2>
        <p>Vous n'avez pas la permission de gérer les paramètres du système.</p>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Administration Système</p>
          <h2>Paramètres de l'Application</h2>
        </div>
      </div>

      <p className="section-copy" style={{ marginBottom: "24px" }}>
        Configurez les permissions de sécurité globales pour les collaborateurs et gérez l'état de la base de données locale.
      </p>

      <div style={{ display: "grid", gap: "20px" }}>

        {/* Panel Factory Reset Card */}
        <div className="panel" style={{ borderColor: "#fee2e2", backgroundColor: "#fffaf9" }}>
          <div className="panel-header">
            <h3 style={{ color: "#991b1b" }}>Zone de danger - Maintenance</h3>
          </div>
          <div style={{ marginTop: "10px" }}>
            <p className="section-copy" style={{ color: "#7f1d1d", fontSize: "0.9rem" }}>
              Réinitialisation complète de l'application : vide l'ensemble du stockage localStorage et recrée les 4 comptes de démonstration (`admin`, `so1`, `so2`, `sec`), ainsi que les membres, groupes et réseaux d'exemples initiaux.
            </p>
            <button
              type="button"
              className="button danger"
              style={{ marginTop: "14px", padding: "10px 18px" }}
              onClick={handleResetAll}
            >
              ⚠ Réinitialiser l'application
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
