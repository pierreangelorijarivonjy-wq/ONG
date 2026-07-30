"use client";

import { useMemo, useState } from "react";
import Modal from "@/components/Modal/Modal";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";
import { useSearch } from "@/components/Layout/SearchContext";
import { useNotification } from "@/context/NotificationContext";
import Button from "@/components/UI/Button";
import { useData } from "@/context/DataContext";
import { SolidariteGroup } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";
import PrintLayout from "@/components/PrintLayout/PrintLayout";

export default function GroupesPage() {
  const { searchQuery } = useSearch();
  const { groups, addGroup, updateGroup, deleteGroup } = useData();
  const { currentUser } = useAuth();
  const { addNotification } = useNotification();
  
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canAdd = hasPermission(currentUser, "ajouter");
  const canEdit = hasPermission(currentUser, "modifier");
  const canDelete = hasPermission(currentUser, "supprimer");
  const canExport = hasPermission(currentUser, "exporter");
  const canPrint = hasPermission(currentUser, "imprimer");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<SolidariteGroup | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<SolidariteGroup | null>(null);
  
  const [formValues, setFormValues] = useState({
    name: "",
    village: "",
    fokontany: "",
    membersCount: 0,
    femmesCount: 0,
    hommesCount: 0,
    menagesCount: 0,
  });

  function normalizeSearch(value: string) {
    return value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  }

  const filteredGroups = useMemo(() => {
    const globalQuery = normalizeSearch(searchQuery);
    return groups.filter((group) => {
      const text = normalizeSearch(`${group.name} ${group.village} ${group.fokontany}`);
      return !globalQuery || text.includes(globalQuery);
    });
  }, [groups, searchQuery]);

  function openAddModal() {
    setSelectedGroup(null);
    setFormValues({
      name: "",
      village: "",
      fokontany: "",
      membersCount: 0,
      femmesCount: 0,
      hommesCount: 0,
      menagesCount: 0,
    });
    setIsModalOpen(true);
  }

  function openEditModal(group: SolidariteGroup) {
    setSelectedGroup(group);
    setFormValues({
      name: group.name,
      village: group.village,
      fokontany: group.fokontany,
      membersCount: group.membersCount,
      femmesCount: group.femmesCount,
      hommesCount: group.hommesCount,
      menagesCount: group.menagesCount,
    });
    setIsModalOpen(true);
  }

  function handleDelete(group: SolidariteGroup) {
    setDeleteCandidate(group);
  }

  async function confirmDelete() {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    try {
      await deleteGroup(deleteCandidate.name);
      addNotification("Groupe placé dans la corbeille.", "success");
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
      addNotification("Le nom du groupe est obligatoire.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      if (selectedGroup) {
        await updateGroup(selectedGroup.name, formValues);
        addNotification("Groupe mis à jour avec succès.", "success");
      } else {
        await addGroup(formValues);
        addNotification("Groupe créé avec succès.", "success");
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
    const escapeCsvValue = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const csvRows = [
      ["Nom du GS", "Village", "Fokontany", "Total Membres", "Femmes", "Hommes", "Ménages"],
      ...filteredGroups.map((g) => [
        g.name,
        g.village,
        g.fokontany,
        g.membersCount.toString(),
        g.femmesCount.toString(),
        g.hommesCount.toString(),
        g.menagesCount.toString(),
      ]),
    ];
    const csvContent = csvRows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `groupes-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    URL.revokeObjectURL(downloadUrl);
    
    addNotification("Export CSV terminé avec succès.", "success");
  }

  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Organisation interne</p>
          <h2>Groupes de Solidarité (GS)</h2>
        </div>
      </div>

      <div className="section-actions">
        <div className="page-actions">
          {canAdd && (
            <Button onClick={openAddModal}>
              + Nouveau groupe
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

      <div className="table-wrapper">
        <PrintLayout title="Groupes de Solidarité (GS)" totalRecords={filteredGroups.length} />
        {filteredGroups.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom du GS</th>
                <th>Adresse Localité</th>
                <th>Membres (Total)</th>
                <th>Femmes (F)</th>
                <th>Hommes (H)</th>
                <th>Ménages distincts</th>
                <th className="actions-heading no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGroups.map((group) => (
                <tr key={group.name}>
                  <td><strong>{group.name}</strong></td>
                  <td>{group.village ? `${group.village} (FKT ${group.fokontany})` : "-"}</td>
                  <td>{group.membersCount} membres</td>
                  <td style={{ color: "#be185d", fontWeight: "600" }}>{group.femmesCount} F</td>
                  <td style={{ color: "#0369a1", fontWeight: "600" }}>{group.hommesCount} H</td>
                  <td>{group.menagesCount} foyers</td>
                  <td className="no-print">
                    {canEdit || canDelete ? (
                      <div className="row-actions">
                        {canEdit && (
                          <button className="button edit small" onClick={() => openEditModal(group)}>
                            Modifier
                          </button>
                        )}
                        {canDelete && (
                          <button className="button ghost small danger" onClick={() => handleDelete(group)}>
                            Supprimer
                          </button>
                        )}
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Aucun groupe trouvé ou importé.</p>
        )}
      </div>

      {isModalOpen ? (
        <Modal title={selectedGroup ? "Modifier le groupe" : "Nouveau groupe"} onClose={() => setIsModalOpen(false)}>
          <form className="modal-form scrollable-form" onSubmit={handleSubmit}>
            <div className="form-group flex-2">
              <label>Nom du groupe de solidarité (GS)
                <input
                  type="text"
                  value={formValues.name}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
              </label>
              
              <div className="flex-row">
                <label>Village
                  <input
                    type="text"
                    value={formValues.village}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, village: event.target.value }))}
                  />
                </label>
                <label>Fokontany
                  <input
                    type="text"
                    value={formValues.fokontany}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, fokontany: event.target.value }))}
                  />
                </label>
              </div>
            </div>

            <div className="form-group border-top">
              <h3>Membres & Ménages</h3>
              <div className="flex-row">
                <label>Membres (Total)
                  <input
                    type="number"
                    value={formValues.membersCount}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, membersCount: parseInt(event.target.value) || 0 }))}
                  />
                </label>
                <label>Ménages (Foyers)
                  <input
                    type="number"
                    value={formValues.menagesCount}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, menagesCount: parseInt(event.target.value) || 0 }))}
                  />
                </label>
              </div>
              
              <div className="flex-row">
                <label>Femmes (F)
                  <input
                    type="number"
                    value={formValues.femmesCount}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, femmesCount: parseInt(event.target.value) || 0 }))}
                  />
                </label>
                <label>Hommes (H)
                  <input
                    type="number"
                    value={formValues.hommesCount}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, hommesCount: parseInt(event.target.value) || 0 }))}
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

      <ConfirmDialog
        isOpen={!!deleteCandidate}
        itemName={deleteCandidate?.name}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteCandidate(null)}
        isConfirming={isDeleting}
      />
    </section>
  );
}
