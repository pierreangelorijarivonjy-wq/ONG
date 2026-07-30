"use client";

import { useMemo, useState } from "react";
import Card from "@/components/Card/Card";
import Modal from "@/components/Modal/Modal";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";
import { useSearch } from "@/components/Layout/SearchContext";
import { useNotification } from "@/context/NotificationContext";
import Button from "@/components/UI/Button";
import { useData } from "@/context/DataContext";
import { Member } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";
import PrintLayout from "@/components/PrintLayout/PrintLayout";

export default function MembresManager() {
  const { members, addMember, updateMember, deleteMember } = useData();
  const { searchQuery } = useSearch();
  const { currentUser, users } = useAuth();
  const { addNotification } = useNotification();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canAdd = hasPermission(currentUser, "ajouter");
  const canEdit = hasPermission(currentUser, "modifier");
  const canDelete = hasPermission(currentUser, "supprimer");
  const canExport = hasPermission(currentUser, "exporter");
  const canPrint = hasPermission(currentUser, "imprimer");
  const canViewAllRegion = hasPermission(currentUser, "gerer_utilisateurs") || hasPermission(currentUser, "exporter"); // Admin & Chef de projet equivalents

  const [selectedSoId, setSelectedSoId] = useState<string>("");
  const [selectedCommune, setSelectedCommune] = useState<string>("");

  const sosList = useMemo(() => users.filter((u) => u.role_applicatif === "SAISIE"), [users]);

  const communesList = useMemo(() => {
    const list = members.map((m) => m.commune).filter(Boolean);
    return Array.from(new Set(list));
  }, [members]);

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [detailsMember, setDetailsMember] = useState<Member | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<Member | null>(null);

  // Form State for Add/Edit
  const [formValues, setFormValues] = useState<Omit<Member, "id" | "formations" | "autonome">>({
    name: "",
    sexe: "M",
    age: 30,
    chefMenage: "",
    noMenage: "1",
    groupName: "",
    groupCreationDate: "",
    village: "",
    fokontany: "",
    commune: "",
    responsabilite: "Simple membre",
    reseau: "",
  });

  const [formFormations, setFormFormations] = useState({
    gestionSimplifiee: false,
    eau: false,
    sol: false,
    vegetaux: false,
    productionSemences: false,
    alimentationSaine: false,
    eah: false,
    conservationProduits: false,
    transformationProduits: false,
    genre: false,
    epracc: false,
    autre: "",
  });

  const activeCount = members.length;
  const autonomousCount = members.filter((m) => m.autonome).length;
  const femaleCount = members.filter((m) => m.sexe === "F").length;

  function normalizeSearch(value: string) {
    return value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  }

  const filteredMembers = useMemo(() => {
    const globalQuery = normalizeSearch(searchQuery);
    let result = members.filter((member) => {
      const text = normalizeSearch(
        `${member.name} ${member.responsabilite} ${member.groupName} ${member.reseau} ${member.village} ${member.fokontany}`
      );
      return !globalQuery || text.includes(globalQuery);
    });

    if (canViewAllRegion) {
      if (selectedSoId) {
        const soIdNum = parseInt(selectedSoId);
        result = result.filter((m) => m.created_by === soIdNum);
      }
      if (selectedCommune) {
        result = result.filter((m) => m.commune === selectedCommune);
      }
    }
    return result;
  }, [members, searchQuery, currentUser, selectedSoId, selectedCommune]);

  function openAddModal() {
    setFormValues({
      name: "",
      sexe: "M",
      age: 30,
      chefMenage: "",
      noMenage: "1",
      groupName: "",
      groupCreationDate: new Date().toISOString().split("T")[0],
      village: "",
      fokontany: "",
      commune: "",
      responsabilite: "Simple membre",
      reseau: "",
    });
    setFormFormations({
      gestionSimplifiee: false,
      eau: false,
      sol: false,
      vegetaux: false,
      productionSemences: false,
      alimentationSaine: false,
      eah: false,
      conservationProduits: false,
      transformationProduits: false,
      genre: false,
      epracc: false,
      autre: "",
    });
    setSelectedMember(null);
    setIsModalOpen(true);
  }

  function openEditModal(member: Member) {
    setSelectedMember(member);
    setFormValues({
      name: member.name,
      sexe: member.sexe,
      age: member.age,
      chefMenage: member.chefMenage,
      noMenage: member.noMenage,
      groupName: member.groupName,
      groupCreationDate: member.groupCreationDate,
      village: member.village,
      fokontany: member.fokontany,
      commune: member.commune,
      responsabilite: member.responsabilite,
      reseau: member.reseau,
    });
    setFormFormations({
      gestionSimplifiee: member.formations.gestionSimplifiee,
      eau: member.formations.eau,
      sol: member.formations.sol,
      vegetaux: member.formations.vegetaux,
      productionSemences: member.formations.productionSemences,
      alimentationSaine: member.formations.alimentationSaine,
      eah: member.formations.eah,
      conservationProduits: member.formations.conservationProduits,
      transformationProduits: member.formations.transformationProduits,
      genre: member.formations.genre,
      epracc: member.formations.epracc,
      autre: member.formations.autre,
    });
    setIsModalOpen(true);
  }

  function handleDelete(member: Member) {
    setDeleteCandidate(member);
  }

  async function confirmDelete() {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    try {
      await deleteMember(deleteCandidate.id);
      addNotification(`Membre placé dans la corbeille.`, "success");
      setDeleteCandidate(null);
    } catch (err: any) {
      addNotification(err.message || "Erreur lors de la suppression.", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formValues.name.trim()) {
      addNotification("Le nom est obligatoire.", "warning");
      return;
    }

    // Compute training validations
    const agro = formFormations.eau && formFormations.sol && formFormations.vegetaux;
    const nutri = formFormations.alimentationSaine && formFormations.eah;
    const auto =
      formFormations.gestionSimplifiee &&
      agro &&
      formFormations.productionSemences &&
      nutri &&
      formFormations.conservationProduits &&
      formFormations.transformationProduits &&
      formFormations.genre &&
      formFormations.epracc;

    const formations = {
      ...formFormations,
      agroecologie: agro,
      nutrition: nutri,
    };

    setIsSaving(true);
    try {
      if (selectedMember) {
        await updateMember({
          ...selectedMember,
          ...formValues,
          formations,
          autonome: auto,
        });
        addNotification(`Modifications enregistrées.`, "success");
      } else {
        const nextId = Math.max(0, ...members.map((m) => m.id)) + 1;
        await addMember({
          id: nextId,
          ...formValues,
          formations,
          autonome: auto,
        });
        addNotification(`Membre ajouté avec succès.`, "success");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      addNotification(err.message || "Erreur lors de l'enregistrement.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  function handleExport() {
    const escapeCsvValue = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csvRows = [
      ["ID", "Nom", "Genre", "Age", "GS", "Réseau", "Chef de Ménage", "N° de Ménage", "Adresse", "Responsabilité", "Autonome"],
      ...filteredMembers.map((m) => [
        m.id.toString(),
        m.name,
        m.sexe,
        m.age.toString(),
        m.groupName,
        m.reseau,
        m.chefMenage,
        m.noMenage,
        `${m.village}, ${m.fokontany}, ${m.commune}`,
        m.responsabilite,
        m.autonome ? "Oui" : "Non",
      ]),
    ];
    const csvContent = csvRows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `membres-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    URL.revokeObjectURL(downloadUrl);
    
    addNotification("Export CSV terminé avec succès.", "success");
  }

  return (
    <>
      {/* Dynamic Filters for supervisor / admin roles */}
      {canViewAllRegion && (
        <div className="panel no-print" style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 200px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Supervision : Socio-Organisateur (SO)</span>
              <select
                value={selectedSoId}
                onChange={(e) => setSelectedSoId(e.target.value)}
                style={{ padding: "10px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--surface)" }}
              >
                <option value="">Tous les Socio-Organisateurs (Global)</option>
                {sosList.map((so) => (
                  <option key={so.id} value={so.id.toString()}>
                    {so.prenom} {so.nom} ({so.commune})
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 200px" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Filtrer par Commune</span>
              <select
                value={selectedCommune}
                onChange={(e) => setSelectedCommune(e.target.value)}
                style={{ padding: "10px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--surface)" }}
              >
                <option value="">Toutes les communes</option>
                {communesList.map((com) => (
                  <option key={com} value={com}>
                    {com}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <Card title="Membres Enregistrés" value={activeCount.toString()} hint="Total des personnes" />
        <Card title="Membres Autonomes" value={autonomousCount.toString()} hint={`${activeCount > 0 ? ((autonomousCount/activeCount)*100).toFixed(0) : 0}% du total`} tone="accent" />
        <Card title="Femmes Associées" value={femaleCount.toString()} hint={`${activeCount > 0 ? ((femaleCount/activeCount)*100).toFixed(0) : 0}% de participation`} />
      </div>

      <div className="table-wrapper">
        <div className="table-panel-header">
          <div>
            <h3>Registre Général ({filteredMembers.length})</h3>
          </div>
        </div>
        <div className="table-actions">
          <div className="page-actions">
            {canAdd && (
              <Button onClick={openAddModal}>
                + Ajouter un membre
              </Button>
            )}
            {canPrint && (
              <Button variant="ghost" onClick={handlePrint}>
                Imprimer
              </Button>
            )}
            {canExport && (
              <Button variant="ghost" onClick={handleExport}>
                Exporter CSV
              </Button>
            )}
          </div>
        </div>

        <PrintLayout title="Registre Général des Membres" totalRecords={filteredMembers.length} />

        <table className="data-table">
          <thead>
            <tr>
              <th>Nom / Sexe</th>
              <th>Âge</th>
              <th>Groupe (GS)</th>
              <th>Réseau</th>
              <th>Responsabilité</th>
              <th>Agroécologie</th>
              <th>Nutrition</th>
              <th>Autonome</th>
              <th className="actions-heading no-print">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((m) => (
              <tr key={m.id}>
                <td>
                  <strong>{m.name}</strong>{" "}
                  <span className={`status-pill small-pill ${m.sexe === "F" ? "pill-female" : "pill-male"}`}>
                    {m.sexe}
                  </span>
                </td>
                <td>{m.age} ans</td>
                <td>{m.groupName}</td>
                <td>{m.reseau || "-"}</td>
                <td>{m.responsabilite || "Simple membre"}</td>
                <td>
                  {m.formations.agroecologie ? (
                    <span className="status-badge valid"><span className="emoji-icon">🌱</span> Validé</span>
                  ) : (
                    <span className="status-badge pending">Non validé</span>
                  )}
                </td>
                <td>
                  {m.formations.nutrition ? (
                    <span className="status-badge valid"><span className="emoji-icon">🍎</span> Validé</span>
                  ) : (
                    <span className="status-badge pending">Non validé</span>
                  )}
                </td>
                <td>
                  {m.autonome ? (
                    <span className="status-badge success"><span className="emoji-icon">🏆</span> Autonome</span>
                  ) : (
                    <span className="status-badge neutral">-</span>
                  )}
                </td>
                <td className="no-print">
                  <div className="row-actions">
                    <button className="button edit small" onClick={() => setDetailsMember(m)}>
                      Fiche Details
                    </button>
                    {canEdit && (
                      <button className="button edit small" onClick={() => openEditModal(m)}>
                        Éditer
                      </button>
                    )}
                    {canDelete && (
                      <button className="button ghost small danger" onClick={() => handleDelete(m)}>
                        Suppr.
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL: ADD / EDIT MEMBER */}
      {isModalOpen ? (
        <Modal
          title={selectedMember ? "Modifier le membre" : "Ajouter un membre"}
          onClose={() => setIsModalOpen(false)}
        >
          <form className="modal-form scrollable-form" onSubmit={handleSubmit}>
            <div className="form-group flex-2">
              <label>Nom Complet
                <input
                  type="text"
                  value={formValues.name}
                  onChange={(e) => setFormValues((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </label>
              <div className="flex-row">
                <label>Genre
                  <select
                    value={formValues.sexe}
                    onChange={(e) => setFormValues((p) => ({ ...p, sexe: e.target.value as "M" | "F" }))}
                  >
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                  </select>
                </label>
                <label>Âge
                  <input
                    type="number"
                    value={formValues.age}
                    onChange={(e) => setFormValues((p) => ({ ...p, age: parseInt(e.target.value) || 0 }))}
                    required
                  />
                </label>
              </div>
            </div>

            <div className="form-group flex-2">
              <div className="flex-row">
                <label>N° Ménage
                  <input
                    type="text"
                    value={formValues.noMenage}
                    onChange={(e) => setFormValues((p) => ({ ...p, noMenage: e.target.value }))}
                  />
                </label>
                <label>Chef de Ménage
                  <input
                    type="text"
                    value={formValues.chefMenage}
                    onChange={(e) => setFormValues((p) => ({ ...p, chefMenage: e.target.value }))}
                  />
                </label>
              </div>
            </div>

            <div className="form-group border-top">
              <h3>Organisation & Localisation</h3>
              <div className="flex-row">
                <label>Réseau
                  <input
                    type="text"
                    value={formValues.reseau}
                    onChange={(e) => setFormValues((p) => ({ ...p, reseau: e.target.value }))}
                  />
                </label>
                <label>Responsabilité
                  <input
                    type="text"
                    value={formValues.responsabilite}
                    onChange={(e) => setFormValues((p) => ({ ...p, responsabilite: e.target.value }))}
                  />
                </label>
              </div>
              <div className="flex-row">
                <label>Nom du GS
                  <input
                    type="text"
                    value={formValues.groupName}
                    onChange={(e) => setFormValues((p) => ({ ...p, groupName: e.target.value }))}
                  />
                </label>
                <label>Date création du GS
                  <input
                    type="date"
                    value={formValues.groupCreationDate}
                    onChange={(e) => setFormValues((p) => ({ ...p, groupCreationDate: e.target.value }))}
                  />
                </label>
              </div>
              <div className="flex-row">
                <label>Village
                  <input
                    type="text"
                    value={formValues.village}
                    onChange={(e) => setFormValues((p) => ({ ...p, village: e.target.value }))}
                  />
                </label>
                <label>Fokontany
                  <input
                    type="text"
                    value={formValues.fokontany}
                    onChange={(e) => setFormValues((p) => ({ ...p, fokontany: e.target.value }))}
                  />
                </label>
              </div>
              <label>Commune Rurale
                <input
                  type="text"
                  value={formValues.commune}
                  onChange={(e) => setFormValues((p) => ({ ...p, commune: e.target.value }))}
                />
              </label>
            </div>

            <div className="form-group border-top">
              <h3>Suivi des Formations</h3>
              <div className="checkbox-grid">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.gestionSimplifiee}
                    onChange={(e) => setFormFormations((p) => ({ ...p, gestionSimplifiee: e.target.checked }))}
                  />
                  Gestion Simplifiée
                </label>
                
                <h4 style={{ margin: "10px 0 5px", gridColumn: "1 / -1" }}>Agroécologie</h4>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.eau}
                    onChange={(e) => setFormFormations((p) => ({ ...p, eau: e.target.checked }))}
                  />
                  Gestion Eau
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.sol}
                    onChange={(e) => setFormFormations((p) => ({ ...p, sol: e.target.checked }))}
                  />
                  Gestion Sol
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.vegetaux}
                    onChange={(e) => setFormFormations((p) => ({ ...p, vegetaux: e.target.checked }))}
                  />
                  Gestion Végétaux
                </label>
                
                <h4 style={{ margin: "10px 0 5px", gridColumn: "1 / -1" }}>Nutrition</h4>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.alimentationSaine}
                    onChange={(e) => setFormFormations((p) => ({ ...p, alimentationSaine: e.target.checked }))}
                  />
                  Alimentation Saine
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.eah}
                    onChange={(e) => setFormFormations((p) => ({ ...p, eah: e.target.checked }))}
                  />
                  EAH
                </label>

                <h4 style={{ margin: "10px 0 5px", gridColumn: "1 / -1" }}>Autres Paquets et Options</h4>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.productionSemences}
                    onChange={(e) => setFormFormations((p) => ({ ...p, productionSemences: e.target.checked }))}
                  />
                  Production de Semences
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.conservationProduits}
                    onChange={(e) => setFormFormations((p) => ({ ...p, conservationProduits: e.target.checked }))}
                  />
                  Conservation des Produits
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.transformationProduits}
                    onChange={(e) => setFormFormations((p) => ({ ...p, transformationProduits: e.target.checked }))}
                  />
                  Transformation des Produits
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.genre}
                    onChange={(e) => setFormFormations((p) => ({ ...p, genre: e.target.checked }))}
                  />
                  Thématique Genre
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formFormations.epracc}
                    onChange={(e) => setFormFormations((p) => ({ ...p, epracc: e.target.checked }))}
                  />
                  EPRACC
                </label>

                <label style={{ gridColumn: "1 / -1", marginTop: "10px" }}>Autre Formation (Libre)
                  <input
                    type="text"
                    value={formFormations.autre}
                    placeholder="Ex: Pisciculture, Élevage..."
                    onChange={(e) => setFormFormations((p) => ({ ...p, autre: e.target.value }))}
                  />
                </label>
              </div>
            </div>

            <div className="modal-actions" style={{ borderTop: "1px solid var(--border)", paddingTop: "14px" }}>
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

      {/* MODAL: DETAILS / MEMBER FACT-SHEET */}
      {detailsMember ? (
        <Modal title={`Fiche Individuelle - ${detailsMember.name}`} onClose={() => setDetailsMember(null)}>
          <div className="details-card-body">
            <div className="details-header-info">
              <span className={`status-pill ${detailsMember.sexe === "F" ? "pill-female" : "pill-male"}`}>
                Genre : {detailsMember.sexe === "F" ? "Femme" : "Homme"}
              </span>
              <span className="status-pill">{detailsMember.age} ans</span>
              {detailsMember.autonome ? (
                <span className="status-badge success font-big">🏆 Membre Autonome</span>
              ) : (
                <span className="status-badge neutral font-big">En cours d'accompagnement</span>
              )}
            </div>

            <hr className="divider" />

            <div className="details-section">
              <h4>Ménage & Logement</h4>
              <p><strong>N° Ménage :</strong> {detailsMember.noMenage || "Non spécifié"}</p>
              <p><strong>Chef de Ménage :</strong> {detailsMember.chefMenage || "-"}</p>
              <p><strong>Localisation :</strong> {detailsMember.village}, FKT {detailsMember.fokontany}, Commune {detailsMember.commune}</p>
            </div>

            <div className="details-section">
              <h4>Rattachements Structurels</h4>
              <p><strong>Groupe de Solidarité (GS) :</strong> {detailsMember.groupName || "-"}</p>
              <p><strong>Date de Création GS :</strong> {detailsMember.groupCreationDate || "-"}</p>
              <p><strong>Réseau Associé :</strong> {detailsMember.reseau || "-"}</p>
              <p><strong>Responsabilité :</strong> {detailsMember.responsabilite || "Simple membre"}</p>
            </div>

            <div className="details-section">
              <h4>Détail des Formations Suivies (15 thèmes)</h4>
              <div className="skills-checklist">
                <div className={`skill-item ${detailsMember.formations.gestionSimplifiee ? "done" : ""}`}>
                  <span>📖 Gestion Simplifiée</span>
                  <strong>{detailsMember.formations.gestionSimplifiee ? "Validé" : "Non suivi"}</strong>
                </div>

                <div className="skill-group-box">
                  <h5>Agroécologie {detailsMember.formations.agroecologie ? "(Valide 🌱)" : "(Incomplet)"}</h5>
                  <div className={`skill-item sub ${detailsMember.formations.eau ? "done" : ""}`}>
                    <span>• Gestion de l'Eau</span>
                    <strong>{detailsMember.formations.eau ? "Validé" : "Non suivi"}</strong>
                  </div>
                  <div className={`skill-item sub ${detailsMember.formations.sol ? "done" : ""}`}>
                    <span>• Gestion du Sol</span>
                    <strong>{detailsMember.formations.sol ? "Validé" : "Non suivi"}</strong>
                  </div>
                  <div className={`skill-item sub ${detailsMember.formations.vegetaux ? "done" : ""}`}>
                    <span>• Gestion des Végétaux</span>
                    <strong>{detailsMember.formations.vegetaux ? "Validé" : "Non suivi"}</strong>
                  </div>
                </div>

                <div className={`skill-item ${detailsMember.formations.productionSemences ? "done" : ""}`}>
                  <span>🌾 Production de Semences</span>
                  <strong>{detailsMember.formations.productionSemences ? "Validé" : "Non suivi"}</strong>
                </div>

                <div className="skill-group-box">
                  <h5>Nutrition {detailsMember.formations.nutrition ? "(Valide 🍎)" : "(Incomplet)"}</h5>
                  <div className={`skill-item sub ${detailsMember.formations.alimentationSaine ? "done" : ""}`}>
                    <span>• Alimentation Saine</span>
                    <strong>{detailsMember.formations.alimentationSaine ? "Validé" : "Non suivi"}</strong>
                  </div>
                  <div className={`skill-item sub ${detailsMember.formations.eah ? "done" : ""}`}>
                    <span>• EAH (Hygiène & Eau)</span>
                    <strong>{detailsMember.formations.eah ? "Validé" : "Non suivi"}</strong>
                  </div>
                </div>

                <div className={`skill-item ${detailsMember.formations.conservationProduits ? "done" : ""}`}>
                  <span>🏺 Conservation des Produits</span>
                  <strong>{detailsMember.formations.conservationProduits ? "Validé" : "Non suivi"}</strong>
                </div>
                <div className={`skill-item ${detailsMember.formations.transformationProduits ? "done" : ""}`}>
                  <span>🧪 Transformation des Produits</span>
                  <strong>{detailsMember.formations.transformationProduits ? "Validé" : "Non suivi"}</strong>
                </div>
                <div className={`skill-item ${detailsMember.formations.genre ? "done" : ""}`}>
                  <span>👥 Thématique Genre</span>
                  <strong>{detailsMember.formations.genre ? "Validé" : "Non suivi"}</strong>
                </div>
                <div className={`skill-item ${detailsMember.formations.epracc ? "done" : ""}`}>
                  <span>⛈️ EPRACC</span>
                  <strong>{detailsMember.formations.epracc ? "Validé" : "Non suivi"}</strong>
                </div>

                {detailsMember.formations.autre ? (
                  <div className="skill-item done">
                    <span>⚡ Autre : {detailsMember.formations.autre}</span>
                    <strong>Validé</strong>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="modal-actions" style={{ marginTop: "20px" }}>
              <button type="button" className="button primary" onClick={() => setDetailsMember(null)}>
                Fermer
              </button>
            </div>
          </div>
        </Modal>
      ) : null}

      {/* CONFIRM DELETE */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        itemName={deleteCandidate?.name}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCandidate(null)}
        isConfirming={isDeleting}
      />
    </>
  );
}
