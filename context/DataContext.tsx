"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { Member, SolidariteGroup, Network } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { membersService } from "@/services/members.service";
import { groupsService } from "@/services/groups.service";
import { networksService } from "@/services/networks.service";
import { activityService } from "@/services/activity.service";

interface DataContextType {
  members: Member[];
  groups: SolidariteGroup[];
  networks: Network[];
  deletedMembers: Member[];
  deletedGroups: SolidariteGroup[];
  deletedNetworks: Network[];
  isLoading: boolean;
  importExcelData: (
    newMembers: Member[],
    newGroups: SolidariteGroup[],
    newNetworks: Network[]
  ) => Promise<void>;
  resetData: () => void; // no-op en mode API
  addMember: (member: Member) => Promise<void>;
  updateMember: (member: Member) => Promise<void>;
  deleteMember: (memberId: number) => Promise<void>;
  addGroup: (group: SolidariteGroup) => Promise<void>;
  updateGroup: (oldName: string, updatedGroup: SolidariteGroup) => Promise<void>;
  deleteGroup: (groupName: string) => Promise<void>;
  addNetwork: (network: Network) => Promise<void>;
  updateNetwork: (oldName: string, updatedNetwork: Network) => Promise<void>;
  deleteNetwork: (networkName: string) => Promise<void>;
  restoreMember: (id: number) => Promise<void>;
  permanentlyDeleteMember: (id: number) => Promise<void>;
  restoreGroup: (name: string) => Promise<void>;
  permanentlyDeleteGroup: (name: string) => Promise<void>;
  restoreNetwork: (name: string) => Promise<void>;
  permanentlyDeleteNetwork: (name: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();

  const [members, setMembers] = useState<Member[]>([]);
  const [deletedMembers, setDeletedMembers] = useState<Member[]>([]);
  const [groups, setGroups] = useState<SolidariteGroup[]>([]);
  const [deletedGroups, setDeletedGroups] = useState<SolidariteGroup[]>([]);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [deletedNetworks, setDeletedNetworks] = useState<Network[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // ─── Charger toutes les données depuis l'API ───────────────────────────────
  const refreshData = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      const createdBy =
        currentUser.role_applicatif === "SAISIE" ? currentUser.id : undefined;

      const [
        membersRes,
        deletedMembersRes,
        groupsRes,
        deletedGroupsRes,
        networksRes,
        deletedNetworksRes,
      ] = await Promise.all([
        membersService.getAll(createdBy),
        membersService.getDeleted(createdBy),
        groupsService.getAll(createdBy),
        groupsService.getDeleted(createdBy),
        networksService.getAll(createdBy),
        networksService.getDeleted(createdBy),
      ]);

      if (membersRes.success && membersRes.data) setMembers(membersRes.data);
      if (deletedMembersRes.success && deletedMembersRes.data) setDeletedMembers(deletedMembersRes.data);
      if (groupsRes.success && groupsRes.data) setGroups(groupsRes.data);
      if (deletedGroupsRes.success && deletedGroupsRes.data) setDeletedGroups(deletedGroupsRes.data);
      if (networksRes.success && networksRes.data) setNetworks(networksRes.data);
      if (deletedNetworksRes.success && deletedNetworksRes.data) setDeletedNetworks(deletedNetworksRes.data);
    } catch (e) {
      console.error("[DataContext] refreshData error", e);
    } finally {
      setIsLoading(false);
      setIsLoaded(true);
    }
  }, [currentUser]);

  // Charger au démarrage quand l'utilisateur est disponible
  useEffect(() => {
    if (currentUser) {
      refreshData();
    } else {
      // Réinitialiser quand déconnecté
      setMembers([]);
      setDeletedMembers([]);
      setGroups([]);
      setDeletedGroups([]);
      setNetworks([]);
      setDeletedNetworks([]);
      setIsLoaded(false);
    }
  }, [currentUser, refreshData]);

  // ─── Import Excel (batch) ──────────────────────────────────────────────────
  const importExcelData = async (
    newMembers: Member[],
    newGroups: SolidariteGroup[],
    newNetworks: Network[]
  ) => {
    if (!currentUser) return;
    const creatorId = currentUser.id;
    const replace = currentUser.role_applicatif === "ADMINISTRATEUR_SYSTEME";

    await membersService.importBatch(newMembers, creatorId, replace, members);
    // Les groupes et réseaux sont aussi importés via les services dédiés
    for (const group of newGroups) {
      await groupsService.create({ ...group, created_by: creatorId });
    }
    for (const network of newNetworks) {
      await networksService.create({ ...network, created_by: creatorId });
    }

    await refreshData();
    activityService.log(
      currentUser,
      "Import Excel",
      `Importation réussie de ${newMembers.length} membres, ${newGroups.length} groupes de solidarité et ${newNetworks.length} réseaux.`
    );
  };

  // no-op en mode API
  const resetData = () => {
    console.warn("[DataContext] resetData() est un no-op en mode API.");
  };

  // ─── CRUD Membres ──────────────────────────────────────────────────────────
  const addMember = async (member: Member) => {
    const creatorId = currentUser?.id ?? 1;
    const result = await membersService.create({ ...member, created_by: creatorId });
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la création.");
    await refreshData();
    activityService.log(
      currentUser,
      "Création membre",
      `Ajout du membre "${member.name}" au groupe de solidarité "${member.groupName}".`
    );
  };

  const updateMember = async (member: Member) => {
    const result = await membersService.update(member);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la mise à jour.");
    await refreshData();
    activityService.log(
      currentUser,
      "Modification membre",
      `Mise à jour des informations du membre "${member.name}".`
    );
  };

  const deleteMember = async (memberId: number) => {
    const target = members.find((m) => m.id === memberId);
    const result = await membersService.softDelete(memberId, currentUser?.id);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression.");
    await refreshData();
    activityService.log(
      currentUser,
      "Suppression membre",
      `${currentUser?.prenom || "Un utilisateur"} a placé le membre "${target?.name ?? memberId}" dans la corbeille.`
    );
  };

  const restoreMember = async (memberId: number) => {
    const target = deletedMembers.find((m) => m.id === memberId);
    const result = await membersService.restore(memberId);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la restauration.");
    await refreshData();
    activityService.log(
      currentUser,
      "Restauration membre",
      `${currentUser?.prenom || "Un utilisateur"} a restauré le membre "${target?.name ?? memberId}" depuis la corbeille.`
    );
  };

  const permanentlyDeleteMember = async (memberId: number) => {
    const target = deletedMembers.find((m) => m.id === memberId);
    const result = await membersService.permanentDelete(memberId);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression définitive.");
    await refreshData();
    activityService.log(
      currentUser,
      "Suppression définitive",
      `${currentUser?.prenom || "Un utilisateur"} a supprimé définitivement le membre "${target?.name ?? memberId}".`
    );
  };

  // ─── CRUD Groupes ──────────────────────────────────────────────────────────
  const addGroup = async (group: SolidariteGroup) => {
    const creatorId = currentUser?.id ?? 1;
    const result = await groupsService.create({ ...group, created_by: creatorId });
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la création.");
    await refreshData();
    activityService.log(
      currentUser,
      "Création groupe",
      `Création du groupe de solidarité "${group.name}" à ${group.village}.`
    );
  };

  const updateGroup = async (oldName: string, updatedGroup: SolidariteGroup) => {
    const result = await groupsService.update(oldName, updatedGroup);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la mise à jour.");
    await refreshData();
    activityService.log(
      currentUser,
      "Modification groupe",
      `Mise à jour du groupe de solidarité "${oldName}" (Nouveau nom : "${updatedGroup.name}").`
    );
  };

  const deleteGroup = async (groupName: string) => {
    const result = await groupsService.softDelete(groupName, currentUser?.id);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression.");
    await refreshData();
    activityService.log(
      currentUser,
      "Suppression groupe",
      `${currentUser?.prenom || "Un utilisateur"} a placé le groupe "${groupName}" dans la corbeille.`
    );
  };

  const restoreGroup = async (groupName: string) => {
    const result = await groupsService.restore(groupName);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la restauration.");
    await refreshData();
    activityService.log(
      currentUser,
      "Restauration groupe",
      `${currentUser?.prenom || "Un utilisateur"} a restauré le groupe "${groupName}" depuis la corbeille.`
    );
  };

  const permanentlyDeleteGroup = async (groupName: string) => {
    const result = await groupsService.permanentDelete(groupName);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression définitive.");
    await refreshData();
    activityService.log(
      currentUser,
      "Suppression définitive",
      `${currentUser?.prenom || "Un utilisateur"} a supprimé définitivement le groupe "${groupName}".`
    );
  };

  // ─── CRUD Réseaux ──────────────────────────────────────────────────────────
  const addNetwork = async (network: Network) => {
    const creatorId = currentUser?.id ?? 1;
    const result = await networksService.create({ ...network, created_by: creatorId });
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la création.");
    await refreshData();
    activityService.log(
      currentUser,
      "Création réseau",
      `Création du réseau de solidarité "${network.name}" avec ${network.gsMembers.length} GS membres.`
    );
  };

  const updateNetwork = async (oldName: string, updatedNetwork: Network) => {
    const result = await networksService.update(oldName, updatedNetwork);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la mise à jour.");
    await refreshData();
    activityService.log(
      currentUser,
      "Modification réseau",
      `Mise à jour du réseau de solidarité "${oldName}" (Nouveau nom : "${updatedNetwork.name}").`
    );
  };

  const deleteNetwork = async (networkName: string) => {
    const result = await networksService.softDelete(networkName, currentUser?.id);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression.");
    await refreshData();
    activityService.log(
      currentUser,
      "Suppression réseau",
      `${currentUser?.prenom || "Un utilisateur"} a placé le réseau "${networkName}" dans la corbeille.`
    );
  };

  const restoreNetwork = async (networkName: string) => {
    const result = await networksService.restore(networkName);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la restauration.");
    await refreshData();
    activityService.log(
      currentUser,
      "Restauration réseau",
      `${currentUser?.prenom || "Un utilisateur"} a restauré le réseau "${networkName}" depuis la corbeille.`
    );
  };

  const permanentlyDeleteNetwork = async (networkName: string) => {
    const result = await networksService.permanentDelete(networkName);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression définitive.");
    await refreshData();
    activityService.log(
      currentUser,
      "Suppression définitive",
      `${currentUser?.prenom || "Un utilisateur"} a supprimé définitivement le réseau "${networkName}".`
    );
  };

  // Bloquer le rendu uniquement si on est authentifié et pas encore chargé
  if (currentUser && !isLoaded) {
    return null;
  }

  return (
    <DataContext.Provider
      value={{
        members,
        groups,
        networks,
        deletedMembers,
        deletedGroups,
        deletedNetworks,
        isLoading,
        importExcelData,
        resetData,
        addMember,
        updateMember,
        deleteMember,
        addGroup,
        updateGroup,
        deleteGroup,
        addNetwork,
        updateNetwork,
        deleteNetwork,
        restoreMember,
        permanentlyDeleteMember,
        restoreGroup,
        permanentlyDeleteGroup,
        restoreNetwork,
        permanentlyDeleteNetwork,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
