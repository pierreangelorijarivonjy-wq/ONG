"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar/Sidebar";
import Navbar from "@/components/Navbar/Navbar";
import { SearchProvider } from "@/components/Layout/SearchContext";
import { useAuth } from "@/context/AuthContext";

interface AppLayoutProps {
  children: React.ReactNode;
}

import { RoleApplicatif } from "@/lib/types";

// Role authorization rules mapping pathnames to permitted roles
const ROUTE_PERMISSIONS: Record<string, RoleApplicatif[]> = {
  "/dashboard": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/membres": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/groupes": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/reseaux": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/statistiques": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/import": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"], 
  "/users": ["ADMINISTRATEUR_SYSTEME"],
  "/parametres": ["ADMINISTRATEUR_SYSTEME"],
  "/profile": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/journal": ["ADMINISTRATEUR_SYSTEME"],
  "/corbeille": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
  "/rapports": ["ADMINISTRATEUR_SYSTEME", "SAISIE", "VALIDATION", "CONSULTATION"],
};

export default function AppLayout({ children }: AppLayoutProps) {
  const { currentUser, isInitialized } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (isInitialized) {
      if (!currentUser && !isLoginPage) {
        // Not logged in -> force login page
        router.push("/login");
      } else if (currentUser && isLoginPage) {
        // Already logged in -> redirect login page to dashboard
        router.push("/dashboard");
      } else if (currentUser && pathname === "/") {
        // Landing page helper redirecting to dashboard
        router.push("/dashboard");
      }
    }
  }, [currentUser, isInitialized, isLoginPage, pathname, router]);

  // Loading Screen while resolving Auth Context
  if (!isInitialized) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fafbf8",
          fontFamily: `"Trebuchet MS", sans-serif`,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <h2 style={{ color: "var(--accent)", margin: "0 0 10px 0" }}>Mise en route de TSINJO AINA...</h2>
          <p style={{ color: "#777", margin: 0 }}>Veuillez patienter.</p>
        </div>
      </div>
    );
  }

  // Login page layout doesn't require sidebar details/navbar wrapper
  if (isLoginPage) {
    return <div className="login-layout-wrapper">{children}</div>;
  }

  // If not logged in and not on login page, prevent flash of secure panels
  if (!currentUser) {
    return null;
  }

  // Security Check: Verify permissions for current path
  const allowedRoles = ROUTE_PERMISSIONS[pathname];
  const isAuthorized = !allowedRoles || allowedRoles.includes(currentUser.role_applicatif);

  return (
    <SearchProvider>
      <div className="app-shell">
        <Sidebar />
        <div className="main-panel">
          <Navbar />
          <main className="page-content">
            {isAuthorized ? (
              children
            ) : (
              <section className="page-section" style={{ textAlign: "center", padding: "48px 24px" }}>
                <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🚫</div>
                <h2 style={{ margin: "0 0 8px" }}>Accès Non Autorisé</h2>
                <p className="section-copy" style={{ maxWidth: "480px", margin: "8px auto 24px" }}>
                  Votre rôle de <strong>{currentUser.role_applicatif === "ADMINISTRATEUR_SYSTEME" ? "Administrateur" : currentUser.role_applicatif === "SAISIE" ? "Saisie" : "Consultation/Validation"}</strong> ne possède pas les privilèges
                  requis pour consulter cette section ({pathname}).
                </p>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => router.push("/dashboard")}
                >
                  Retourner au Tableau de Bord
                </button>
              </section>
            )}
          </main>
        </div>
      </div>
    </SearchProvider>
  );
}
