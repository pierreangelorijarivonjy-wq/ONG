"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Member, SolidariteGroup, Network } from "@/lib/types";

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
      sol: false, // Sol manquant pour Agroecologie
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
  },
];

export function DataProvider({ children }: { children: React.ReactNode }) {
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
      console.error("Error reading localStorage", e);
      setMembers(defaultMembers);
      setGroups(defaultGroups);
      setNetworks(defaultNetworks);
    }
    setIsLoaded(true);
  }, []);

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
    setMembers(newMembers);
    setGroups(newGroups);
    setNetworks(newNetworks);
    saveToStorage(newMembers, newGroups, newNetworks);
  };

  const resetData = () => {
    setMembers(defaultMembers);
    setGroups(defaultGroups);
    setNetworks(defaultNetworks);
    saveToStorage(defaultMembers, defaultGroups, defaultNetworks);
  };

  // CRUD helpers: Members
  const addMember = (member: Member) => {
    const updated = [...members, member];
    setMembers(updated);
    saveToStorage(updated, groups, networks);
  };

  const updateMember = (member: Member) => {
    const updated = members.map((m) => (m.id === member.id ? member : m));
    setMembers(updated);
    saveToStorage(updated, groups, networks);
  };

  const deleteMember = (memberId: number) => {
    const updated = members.filter((m) => m.id !== memberId);
    setMembers(updated);
    saveToStorage(updated, groups, networks);
  };

  // CRUD helpers: Groups
  const addGroup = (group: SolidariteGroup) => {
    const updated = [...groups, group];
    setGroups(updated);
    saveToStorage(members, updated, networks);
  };

  const updateGroup = (oldName: string, updatedGroup: SolidariteGroup) => {
    const updated = groups.map((g) => (g.name === oldName ? updatedGroup : g));
    setGroups(updated);
    saveToStorage(members, updated, networks);
  };

  const deleteGroup = (groupName: string) => {
    const updated = groups.filter((g) => g.name !== groupName);
    setGroups(updated);
    saveToStorage(members, updated, networks);
  };

  // CRUD helpers: Networks
  const addNetwork = (network: Network) => {
    const updated = [...networks, network];
    setNetworks(updated);
    saveToStorage(members, groups, updated);
  };

  const updateNetwork = (oldName: string, updatedNetwork: Network) => {
    const updated = networks.map((n) => (n.name === oldName ? updatedNetwork : n));
    setNetworks(updated);
    saveToStorage(members, groups, updated);
  };

  const deleteNetwork = (networkName: string) => {
    const updated = networks.filter((n) => n.name !== networkName);
    setNetworks(updated);
    saveToStorage(members, groups, updated);
  };

  if (!isLoaded) {
    return null; // Avert flash of empty data
  }

  return (
    <DataContext.Provider
      value={{
        members,
        groups,
        networks,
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
