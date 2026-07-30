"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User } from "@/lib/types";
import { authService } from "@/services/auth.service";
import { usersService } from "@/services/users.service";
import { activityService } from "@/services/activity.service";

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  deletedUsers: User[];
  login: (usernameOrEmail: string, mot_de_passe: string) => Promise<boolean>;
  logout: () => void;
  isInitialized: boolean;
  allowChefProjetExport: boolean;
  toggleChefProjetExport: () => void;
  addUser: (user: Omit<User, "id" | "created_at" | "updated_at">) => Promise<void>;
  updateUser: (user: User) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
  restoreUser: (id: number) => Promise<void>;
  permanentlyDeleteUser: (id: number) => Promise<void>;
  resetUsers: () => void; // kept for compatibility but is a no-op
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [deletedUsers, setDeletedUsers] = useState<User[]>([]);
  const [allowChefProjetExport, setAllowChefProjetExport] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // ─── Charger les utilisateurs depuis l'API ────────────────────────────────
  const refreshUsers = useCallback(async () => {
    try {
      const [activeRes, deletedRes] = await Promise.all([
        usersService.getAll(),
        usersService.getDeleted(),
      ]);
      if (activeRes.success && activeRes.data) setUsers(activeRes.data);
      if (deletedRes.success && deletedRes.data) setDeletedUsers(deletedRes.data);
    } catch (e) {
      console.error("[AuthContext] refreshUsers error", e);
    }
  }, []);

  // ─── Initialisation : vérifier la session JWT ─────────────────────────────
  useEffect(() => {
    async function initialize() {
      try {
        // Tenter de récupérer le profil depuis l'API (JWT validé par le backend)
        const meResult = await authService.fetchMe();
        if (meResult.success && meResult.data) {
          setCurrentUser(meResult.data);
          // Charger la liste des utilisateurs si admin
          await refreshUsers();
        } else {
          // Session invalide ou expirée — nettoyer
          authService.clearSession();
        }
      } catch (e) {
        console.error("[AuthContext] init error", e);
        authService.clearSession();
      } finally {
        setIsInitialized(true);
      }
    }

    initialize();

    // Écouter les événements 401 (token expiré) globalement
    const handleUnauthorized = () => {
      setCurrentUser(null);
      setUsers([]);
      setDeletedUsers([]);
    };
    window.addEventListener("tsinjo_unauthorized", handleUnauthorized);
    return () => window.removeEventListener("tsinjo_unauthorized", handleUnauthorized);
  }, [refreshUsers]);

  // ─── Login ─────────────────────────────────────────────────────────────────
  const login = async (usernameOrEmail: string, mot_de_passe: string): Promise<boolean> => {
    const result = await authService.login({ usernameOrEmail, mot_de_passe });
    if (!result.success) {
      if (result.error) throw new Error(result.error);
      return false;
    }

    // Récupérer le profil complet
    const meResult = await authService.fetchMe();
    if (meResult.success && meResult.data) {
      setCurrentUser(meResult.data);
      await refreshUsers();
      activityService.log(
        meResult.data,
        "Connexion",
        `L'utilisateur @${meResult.data.username} s'est connecté.`
      );
      return true;
    }
    return false;
  };

  // ─── Logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    if (currentUser) {
      activityService.log(
        currentUser,
        "Déconnexion",
        `L'utilisateur @${currentUser.username} s'est déconnecté.`
      );
    }
    authService.logout();
    setCurrentUser(null);
    setUsers([]);
    setDeletedUsers([]);
  };

  // ─── Paramètre export chef de projet (préférence locale) ──────────────────
  const toggleChefProjetExport = () => {
    const newVal = !allowChefProjetExport;
    setAllowChefProjetExport(newVal);
    // Préférence UI pure — stockage local acceptable
    if (typeof window !== "undefined") {
      localStorage.setItem("tsinjo_allow_chef_export", JSON.stringify(newVal));
    }
  };

  // ─── CRUD Utilisateurs ─────────────────────────────────────────────────────
  const addUser = async (newUser: Omit<User, "id" | "created_at" | "updated_at">) => {
    const result = await usersService.create(newUser as any);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la création.");
    await refreshUsers();
    activityService.log(
      currentUser,
      "Création utilisateur",
      `Création du compte @${newUser.username} (Rôle: ${newUser.role_applicatif}) par l'administrateur.`
    );
  };

  const updateUser = async (updatedUser: User) => {
    const result = await usersService.update(updatedUser);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la mise à jour.");

    // Mettre à jour la session courante si c'est soi-même
    if (currentUser && currentUser.id === updatedUser.id && result.data) {
      setCurrentUser(result.data);
      authService.saveSession(result.data);
    }

    await refreshUsers();
    const isSelf = currentUser?.id === updatedUser.id;
    activityService.log(
      currentUser,
      isSelf ? "Modification profil" : "Modification utilisateur",
      isSelf
        ? `L'utilisateur @${updatedUser.username} a modifié ses informations de profil.`
        : `Mise à jour du compte de @${updatedUser.username} par l'administrateur.`
    );
  };

  const deleteUser = async (id: number) => {
    if (currentUser && currentUser.id === id) {
      throw new Error("Impossible de supprimer votre propre compte actif.");
    }
    const target = users.find((u) => u.id === id);
    const result = await usersService.softDelete(id);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression.");
    await refreshUsers();
    activityService.log(
      currentUser,
      "Suppression utilisateur",
      `${currentUser?.prenom || "L'administrateur"} a placé l'utilisateur @${target?.username ?? id} dans la corbeille.`
    );
  };

  const restoreUser = async (id: number) => {
    const target = deletedUsers.find((u) => u.id === id);
    const result = await usersService.restore(id);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la restauration.");
    await refreshUsers();
    activityService.log(
      currentUser,
      "Restauration utilisateur",
      `${currentUser?.prenom || "L'administrateur"} a restauré l'utilisateur @${target?.username ?? id} depuis la corbeille.`
    );
  };

  const permanentlyDeleteUser = async (id: number) => {
    const target = deletedUsers.find((u) => u.id === id);
    const result = await usersService.permanentDelete(id);
    if (!result.success) throw new Error(result.error ?? "Erreur lors de la suppression définitive.");
    await refreshUsers();
    activityService.log(
      currentUser,
      "Suppression définitive utilisateur",
      `${currentUser?.prenom || "L'administrateur"} a supprimé définitivement l'utilisateur @${target?.username ?? id}.`
    );
  };

  // no-op — kept for API compatibility while parametres/page is updated
  const resetUsers = () => {
    console.warn("[AuthContext] resetUsers() est un no-op en mode API.");
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        deletedUsers,
        login,
        logout,
        isInitialized,
        allowChefProjetExport,
        toggleChefProjetExport,
        addUser,
        updateUser,
        deleteUser,
        restoreUser,
        permanentlyDeleteUser,
        resetUsers,
        refreshUsers,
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
