"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setErrorMsg("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMsg(null);
      const isSuccess = await login(identifier, password);
      if (isSuccess) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setErrorMsg("Identifiant ou mot de passe incorrect.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Une erreur s'est produite lors de la connexion.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark" style={{ color: "white" }}>
            TA
          </div>
          <div>
            <h2>TSINJO AINA</h2>
            <p>Système de gestion des membres</p>
          </div>
        </div>

        <div style={{ marginTop: "10px" }}>
          <h3>Authentification</h3>
          <p style={{ fontSize: "0.9rem", margin: "4px 0 20px" }}>
            Accédez à la plateforme en renseignant vos identifiants d'utilisateur.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Adresse email ou Nom d’utilisateur
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Ex: admin ou so1@tsinjo.org"
              required
              disabled={isLoading}
            />
          </label>

          <label style={{ marginTop: "8px" }}>
            Mot de passe
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Votre mot de passe"
              required
              disabled={isLoading}
            />
          </label>

          {errorMsg ? (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fee2e2",
                color: "#991b1b",
                padding: "10px 14px",
                borderRadius: "8px",
                fontSize: "0.85rem",
                fontWeight: 600,
                marginTop: "10px",
              }}
            >
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            className="button primary"
            style={{ width: "100%", marginTop: "16px", padding: "12px" }}
            disabled={isLoading}
          >
            {isLoading ? "Vérification..." : "Se connecter"}
          </button>
        </form>

        <div style={{ marginTop: "24px", borderTop: "1px solid var(--border)", paddingTop: "16px", textAlign: "center" }}>
          <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: 0 }}>
            TSINJO AINA ONG &copy; 2026. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  );
}
