"use client";

import { useMemo, useState } from "react";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useNotification } from "@/context/NotificationContext";
import { Member, SolidariteGroup, Network, User } from "@/lib/types";

type TrashItem = {
  id: string | number;
  name: string;
  type: "Membre" | "Groupe de Solidarité" | "Réseau" | "Utilisateur";
  deletedAt: string;
  deletedBy?: number;
  originalItem: Member | SolidariteGroup | Network | User;
};

export default function CorbeilleManager() {
  const { deletedMembers, deletedGroups, deletedNetworks, restoreMember, permanentlyDeleteMember, restoreGroup, permanentlyDeleteGroup, restoreNetwork, permanentlyDeleteNetwork } = useData();
  const { deletedUsers, restoreUser, permanentlyDeleteUser, users } = useAuth();
  const { addNotification } = useNotification();

  const [deleteCandidate, setDeleteCandidate] = useState<TrashItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const trashItems: TrashItem[] = useMemo(() => {
    const list: TrashItem[] = [];
    
    deletedMembers.forEach(m => list.push({
      id: m.id,
      name: m.name,
      type: "Membre",
      deletedAt: m.deletedAt || "",
      deletedBy: m.deletedBy,
      originalItem: m
    }));

    deletedGroups.forEach(g => list.push({
      id: g.name,
      name: g.name,
      type: "Groupe de Solidarité",
      deletedAt: g.deletedAt || "",
      deletedBy: g.deletedBy,
      originalItem: g
    }));

    deletedNetworks.forEach(n => list.push({
      id: n.name,
      name: n.name,
      type: "Réseau",
      deletedAt: n.deletedAt || "",
      deletedBy: n.deletedBy,
      originalItem: n
    }));

    deletedUsers.forEach(u => list.push({
      id: u.id,
      name: u.nom + " " + u.prenom,
      type: "Utilisateur",
      deletedAt: u.deletedAt || "",
      deletedBy: u.deletedBy,
      originalItem: u
    }));

    // Sort by most recently deleted
    return list.sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime());
  }, [deletedMembers, deletedGroups, deletedNetworks, deletedUsers]);

  const getDeletedByName = (userId?: number) => {
    if (!userId) return "Inconnu";
    const user = users.find(u => u.id === userId);
    return user ? `${user.prenom} ${user.nom}` : "Inconnu";
  };

  const handleRestore = (item: TrashItem) => {
    if (item.type === "Membre") {
      restoreMember(item.id as number);
    } else if (item.type === "Groupe de Solidarité") {
      restoreGroup(item.id as string);
    } else if (item.type === "Réseau") {
      restoreNetwork(item.id as string);
    } else if (item.type === "Utilisateur") {
      restoreUser(item.id as number);
    }
    addNotification(`${item.type} "${item.name}" restauré avec succès.`, "success");
  };

  const confirmHardDelete = async () => {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    await new Promise(r => setTimeout(r, 600));

    if (deleteCandidate.type === "Membre") {
      permanentlyDeleteMember(deleteCandidate.id as number);
    } else if (deleteCandidate.type === "Groupe de Solidarité") {
      permanentlyDeleteGroup(deleteCandidate.id as string);
    } else if (deleteCandidate.type === "Réseau") {
      permanentlyDeleteNetwork(deleteCandidate.id as string);
    } else if (deleteCandidate.type === "Utilisateur") {
      permanentlyDeleteUser(deleteCandidate.id as number);
    }

    addNotification(`${deleteCandidate.type} "${deleteCandidate.name}" supprimé définitivement.`, "success");
    setIsDeleting(false);
    setDeleteCandidate(null);
  };

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Corbeille</p>
          <h2>Éléments supprimés ({trashItems.length})</h2>
        </div>
      </div>

      <p className="section-copy" style={{ marginBottom: "20px" }}>
        Les éléments placés dans la corbeille ne sont plus visibles dans les listes principales. Vous pouvez les restaurer ou les supprimer définitivement.
      </p>

      <div className="table-wrapper">
        {trashItems.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom de l'élément</th>
                <th>Type</th>
                <th>Supprimé par</th>
                <th>Date de suppression</th>
                <th className="actions-heading">Actions</th>
              </tr>
            </thead>
            <tbody>
              {trashItems.map((item) => (
                <tr key={`${item.type}-${item.id}`}>
                  <td><strong>{item.name}</strong></td>
                  <td>
                    <span className="status-pill small-pill" style={{ background: "var(--background-alt)" }}>
                      {item.type}
                    </span>
                  </td>
                  <td>{getDeletedByName(item.deletedBy)}</td>
                  <td>
                    {item.deletedAt ? new Date(item.deletedAt).toLocaleString("fr-FR", { 
                        day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" 
                      }) : "-"}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="button edit small" onClick={() => handleRestore(item)} title="Restaurer cet élément">
                        ↩ Restaurer
                      </button>
                      <button className="button ghost small danger" onClick={() => setDeleteCandidate(item)} title="Supprimer de façon permanente">
                        Definitif
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🗑️</div>
            <h3>La corbeille est vide</h3>
            <p>Aucun élément n'a été supprimé pour le moment.</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteCandidate}
        itemName={deleteCandidate?.name}
        isHardDelete={true}
        onConfirm={confirmHardDelete}
        onCancel={() => setDeleteCandidate(null)}
        isConfirming={isDeleting}
      />
    </section>
  );
}
