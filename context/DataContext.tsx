"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { Member, SolidariteGroup, Network } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { logActivity } from "@/lib/activityLogger";

interface DataContextType {
  members: Member[];
  groups: SolidariteGroup[];
  networks: Network[];
  importExcelData: (
    newMembers: Member[],
    newGroups: SolidariteGroup[],
    newNetworks: Network[]
  ) => void;
  resetData: () => void;
  addMember: (member: Member) => void;
  updateMember: (member: Member) => void;
  deleteMember: (memberId: number) => void;
  addGroup: (group: SolidariteGroup) => void;
  updateGroup: (oldName: string, updatedGroup: SolidariteGroup) => void;
  deleteGroup: (groupName: string) => void;
  addNetwork: (network: Network) => void;
  updateNetwork: (oldName: string, updatedNetwork: Network) => void;
  deleteNetwork: (networkName: string) => void;
  deletedMembers: Member[];
  deletedGroups: SolidariteGroup[];
  deletedNetworks: Network[];
  restoreMember: (id: number) => void;
  permanentlyDeleteMember: (id: number) => void;
  restoreGroup: (name: string) => void;
  permanentlyDeleteGroup: (name: string) => void;
  restoreNetwork: (name: string) => void;
  permanentlyDeleteNetwork: (name: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Initial Mock Data compliant with the Excel structures
const defaultMembers: Member[] = [
  {
    id: 1,
    name: "Ando",
    chefMenage: "Ando",
    noMenage: "1",
    groupName: "FAHASOAVANA",
    groupCreationDate: "2025-05-02",
    village: "Idanda",
    fokontany: "Idanda",
    commune: "Andrainjato Centre",
    age: 42,
    sexe: "M",
    responsabilite: "Simple membre",
    reseau: "FINOANA",
    formations: {
      gestionSimplifiee: true,
      eau: true,
      sol: true,
      vegetaux: true,
      agroecologie: true,
      productionSemences: true,
      alimentationSaine: true,
      eah: true,
      nutrition: true,
      conservationProduits: true,
      transformationProduits: true,
      genre: true,
      epracc: true,
      autre: "Apiculture",
    },
    autonome: true,
    created_by: 2, // SO 1 (Jean)
  },
  {
    id: 2,
    name: "Lottie",
    chefMenage: "Ando",
    noMenage: "1",
    groupName: "FAHASOAVANA",
    groupCreationDate: "2025-05-02",
    village: "Idanda",
    fokontany: "Idanda",
    commune: "Andrainjato Centre",
    age: 40,
    sexe: "F",
    responsabilite: "Président(e)",
    reseau: "FINOANA",
    formations: {
      gestionSimplifiee: true,
      eau: true,
      sol: false,
      vegetaux: true,
      agroecologie: false,
      productionSemences: true,
      alimentationSaine: true,
      eah: true,
      nutrition: true,
      conservationProduits: true,
      transformationProduits: false,
      genre: true,
      epracc: true,
      autre: "",
    },
    autonome: false,
    created_by: 2, // SO 1 (Jean)
  },
  {
    id: 3,
    name: "Kezia",
    chefMenage: "Ando",
    noMenage: "1",
    groupName: "FAHASOAVANA",
    groupCreationDate: "2025-05-02",
    village: "Idanda",
    fokontany: "Idanda",
    commune: "Andrainjato Centre",
    age: 30,
    sexe: "F",
    responsabilite: "Secretaire",
    reseau: "FINOANA",
    formations: {
      gestionSimplifiee: false,
      eau: false,
      sol: false,
      vegetaux: false,
      agroecologie: false,
      productionSemences: false,
      alimentationSaine: false,
      eah: false,
      nutrition: false,
      conservationProduits: false,
      transformationProduits: false,
      genre: false,
      epracc: false,
      autre: "",
    },
    autonome: false,
    created_by: 2, // SO 1 (Jean)
  },
];

const defaultGroups: SolidariteGroup[] = [
  {
    name: "FAHASOAVANA",
    village: "Idanda",
    fokontany: "Idanda",
    membersCount: 3,
    femmesCount: 2,
    hommesCount: 1,
    menagesCount: 1,
    created_by: 2, // SO 1
  },
];

const defaultNetworks: Network[] = [
  {
    name: "FINOANA",
    gsMembers: ["FAHASOAVANA"],
    femmesCount: 2,
    hommesCount: 1,
    menagesCount: 1,
    devActivity: true,
    plaidoyer: true,
    devPlan: true,
    autonome: true,
    created_by: 2, // SO 1
  },
];

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [groups, setGroups] = useState<SolidariteGroup[]>([]);
  const [networks, setNetworks] = useState<Network[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedMembers = localStorage.getItem("tsinjo_members");
      const storedGroups = localStorage.getItem("tsinjo_groups");
      const storedNetworks = localStorage.getItem("tsinjo_networks");

      if (storedMembers) {
        setMembers(JSON.parse(storedMembers));
      } else {
        setMembers(defaultMembers);
      }

      if (storedGroups) {
        setGroups(JSON.parse(storedGroups));
      } else {
        setGroups(defaultGroups);
      }

      if (storedNetworks) {
        setNetworks(JSON.parse(storedNetworks));
      } else {
        setNetworks(defaultNetworks);
      }
    } catch (e) {
      console.error("Error reading localStorageData", e);
      setMembers(defaultMembers);
      setGroups(defaultGroups);
      setNetworks(defaultNetworks);
    }
    setIsLoaded(true);
  }, []);

  // Filtered views depending on user role
  const filteredMembers = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role_applicatif === "SAISIE") {
      return members.filter((m) => m.created_by === currentUser.id && !m.deleted);
    }
    return members.filter(m => !m.deleted);
  }, [members, currentUser]);

  const deletedMembers = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role_applicatif === "SAISIE") {
      return members.filter((m) => m.created_by === currentUser.id && m.deleted);
    }
    return members.filter(m => m.deleted);
  }, [members, currentUser]);

  const filteredGroups = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role_applicatif === "SAISIE") {
      return groups.filter((g) => g.created_by === currentUser.id && !g.deleted);
    }
    return groups.filter(g => !g.deleted);
  }, [groups, currentUser]);

  const deletedGroups = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role_applicatif === "SAISIE") {
      return groups.filter((g) => g.created_by === currentUser.id && g.deleted);
    }
    return groups.filter(g => g.deleted);
  }, [groups, currentUser]);

  const filteredNetworks = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role_applicatif === "SAISIE") {
      return networks.filter((n) => n.created_by === currentUser.id && !n.deleted);
    }
    return networks.filter(n => !n.deleted);
  }, [networks, currentUser]);

  const deletedNetworks = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role_applicatif === "SAISIE") {
      return networks.filter((n) => n.created_by === currentUser.id && n.deleted);
    }
    return networks.filter(n => n.deleted);
  }, [networks, currentUser]);

  // Save changes to localStorage
  const saveToStorage = (m: Member[], g: SolidariteGroup[], n: Network[]) => {
    try {
      localStorage.setItem("tsinjo_members", JSON.stringify(m));
      localStorage.setItem("tsinjo_groups", JSON.stringify(g));
      localStorage.setItem("tsinjo_networks", JSON.stringify(n));
    } catch (e) {
      console.error("Error saving to localStorage", e);
    }
  };

  const importExcelData = (
    newMembers: Member[],
    newGroups: SolidariteGroup[],
    newNetworks: Network[]
  ) => {
    const creatorId = currentUser?.id || 1;

    // Tag all imported rows with the current importer's user ID
    const taggedMembers = newMembers.map(m => ({ ...m, created_by: creatorId }));
    const taggedGroups = newGroups.map(g => ({ ...g, created_by: creatorId }));
    const taggedNetworks = newNetworks.map(n => ({ ...n, created_by: creatorId }));

    let finalMembers: Member[] = [];
    let finalGroups: SolidariteGroup[] = [];
    let finalNetworks: Network[] = [];

    if (currentUser?.role_applicatif === "ADMINISTRATEUR_SYSTEME") {
      // Admin overwrites the entire database
      finalMembers = taggedMembers;
      finalGroups = taggedGroups;
      finalNetworks = taggedNetworks;
    } else {
      // SO retains records of other users, but replaces their own records
      finalMembers = [
        ...members.filter((m) => m.created_by !== creatorId),
        ...taggedMembers
      ];
      finalGroups = [
        ...groups.filter((g) => g.created_by !== creatorId),
        ...taggedGroups
      ];
      finalNetworks = [
        ...networks.filter((n) => n.created_by !== creatorId),
        ...taggedNetworks
      ];
    }

    setMembers(finalMembers);
    setGroups(finalGroups);
    setNetworks(finalNetworks);
    saveToStorage(finalMembers, finalGroups, finalNetworks);

    logActivity(
      currentUser,
      "Import Excel",
      `Importation réussie de ${newMembers.length} membres, ${newGroups.length} groupes de solidarité et ${newNetworks.length} réseaux.`
    );
  };

  const resetData = () => {
    setMembers(defaultMembers);
    setGroups(defaultGroups);
    setNetworks(defaultNetworks);
    saveToStorage(defaultMembers, defaultGroups, defaultNetworks);

    logActivity(
      currentUser,
      "Maintenance",
      "Réinitialisation d'usine de l'ensemble des données d'activité de l'ONG."
    );
  };

  // CRUD helpers: Members
  const addMember = (member: Member) => {
    const creatorId = currentUser?.id || 1;
    const taggedMember = { ...member, created_by: creatorId };
    const updated = [...members, taggedMember];
    setMembers(updated);
    saveToStorage(updated, groups, networks);

    logActivity(
      currentUser,
      "Création membre",
      `Ajout du membre "${member.name}" au groupe de solidarité "${member.groupName}".`
    );
  };

  const updateMember = (member: Member) => {
    const updated = members.map((m) => (m.id === member.id ? member : m));
    setMembers(updated);
    saveToStorage(updated, groups, networks);

    logActivity(
      currentUser,
      "Modification membre",
      `Mise à jour des informations du membre "${member.name}".`
    );
  };

  const deleteMember = (memberId: number) => {
    const target = members.find(m => m.id === memberId);
    if (!target) return;

    const updated = members.map((m) => m.id === memberId ? { ...m, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.id } : m);
    setMembers(updated);
    saveToStorage(updated, groups, networks);

    logActivity(
      currentUser,
      "Suppression membre",
      `${currentUser?.prenom || "Un utilisateur"} a placé le membre "${target.name}" dans la corbeille.`
    );
  };

  const restoreMember = (memberId: number) => {
    const target = members.find(m => m.id === memberId);
    if (!target) return;

    const updated = members.map((m) => m.id === memberId ? { ...m, deleted: false, deletedAt: undefined, deletedBy: undefined } : m);
    setMembers(updated);
    saveToStorage(updated, groups, networks);

    logActivity(
      currentUser,
      "Restauration membre",
      `${currentUser?.prenom || "Un utilisateur"} a restauré le membre "${target.name}" depuis la corbeille.`
    );
  };

  const permanentlyDeleteMember = (memberId: number) => {
    const target = members.find(m => m.id === memberId);
    if (!target) return;

    const updated = members.filter((m) => m.id !== memberId);
    setMembers(updated);
    saveToStorage(updated, groups, networks);

    logActivity(
      currentUser,
      "Suppression définitive",
      `${currentUser?.prenom || "Un utilisateur"} a supprimé définitivement le membre "${target.name}".`
    );
  };

  // CRUD helpers: Groups
  const addGroup = (group: SolidariteGroup) => {
    const creatorId = currentUser?.id || 1;
    const taggedGroup = { ...group, created_by: creatorId };
    const updated = [...groups, taggedGroup];
    setGroups(updated);
    saveToStorage(members, updated, networks);

    logActivity(
      currentUser,
      "Création groupe",
      `Création du groupe de solidarité "${group.name}" à ${group.village}.`
    );
  };

  const updateGroup = (oldName: string, updatedGroup: SolidariteGroup) => {
    const updated = groups.map((g) => (g.name === oldName ? updatedGroup : g));
    setGroups(updated);
    saveToStorage(members, updated, networks);

    logActivity(
      currentUser,
      "Modification groupe",
      `Mise à jour du groupe de solidarité "${oldName}" (Nouveau nom : "${updatedGroup.name}").`
    );
  };

  const deleteGroup = (groupName: string) => {
    const target = groups.find(g => g.name === groupName);
    if (!target) return;
    
    const updated = groups.map((g) => g.name === groupName ? { ...g, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.id } : g);
    setGroups(updated);
    saveToStorage(members, updated, networks);

    logActivity(
      currentUser,
      "Suppression groupe",
      `${currentUser?.prenom || "Un utilisateur"} a placé le groupe "${groupName}" dans la corbeille.`
    );
  };

  const restoreGroup = (groupName: string) => {
    const target = groups.find(g => g.name === groupName);
    if (!target) return;

    const updated = groups.map((g) => g.name === groupName ? { ...g, deleted: false, deletedAt: undefined, deletedBy: undefined } : g);
    setGroups(updated);
    saveToStorage(members, updated, networks);

    logActivity(
      currentUser,
      "Restauration groupe",
      `${currentUser?.prenom || "Un utilisateur"} a restauré le groupe "${groupName}" depuis la corbeille.`
    );
  };

  const permanentlyDeleteGroup = (groupName: string) => {
    const target = groups.find(g => g.name === groupName);
    if (!target) return;

    const updated = groups.filter((g) => g.name !== groupName);
    setGroups(updated);
    saveToStorage(members, updated, networks);

    logActivity(
      currentUser,
      "Suppression définitive",
      `${currentUser?.prenom || "Un utilisateur"} a supprimé définitivement le groupe "${groupName}".`
    );
  };

  // CRUD helpers: Networks
  const addNetwork = (network: Network) => {
    const creatorId = currentUser?.id || 1;
    const taggedNetwork = { ...network, created_by: creatorId };
    const updated = [...networks, taggedNetwork];
    setNetworks(updated);
    saveToStorage(members, groups, updated);

    logActivity(
      currentUser,
      "Création réseau",
      `Création du réseau de solidarité "${network.name}" avec ${network.gsMembers.length} GS membres.`
    );
  };

  const updateNetwork = (oldName: string, updatedNetwork: Network) => {
    const updated = networks.map((n) => (n.name === oldName ? updatedNetwork : n));
    setNetworks(updated);
    saveToStorage(members, groups, updated);

    logActivity(
      currentUser,
      "Modification réseau",
      `Mise à jour du réseau de solidarité "${oldName}" (Nouveau nom : "${updatedNetwork.name}").`
    );
  };

  const deleteNetwork = (networkName: string) => {
    const target = networks.find(n => n.name === networkName);
    if (!target) return;

    const updated = networks.map((n) => n.name === networkName ? { ...n, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.id } : n);
    setNetworks(updated);
    saveToStorage(members, groups, updated);

    logActivity(
      currentUser,
      "Suppression réseau",
      `${currentUser?.prenom || "Un utilisateur"} a placé le réseau "${networkName}" dans la corbeille.`
    );
  };

  const restoreNetwork = (networkName: string) => {
    const target = networks.find(n => n.name === networkName);
    if (!target) return;

    const updated = networks.map((n) => n.name === networkName ? { ...n, deleted: false, deletedAt: undefined, deletedBy: undefined } : n);
    setNetworks(updated);
    saveToStorage(members, groups, updated);

    logActivity(
      currentUser,
      "Restauration réseau",
      `${currentUser?.prenom || "Un utilisateur"} a restauré le réseau "${networkName}" depuis la corbeille.`
    );
  };

  const permanentlyDeleteNetwork = (networkName: string) => {
    const target = networks.find(n => n.name === networkName);
    if (!target) return;

    const updated = networks.filter((n) => n.name !== networkName);
    setNetworks(updated);
    saveToStorage(members, groups, updated);

    logActivity(
      currentUser,
      "Suppression définitive",
      `${currentUser?.prenom || "Un utilisateur"} a supprimé définitivement le réseau "${networkName}".`
    );
  };

  if (!isLoaded) {
    return null; // Avert flash of empty data
  }

  return (
    <DataContext.Provider
      value={{
        members: filteredMembers,
        groups: filteredGroups,
        networks: filteredNetworks,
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
        deletedMembers,
        deletedGroups,
        deletedNetworks,
        restoreMember,
        permanentlyDeleteMember,
        restoreGroup,
        permanentlyDeleteGroup,
        restoreNetwork,
        permanentlyDeleteNetwork,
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
