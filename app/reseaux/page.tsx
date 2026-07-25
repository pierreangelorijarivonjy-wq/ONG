"use client";

import { useMemo, useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useSearch } from "@/components/Layout/SearchContext";
import { useData } from "@/context/DataContext";
import { Network } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { hasPermission } from "@/lib/permissions";

export default function ReseauxPage() {
  const { searchQuery } = useSearch();
  const { networks, addNetwork, updateNetwork, deleteNetwork } = useData();
  const { currentUser } = useAuth();

  const canAdd = hasPermission(currentUser, "ajouter");
  const canEdit = hasPermission(currentUser, "modifier");
  const canDelete = hasPermission(currentUser, "supprimer");
  const canExport = hasPermission(currentUser, "exporter");
  const canPrint = hasPermission(currentUser, "imprimer");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState<Network | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Network | null>(null);

  const [formValues, setFormValues] = useState({
    name: "",
    gsMembersString: "",
    femmesCount: 0,
    hommesCount: 0,
    menagesCount: 0,
    devActivity: false,
    plaidoyer: false,
    devPlan: false,
    autonome: false,
  });

  function normalizeSearch(value: string) {
    return value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  }

  const filteredNetworks = useMemo(() => {
    const globalQuery = normalizeSearch(searchQuery);
    return networks.filter((network) => {
      const text = normalizeSearch(`${network.name} ${network.gsMembers.join(" ")}`);
      return !globalQuery || text.includes(globalQuery);
    });
  }, [networks, searchQuery]);

  function openAddModal() {
    setSelectedNetwork(null);
    setFormValues({
      name: "",
      gsMembersString: "",
      femmesCount: 0,
      hommesCount: 0,
      menagesCount: 0,
      devActivity: false,
      plaidoyer: false,
      devPlan: false,
      autonome: false,
    });
    setIsModalOpen(true);
  }

  function openEditModal(network: Network) {
    setSelectedNetwork(network);
    setFormValues({
      name: network.name,
      gsMembersString: network.gsMembers.join(", "),
      femmesCount: network.femmesCount,
      hommesCount: network.hommesCount,
      menagesCount: network.menagesCount,
      devActivity: network.devActivity,
      plaidoyer: network.plaidoyer,
      devPlan: network.devPlan,
      autonome: network.autonome,
    });
    setIsModalOpen(true);
  }

  function handleDelete(network: Network) {
    setDeleteCandidate(network);
  }

  function confirmDelete() {
    if (!deleteCandidate) return;
    deleteNetwork(deleteCandidate.name);
    setDeleteCandidate(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formValues.name.trim()) return;

    // Convert comma string to list of groups
    const gsMembers = formValues.gsMembersString
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const networkPayload: Network = {
      name: formValues.name.trim(),
      gsMembers,
      femmesCount: formValues.femmesCount,
      hommesCount: formValues.hommesCount,
      menagesCount: formValues.menagesCount,
      devActivity: formValues.devActivity,
      plaidoyer: formValues.plaidoyer,
      devPlan: formValues.devPlan,
      autonome: formValues.autonome,
    };

    if (selectedNetwork) {
      updateNetwork(selectedNetwork.name, networkPayload);
    } else {
      addNetwork(networkPayload);
    }

    setIsModalOpen(false);
  }

  function handlePrint() {
    window.print();
  }

  function handleExport() {
    const escapeCsvValue = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const csvRows = [
      ["Nom du Réseau", "Solidarités GS associées", "Femmes (F)", "Hommes (H)", "Ménages", "Activités dév.", "Plaidoyer", "Plan dév.", "Autonome"],
      ...filteredNetworks.map((n) => [
        n.name,
        n.gsMembers.join(" | "),
        n.femmesCount.toString(),
        n.hommesCount.toString(),
        n.menagesCount.toString(),
        n.devActivity ? "Oui" : "Non",
        n.plaidoyer ? "Oui" : "Non",
        n.devPlan ? "Oui" : "Non",
        n.autonome ? "Oui" : "Non",
      ]),
    ];
    const csvContent = csvRows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `reseaux-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    URL.revokeObjectURL(downloadUrl);
  }

  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Réseau institutionnel</p>
          <h2>Réseaux d'Appartenance</h2>
        </div>
      </div>

      <div className="section-actions">
        <div className="page-actions">
          {canAdd && (
            <button className="button primary" onClick={openAddModal}>
              + Nouveau réseau
            </button>
          )}
          {canPrint && (
            <button className="button ghost" onClick={handlePrint}>
              Imprimer
            </button>
          )}
          {canExport && (
            <button className="button ghost" onClick={handleExport}>
              Exporter CSV
            </button>
          )}
        </div>
      </div>

      <div className="table-wrapper">
        {filteredNetworks.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom du Réseau</th>
                <th>Groupes (GS) Membres</th>
                <th>Femmes (F)</th>
                <th>Hommes (H)</th>
                <th>Ménages</th>
                <th>Indicateurs</th>
                <th>Statut</th>
                <th className="actions-heading">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredNetworks.map((network) => (
                <tr key={network.name}>
                  <td><strong>{network.name}</strong></td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {network.gsMembers.map((gs) => (
                        <span key={gs} className="status-pill small-pill" style={{ background: "#eaeaea", color: "#333" }}>
                          {gs}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ color: "#be185d", fontWeight: "600" }}>{network.femmesCount} F</td>
                  <td style={{ color: "#0369a1", fontWeight: "600" }}>{network.hommesCount} H</td>
                  <td>{network.menagesCount} foyers</td>
                  <td>
                    <div style={{ display: "flex", gap: "6px", fontSize: "0.8rem", color: "#666" }}>
                      {network.devActivity && <span>Dév ✔</span>}
                      {network.plaidoyer && <span>Plaido ✔</span>}
                      {network.devPlan && <span>Plan ✔</span>}
                    </div>
                  </td>
                  <td>
                    {network.autonome ? (
                      <span className="status-badge success">🏆 Autonome</span>
                    ) : (
                      <span className="status-badge pending">Accompagné</span>
                    )}
                  </td>
                  <td>
                    {canEdit || canDelete ? (
                      <div className="row-actions">
                        {canEdit && (
                          <button className="button edit small" onClick={() => openEditModal(network)}>
                            Modifier
                          </button>
                        )}
                        {canDelete && (
                          <button className="button ghost small danger" onClick={() => handleDelete(network)}>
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
          <p>Aucun réseau trouvé ou importé.</p>
        )}
      </div>

      {isModalOpen ? (
        <Modal title={selectedNetwork ? "Modifier le réseau" : "Nouveau réseau"} onClose={() => setIsModalOpen(false)}>
          <form className="modal-form scrollable-form" onSubmit={handleSubmit}>
            <div className="form-group flex-2">
              <label>Nom du réseau
                <input
                  type="text"
                  value={formValues.name}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
              </label>
              <label>Groupes Solidarité (GS) associés (séparés par des virgules)
                <input
                  type="text"
                  value={formValues.gsMembersString}
                  placeholder="Ex: FAHASOAVANA, FITAHIANA, FAHARETANA"
                  onChange={(event) => setFormValues((prev) => ({ ...prev, gsMembersString: event.target.value }))}
                />
              </label>
            </div>

            <div className="form-group border-top">
              <h3>Membres & Ménages</h3>
              <div className="flex-row">
                <label>Membres Femmes (F)
                  <input
                    type="number"
                    value={formValues.femmesCount}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, femmesCount: parseInt(event.target.value) || 0 }))}
                  />
                </label>
                <label>Membres Hommes (H)
                  <input
                    type="number"
                    value={formValues.hommesCount}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, hommesCount: parseInt(event.target.value) || 0 }))}
                  />
                </label>
              </div>
              <label>Nombre de Ménages
                <input
                  type="number"
                  value={formValues.menagesCount}
                  onChange={(event) => setFormValues((prev) => ({ ...prev, menagesCount: parseInt(event.target.value) || 0 }))}
                />
              </label>
            </div>

            <div className="form-group border-top">
              <h3>Volets d'activités & Indicateurs</h3>
              <div className="checkbox-grid">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formValues.devActivity}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, devActivity: event.target.checked }))}
                  />
                  Activité de développement
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formValues.plaidoyer}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, plaidoyer: event.target.checked }))}
                  />
                  Plaidoyer
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formValues.devPlan}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, devPlan: event.target.checked }))}
                  />
                  Plan de développement
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formValues.autonome}
                    onChange={(event) => setFormValues((prev) => ({ ...prev, autonome: event.target.checked }))}
                  />
                  Réseau Autonome
                </label>
              </div>
            </div>

            <div className="modal-actions" style={{ borderTop: "1px solid var(--border)", paddingTop: "14px" }}>
              <button type="button" className="button ghost" onClick={() => setIsModalOpen(false)}>
                Annuler
              </button>
              <button type="submit" className="button primary">
                Enregistrer
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {deleteCandidate ? (
        <Modal title="" onClose={() => setDeleteCandidate(null)}>
          <div className="confirm-body">
            <p>Voulez-vous vraiment supprimer le réseau "{deleteCandidate.name}" ?</p>
            <div className="confirm-actions">
              <button type="button" className="button ghost" onClick={() => setDeleteCandidate(null)}>
                Non
              </button>
              <button type="button" className="button danger" onClick={confirmDelete}>
                Oui, Supprimer
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}
