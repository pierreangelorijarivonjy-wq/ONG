"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { User, RoleApplicatif } from "@/lib/types";
import Modal from "@/components/Modal/Modal";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";
import Button from "@/components/UI/Button";
import { useNotification } from "@/context/NotificationContext";

export default function UsersPage() {
  const { users, addUser, updateUser, deleteUser, currentUser } = useAuth();
  const { addNotification } = useNotification();
  
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<User | null>(null);

  // Form State
  const [formValues, setFormValues] = useState({
    nom: "",
    prenom: "",
    username: "",
    email: "",
    telephone: "",
    mot_de_passe: "",
    role_applicatif: "SAISIE" as RoleApplicatif,
    actif: true,
    fonction: "",
    commune: "",
  });

  function openAddModal() {
    setSelectedUser(null);
    setFormValues({
      nom: "",
      prenom: "",
      username: "",
      email: "",
      telephone: "",
      mot_de_passe: "",
      role_applicatif: "SAISIE",
      actif: true,
      fonction: "",
      commune: "",
    });
    setIsModalOpen(true);
  }

  function openEditModal(user: User) {
    setSelectedUser(user);
    setFormValues({
      nom: user.nom,
      prenom: user.prenom,
      username: user.username,
      email: user.email,
      telephone: user.telephone,
      mot_de_passe: user.mot_de_passe,
      role_applicatif: user.role_applicatif,
      actif: user.actif,
      fonction: user.fonction || "",
      commune: user.commune || "",
    });
    setIsModalOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formValues.nom || !formValues.username || !formValues.email) {
      addNotification("Veuillez remplir les informations obligatoires (Nom, Identifiant, Email).", "warning");
      return;
    }

    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));

    if (selectedUser) {
      updateUser({
        ...selectedUser,
        ...formValues,
      });
      addNotification("Utilisateur mis à jour.", "success");
    } else {
      if (!formValues.mot_de_passe) {
        addNotification("Veuillez saisir un mot de passe initial pour le nouvel utilisateur.", "warning");
        setIsSaving(false);
        return;
      }
      addUser(formValues);
      addNotification("Membres d'équipe ajouté avec succès.", "success");
    }
    
    setIsSaving(false);
    setIsModalOpen(false);
  }

  function handleToggleActif(user: User) {
    if (currentUser?.id === user.id) {
      addNotification("Vous ne pouvez pas désactiver votre propre compte actif.", "error");
      return;
    }
    updateUser({
      ...user,
      actif: !user.actif,
    });
    addNotification(`L'utilisateur @${user.username} est maintenant ${!user.actif ? "actif" : "inactif"}.`, "info");
  }

  function handleResetPassword(user: User) {
    const newPass = prompt(`Saisissez le nouveau mot de passe pour @${user.username} :`, `${user.username}123`);
    if (newPass !== null) {
      if (!newPass.trim()) {
        addNotification("Le mot de passe ne peut pas être vide.", "warning");
        return;
      }
      updateUser({
        ...user,
        mot_de_passe: newPass.trim(),
      });
      addNotification(`Le mot de passe pour @${user.username} a été réinitialisé.`, "success");
    }
  }

  function handleDelete(user: User) {
    if (currentUser?.id === user.id) {
      addNotification("Vous ne pouvez pas supprimer votre propre compte actif.", "error");
      return;
    }
    setDeleteCandidate(user);
  }

  async function confirmDelete() {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    await new Promise(r => setTimeout(r, 600));
    deleteUser(deleteCandidate.id);
    addNotification(`Utilisateur @${deleteCandidate.username} placé dans la corbeille.`, "success");
    setIsDeleting(false);
    setDeleteCandidate(null);
  }

  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Sécurité & Équipe</p>
          <h2>Gestion des Utilisateurs ({users.length})</h2>
        </div>
        <Button variant="primary" onClick={openAddModal}>
          + Créer un utilisateur
        </Button>
      </div>

      <p className="section-copy" style={{ marginBottom: "20px" }}>
        Gerez les comptes des collaborateurs de l'ONG, changez leurs rôles, assignez des fonctions et zones d'interventions, ou gérez l'état de connexion.
      </p>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Collaborateur</th>
              <th>Fonction</th>
              <th>Commune / Zone</th>
              <th>Identifiant</th>
              <th>Email / Tél</th>
              <th>Rôle Applicatif</th>
              <th>Statut</th>
              <th className="actions-heading">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>
                    {user.nom} {user.prenom}
                  </strong>
                  {currentUser?.id === user.id && (
                    <span
                      className="status-pill small-pill"
                      style={{ background: "#e0f2fe", color: "#0369a1", marginLeft: "8px" }}
                    >
                      Vous
                    </span>
                  )}
                </td>
                <td>
                  <span style={{ fontSize: "0.9rem" }}>{user.fonction || "-"}</span>
                </td>
                <td>
                  <span style={{ fontSize: "0.9rem" }}>{user.commune || "-"}</span>
                </td>
                <td>
                  <code>@{user.username}</code>
                </td>
                <td>
                  <div style={{ fontSize: "0.9rem" }}>{user.email}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{user.telephone || "-"}</div>
                </td>
                <td>
                  <span
                    className="status-badge"
                    style={{
                      background:
                        user.role_applicatif === "ADMINISTRATEUR_SYSTEME"
                          ? "#fee2e2"
                          : user.role_applicatif === "CONSULTATION"
                          ? "#e0f2fe"
                          : user.role_applicatif === "SAISIE"
                          ? "#d1fae5"
                          : "#fef3c7",
                      color:
                        user.role_applicatif === "ADMINISTRATEUR_SYSTEME"
                          ? "#991b1b"
                          : user.role_applicatif === "CONSULTATION"
                          ? "#0369a1"
                          : user.role_applicatif === "SAISIE"
                          ? "#065f46"
                          : "#92400e",
                    }}
                  >
                    {user.role_applicatif === "ADMINISTRATEUR_SYSTEME"
                      ? "Administrateur"
                      : user.role_applicatif === "CONSULTATION"
                      ? "Consultation"
                      : user.role_applicatif === "SAISIE"
                      ? "Saisie"
                      : "Validation"}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => handleToggleActif(user)}
                    className="status-badge valid"
                    style={{
                      cursor: "pointer",
                      border: "none",
                      backgroundColor: user.actif ? "#d1fae5" : "#fee2e2",
                      color: user.actif ? "#065f46" : "#991b1b",
                    }}
                    title={user.actif ? "Cliquez pour désactiver" : "Cliquez pour activer"}
                  >
                    {user.actif ? "✓ Actif" : "✗ Inactif"}
                  </button>
                </td>
                <td>
                  <div className="row-actions">
                    <button className="button edit small" onClick={() => handleResetPassword(user)}>
                      M.d.p
                    </button>
                    <button className="button edit small" onClick={() => openEditModal(user)}>
                      Éditer
                    </button>
                    <button
                      className="button ghost small danger"
                      onClick={() => handleDelete(user)}
                      disabled={currentUser?.id === user.id}
                    >
                      Suppr.
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL: ADD / EDIT USER */}
      {isModalOpen ? (
        <Modal
          title={selectedUser ? `Modifier l'utilisateur @${selectedUser.username}` : "Créer un utilisateur"}
          onClose={() => setIsModalOpen(false)}
        >
          <form className="modal-form scrollable-form" onSubmit={handleSubmit}>
            <div className="form-group flex-2">
              <div className="flex-row">
                <label>
                  Nom de famille
                  <input
                    type="text"
                    value={formValues.nom}
                    onChange={(e) => setFormValues((p) => ({ ...p, nom: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Prénom
                  <input
                    type="text"
                    value={formValues.prenom}
                    onChange={(e) => setFormValues((p) => ({ ...p, prenom: e.target.value }))}
                  />
                </label>
              </div>
            </div>

            <div className="form-group flex-2 border-top">
              <div className="flex-row">
                <label>
                  Nom d’utilisateur (Identifiant)
                  <input
                    type="text"
                    value={formValues.username}
                    onChange={(e) => setFormValues((p) => ({ ...p, username: e.target.value.trim() }))}
                    placeholder="Ex: jean_so"
                    required
                  />
                </label>
                <label>
                  Rôle Applicatif
                  <select
                    value={formValues.role_applicatif}
                    onChange={(e) =>
                      setFormValues((p) => ({
                        ...p,
                        role_applicatif: e.target.value as RoleApplicatif,
                      }))
                    }
                  >
                    <option value="ADMINISTRATEUR_SYSTEME">Administrateur Système</option>
                    <option value="VALIDATION">Validation</option>
                    <option value="SAISIE">Saisie</option>
                    <option value="CONSULTATION">Consultation</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="form-group flex-2 border-top">
              <div className="flex-row">
                <label>
                  Fonction
                  <input
                    type="text"
                    value={formValues.fonction}
                    onChange={(e) => setFormValues((p) => ({ ...p, fonction: e.target.value }))}
                    placeholder="Ex: Coordinateur de district, SO Nord"
                  />
                </label>
                <label>
                  Commune / Zone d'intervention
                  <input
                    type="text"
                    value={formValues.commune}
                    onChange={(e) => setFormValues((p) => ({ ...p, commune: e.target.value }))}
                    placeholder="Ex: Fianarantsoa, Andrainjato Center"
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
                    value={formValues.email}
                    onChange={(e) => setFormValues((p) => ({ ...p, email: e.target.value.trim() }))}
                    placeholder="Ex: collaborateur@tsinjo.org"
                    required
                  />
                </label>
                <label>
                  Téléphone
                  <input
                    type="text"
                    value={formValues.telephone}
                    onChange={(e) => setFormValues((p) => ({ ...p, telephone: e.target.value }))}
                    placeholder="Ex: +261 34 00 000 00"
                  />
                </label>
              </div>
            </div>

            <div className="form-group border-top">
              <label>
                Mot de passe {selectedUser ? "(Modifier)" : "(Initial)"}
                <input
                  type="text"
                  value={formValues.mot_de_passe}
                  onChange={(e) => setFormValues((p) => ({ ...p, mot_de_passe: e.target.value }))}
                  placeholder="Saisissez un mot de passe"
                  required={!selectedUser}
                />
              </label>
            </div>

            <div className="form-group border-top">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formValues.actif}
                  onChange={(e) => setFormValues((p) => ({ ...p, actif: e.target.checked }))}
                  disabled={selectedUser ? currentUser?.id === selectedUser.id : false}
                />
                Compte actif (permet la connexion immédiate)
              </label>
            </div>

            <div className="modal-actions" style={{ borderTop: "1px solid var(--border)", paddingTop: "14px", marginTop: "10px" }}>
              <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
                Annuler
              </Button>
              <Button variant="primary" type="submit" isLoading={isSaving}>
                Enregistrer
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        itemName={`@${deleteCandidate?.username}`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCandidate(null)}
        isConfirming={isDeleting}
      />
    </section>
  );
}
