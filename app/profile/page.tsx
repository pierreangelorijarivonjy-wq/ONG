"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Modal from "@/components/Modal/Modal";
import Button from "@/components/UI/Button";
import { useNotification } from "@/context/NotificationContext";

export default function ProfilePage() {
  const { currentUser, logout, updateUser } = useAuth();
  const { addNotification } = useNotification();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form edit values
  const [nom, setNom] = useState(currentUser?.nom || "");
  const [prenom, setPrenom] = useState(currentUser?.prenom || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [telephone, setTelephone] = useState(currentUser?.telephone || "");
  const [password, setPassword] = useState(currentUser?.mot_de_passe || "");

  if (!currentUser) {
    return null;
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser) return;
    if (!nom || !email || !password) {
      addNotification("Veuillez remplir tous les champs obligatoires.", "warning");
      return;
    }
    
    setIsSaving(true);
    try {
      await updateUser({
        id: currentUser.id,
        username: currentUser.username,
        role_applicatif: currentUser.role_applicatif,
        actif: currentUser.actif,
        fonction: currentUser.fonction,
        commune: currentUser.commune,
        created_at: currentUser.created_at,
        updated_at: currentUser.updated_at,
        nom,
        prenom,
        email,
        telephone,
        mot_de_passe: password,
      });
      addNotification("Profil mis à jour avec succès !", "success");
      setIsEditModalOpen(false);
    } catch (err: any) {
      addNotification(err.message || "Erreur lors de la mise à jour.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Mon profil</p>
          <h2>Mon Compte Personnel</h2>
        </div>
      </div>

      <div className="panel">
        <div className="profile-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Nom complet</p>
            <h3 style={{ margin: "4px 0 0" }}>
              {currentUser.prenom} {currentUser.nom}
            </h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Identifiant</p>
            <h3 style={{ margin: "4px 0 0" }}>@{currentUser.username}</h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Rôle d'accès</p>
            <h3 style={{ margin: "4px 0 0" }}>
              {currentUser.role_applicatif === "ADMINISTRATEUR_SYSTEME"
                ? "Administrateur Système"
                : currentUser.role_applicatif === "SAISIE"
                ? "Saisie"
                : currentUser.role_applicatif === "VALIDATION"
                ? "Validation"
                : "Consultation"}
            </h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Fonction</p>
            <h3 style={{ margin: "4px 0 0" }}>{currentUser.fonction || "Non renseignée"}</h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Zone / Commune d'intervention</p>
            <h3 style={{ margin: "4px 0 0" }}>{currentUser.commune || "Non renseignée"}</h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Email</p>
            <h3 style={{ margin: "4px 0 0" }}>{currentUser.email}</h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Téléphone</p>
            <h3 style={{ margin: "4px 0 0" }}>{currentUser.telephone || "Non renseigné"}</h3>
          </div>
          <div>
            <p className="section-copy" style={{ margin: 0 }}>Date de création</p>
            <h3 style={{ margin: "4px 0 0" }}>
              {new Date(currentUser.created_at).toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </h3>
          </div>
        </div>

        <div className="profile-actions" style={{ marginTop: "32px", borderTop: "1px solid var(--border)", paddingTop: "20px", display: "flex", gap: "12px" }}>
          <Button variant="primary" onClick={() => setIsEditModalOpen(true)}>
            Modifier mon profil
          </Button>
          <Button variant="danger" onClick={logout}>
            Se déconnecter
          </Button>
        </div>
      </div>

      {isEditModalOpen ? (
        <Modal title="Modifier mes informations" onClose={() => setIsEditModalOpen(false)}>
          <form className="modal-form" onSubmit={handleSave}>
            <div className="form-group flex-2">
              <div className="flex-row">
                <label>
                  Nom
                  <input
                    type="text"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Prénom
                  <input
                    type="text"
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="form-group flex-2 border-top">
              <div className="flex-row">
                <label>
                  Email
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.trim())}
                    required
                  />
                </label>
                <label>
                  Téléphone
                  <input
                    type="text"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="form-group border-top">
              <label>
                Modifier le mot de passe
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="modal-actions" style={{ borderTop: "1px solid var(--border)", paddingTop: "14px", marginTop: "14px" }}>
              <Button variant="ghost" type="button" onClick={() => setIsEditModalOpen(false)} disabled={isSaving}>
                Annuler
              </Button>
              <Button variant="primary" type="submit" isLoading={isSaving}>
                Mettre à jour
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </section>
  );
}
