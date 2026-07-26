"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { hasPermission } from "@/lib/permissions";
import Button from "@/components/UI/Button";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";
import { useNotification } from "@/context/NotificationContext";

export default function ParametresPage() {
  const { resetUsers, currentUser } = useAuth();
  const { resetData } = useData();

  const { addNotification } = useNotification();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const canManageParams = hasPermission(currentUser, "gerer_parametres");

  async function handleResetAll() {
    setIsResetting(true);
    await new Promise(r => setTimeout(r, 1000)); // Artificial UX delay
    resetData();
    resetUsers();
    addNotification("L'application a été entièrement réinitialisée.", "success");
    setIsResetting(false);
    setShowConfirm(false);
    setTimeout(() => {
      window.location.reload();
    }, 1500);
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
        <div className="panel" style={{ borderColor: "var(--danger)", backgroundColor: "var(--danger-bg)" }}>
          <div className="panel-header">
            <h3 style={{ color: "var(--danger)" }}>Zone de danger - Maintenance</h3>
          </div>
          <div style={{ marginTop: "10px" }}>
            <p className="section-copy" style={{ color: "#7f1d1d", fontSize: "0.9rem" }}>
              Réinitialisation complète de l'application : vide l'ensemble du stockage localStorage et recrée les 4 comptes de démonstration (`admin`, `so1`, `so2`, `sec`), ainsi que les membres, groupes et réseaux d'exemples initiaux.
            </p>
            <Button
              type="button"
              variant="danger"
              style={{ marginTop: "14px" }}
              onClick={() => setShowConfirm(true)}
              isLoading={isResetting}
            >
              ⚠ Réinitialiser l'application
            </Button>
          </div>
        </div>
      </div>
      
      <ConfirmDialog
        isOpen={showConfirm}
        title="Réinitialisation Usine"
        message="Cette action va réinitialiser l'ensemble des données de l'application (membres, groupes, réseaux) ainsi que la liste des utilisateurs à leurs valeurs par défaut d'usine. Voulez-vous continuer ?"
        type="danger"
        onConfirm={handleResetAll}
        onCancel={() => setShowConfirm(false)}
        isConfirming={isResetting}
      />
    </section>
  );
}
