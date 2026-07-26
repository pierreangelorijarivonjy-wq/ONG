"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "@/lib/types";
import { logActivity } from "@/lib/activityLogger";

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (usernameOrEmail: string, mot_de_passe: string) => Promise<boolean>;
  logout: () => void;
  isInitialized: boolean;
  allowChefProjetExport: boolean;
  toggleChefProjetExport: () => void;
  addUser: (user: Omit<User, "id" | "created_at" | "updated_at">) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: number) => void;
  deletedUsers: User[];
  restoreUser: (id: number) => void;
  permanentlyDeleteUser: (id: number) => void;
  resetUsers: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultUsers: User[] = [
  {
    id: 1,
    nom: "Admin",
    prenom: "Tsinjo Aina",
    username: "admin",
    email: "admin@tsinjo.org",
    telephone: "+261 34 00 000 01",
    mot_de_passe: "admin",
    role_applicatif: "ADMINISTRATEUR_SYSTEME",
    actif: true,
    fonction: "Administrateur Système",
    commune: "Toutes",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    nom: "SO 1",
    prenom: "Jean",
    username: "so1",
    email: "so1@tsinjo.org",
    telephone: "+261 34 00 000 02",
    mot_de_passe: "so1",
    role_applicatif: "SAISIE",
    actif: true,
    fonction: "Socio-Organisateur Nord",
    commune: "Andrainjato Centre",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 3,
    nom: "SO 2",
    prenom: "Rabe",
    username: "so2",
    email: "so2@tsinjo.org",
    telephone: "+261 34 00 000 03",
    mot_de_passe: "so2",
    role_applicatif: "SAISIE",
    actif: true,
    fonction: "Socio-Organisateur Sud",
    commune: "Idanda",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 4,
    nom: "Chef de Projet",
    prenom: "Marie",
    username: "chef_projet",
    email: "chef@tsinjo.org",
    telephone: "+261 34 00 000 04",
    mot_de_passe: "chef_projet",
    role_applicatif: "VALIDATION",
    actif: true,
    fonction: "Superviseur de District",
    commune: "Fianarantsoa",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 5,
    nom: "Consultant",
    prenom: "Alex",
    username: "consultant",
    email: "consultant@tsinjo.org",
    telephone: "+261 34 00 000 05",
    mot_de_passe: "consultant",
    role_applicatif: "CONSULTATION",
    actif: true,
    fonction: "Expert Externe",
    commune: "Toutes",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  
  const users = allUsers.filter(u => !u.deleted);
  const deletedUsers = allUsers.filter(u => u.deleted);

  const [allowChefProjetExport, setAllowChefProjetExport] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem("tsinjo_users");
      let activeUsers = defaultUsers;
      if (storedUsers) {
        activeUsers = JSON.parse(storedUsers);
        // Migration patch
        let needsMigration = false;
        activeUsers = activeUsers.map(u => {
          if (!u.role_applicatif && (u as any).role) {
            needsMigration = true;
            return {
              ...u,
              role_applicatif: (u as any).role === "ADMIN" ? "ADMINISTRATEUR_SYSTEME" : (u as any).role === "SO" ? "SAISIE" : "VALIDATION"
            };
          }
          return u;
        });
        if (needsMigration) {
          localStorage.setItem("tsinjo_users", JSON.stringify(activeUsers));
        }
        setAllUsers(activeUsers);
      } else {
        localStorage.setItem("tsinjo_users", JSON.stringify(defaultUsers));
        setAllUsers(defaultUsers);
      }

      const storedSession = localStorage.getItem("tsinjo_auth_session");
      if (storedSession) {
        const parsedSession = JSON.parse(storedSession);
        // Verify from the fresh list of users that this session user still exists and is active
        const freshUser = activeUsers.find((u) => u.id === parsedSession.id);
        if (freshUser && freshUser.actif) {
          setCurrentUser(freshUser);
        } else {
          localStorage.removeItem("tsinjo_auth_session");
        }
      }

      const storedExportParam = localStorage.getItem("tsinjo_allow_chef_export");
      if (storedExportParam) {
        setAllowChefProjetExport(JSON.parse(storedExportParam));
      }
    } catch (e) {
      console.error("Error reading Auth state from storage", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  const saveUsersToStorage = (updatedUsers: User[]) => {
    try {
      localStorage.setItem("tsinjo_users", JSON.stringify(updatedUsers));
      // update active session if it's the current user
      if (currentUser) {
        const freshSelf = updatedUsers.find((u) => u.id === currentUser.id);
        if (freshSelf) {
          if (!freshSelf.actif) {
            // Logged out if deactivated
            logout();
          } else {
            setCurrentUser(freshSelf);
            localStorage.setItem("tsinjo_auth_session", JSON.stringify(freshSelf));
          }
        }
      }
    } catch (e) {
      console.error("Error saving users list", e);
    }
  };

  const login = async (usernameOrEmail: string, mot_de_passe: string): Promise<boolean> => {
    const ident = usernameOrEmail.trim().toLowerCase();
    const user = users.find(
      (u) =>
        (u.username.toLowerCase() === ident || u.email.toLowerCase() === ident) &&
        u.mot_de_passe === mot_de_passe && !u.deleted
    );

    if (user) {
      if (!user.actif) {
        throw new Error("Ce compte est désactivé. Veuillez contacter l'administrateur.");
      }
      setCurrentUser(user);
      localStorage.setItem("tsinjo_auth_session", JSON.stringify(user));
      // Register logic log
      logActivity(user, "Connexion", `L'utilisateur @${user.username} s'est connecté.`);
      return true;
    }
    return false;
  };

  const logout = () => {
    if (currentUser) {
      logActivity(currentUser, "Déconnexion", `L'utilisateur @${currentUser.username} s'est déconnecté.`);
    }
    setCurrentUser(null);
    localStorage.removeItem("tsinjo_auth_session");
  };

  const toggleChefProjetExport = () => {
    const newVal = !allowChefProjetExport;
    setAllowChefProjetExport(newVal);
    localStorage.setItem("tsinjo_allow_chef_export", JSON.stringify(newVal));
  };

  const addUser = (newUser: Omit<User, "id" | "created_at" | "updated_at">) => {
    const nextId = Math.max(0, ...users.map((u) => u.id)) + 1;
    const now = new Date().toISOString();
    const created: User = {
      id: nextId,
      ...newUser,
      created_at: now,
      updated_at: now,
    };
    const updated = [...allUsers, created];
    setAllUsers(updated);
    saveUsersToStorage(updated);
    logActivity(
      currentUser,
      "Création utilisateur",
      `Création du compte @${created.username} (Rôle: ${created.role_applicatif}) par l'administrateur.`
    );
  };

  const updateUser = (updatedUser: User) => {
    const now = new Date().toISOString();
    const updatedList = allUsers.map((u) =>
      u.id === updatedUser.id ? { ...updatedUser, updated_at: now } : u
    );
    setAllUsers(updatedList);
    saveUsersToStorage(updatedList);
    
    // Log user updates
    const isSelf = currentUser?.id === updatedUser.id;
    logActivity(
      currentUser,
      isSelf ? "Modification profil" : "Modification utilisateur",
      isSelf
        ? `L'utilisateur @${updatedUser.username} a modifié ses informations de profil.`
        : `Mise à jour du compte de @${updatedUser.username} par l'administrateur.`
    );
  };

  const deleteUser = (id: number) => {
    if (currentUser && currentUser.id === id) {
      alert("Impossible de supprimer votre propre compte actif.");
      return;
    }
    const target = allUsers.find((u) => u.id === id);
    if (!target) return;

    const now = new Date().toISOString();
    const updatedList = allUsers.map((u) => 
      u.id === id ? { ...u, deleted: true, deletedAt: now, deletedBy: currentUser?.id } : u
    );
    setAllUsers(updatedList);
    saveUsersToStorage(updatedList);
    
    logActivity(
      currentUser,
      "Suppression utilisateur",
      `${currentUser?.prenom || "L'administrateur"} a placé l'utilisateur @${target.username} dans la corbeille.`
    );
  };

  const restoreUser = (id: number) => {
    const target = allUsers.find((u) => u.id === id);
    if (!target) return;

    const updatedList = allUsers.map((u) => 
      u.id === id ? { ...u, deleted: false, deletedAt: undefined, deletedBy: undefined } : u
    );
    setAllUsers(updatedList);
    saveUsersToStorage(updatedList);
    
    logActivity(
      currentUser,
      "Restauration utilisateur",
      `${currentUser?.prenom || "L'administrateur"} a restauré l'utilisateur @${target.username} depuis la corbeille.`
    );
  };

  const permanentlyDeleteUser = (id: number) => {
    const target = allUsers.find((u) => u.id === id);
    if (!target) return;

    const updatedList = allUsers.filter((u) => u.id !== id);
    setAllUsers(updatedList);
    saveUsersToStorage(updatedList);
    
    logActivity(
      currentUser,
      "Suppression définitive utilisateur",
      `${currentUser?.prenom || "L'administrateur"} a supprimé définitivement l'utilisateur @${target.username}.`
    );
  };

  const resetUsers = () => {
    setAllUsers(defaultUsers);
    localStorage.setItem("tsinjo_users", JSON.stringify(defaultUsers));
    setAllowChefProjetExport(true);
    localStorage.setItem("tsinjo_allow_chef_export", JSON.stringify(true));
    if (currentUser) {
      const freshSelf = defaultUsers.find((u) => u.id === currentUser.id);
      if (freshSelf) {
        setCurrentUser(freshSelf);
        localStorage.setItem("tsinjo_auth_session", JSON.stringify(freshSelf));
      } else {
        logout();
      }
    }
    logActivity(
      currentUser,
      "Maintenance",
      "Réinitialisation d'usine de la liste des utilisateurs."
    );
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        login,
        logout,
        isInitialized,
        allowChefProjetExport,
        toggleChefProjetExport,
        addUser,
        updateUser,
        deleteUser,
        deletedUsers,
        restoreUser,
        permanentlyDeleteUser,
        resetUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
