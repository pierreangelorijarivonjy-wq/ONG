"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/UI/Button";
import { Eye, EyeOff, Lock, User, Users, Layers, Globe, BarChart3, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Mouse position for parallax
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize between -1 and 1
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };
    
    // Only add listener if the user doesn't prefer reduced motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mediaQuery.matches) {
      window.addEventListener('mousemove', handleMouseMove);
    }
    
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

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
    <div className={`login-page-container ${isVisible ? 'visible' : ''}`} style={{ display: "flex", height: "100vh", backgroundColor: "var(--background)", overflow: "hidden", position: "relative" }}>
      {/* Arrière-plan discret avec image, flou et dégradé */}
      <div className="login-background"></div>
      <div className="login-overlay"></div>

      {/* Left Column - Hero */}
      <div
        className="login-hero-section stagger-1"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "40px",
          background: "transparent",
          borderRight: "1px solid rgba(255,255,255,0.3)",
          position: "relative",
          zIndex: 10
        }}
      >
        <div style={{ maxWidth: "560px", margin: "0 auto", position: "relative" }}>
          <div className="stagger-2" style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
            <div className="logo-container" style={{ width: "64px", height: "64px", flexShrink: 0, transition: "transform 0.4s ease" }}>
              <img src="/logo.jpg" alt="TSINJO AINA Logo" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", background: "var(--surface)", boxShadow: "var(--shadow-sm)", border: "2px solid var(--surface)" }} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.8rem", fontWeight: 700, color: "var(--text-main)", letterSpacing: "-0.02em" }}>
                TSINJO AINA
              </h1>
              <p style={{ margin: "4px 0 0", color: "var(--primary)", fontWeight: 600, fontSize: "1rem" }}>
                Plateforme de gestion communautaire
              </p>
            </div>
          </div>
          
          {/* Main illustration container with 3D/Parallax effect */}
          <div 
            className="illustration-container stagger-3"
            style={{
              position: "relative",
              width: "100%",
              borderRadius: "20px",
              background: "var(--surface)",
              border: "1px solid var(--border)",
              padding: "36px",
              marginBottom: "28px",
              boxShadow: "var(--shadow-lg)",
              overflow: "visible",
              transform: `perspective(1000px) rotateX(${mousePos.y * -3}deg) rotateY(${mousePos.x * 3}deg) translateY(${mousePos.y * -5}px)`,
              transition: "transform 0.2s cubic-bezier(0.17, 0.67, 0.83, 0.67)",
              transformStyle: "preserve-3d"
            }}
          >
            {/* Background geometric shapes with continuous animation & parallax */}
            <div className="float-anim shape-1" style={{ position: "absolute", top: "-50px", right: "-30px", width: "160px", height: "160px", background: "rgba(20, 184, 166, 0.08)", borderRadius: "50%", transform: `translateZ(-20px) translateX(${mousePos.x * -15}px) translateY(${mousePos.y * -15}px)`, transition: "transform 0.3s ease-out" }}></div>
            <div className="float-anim shape-2" style={{ position: "absolute", bottom: "-30px", left: "-30px", width: "120px", height: "120px", background: "rgba(15, 118, 110, 0.04)", borderRadius: "24px", transform: `translateZ(-10px) rotate(45deg) translateX(${mousePos.x * 10}px)`, transition: "transform 0.3s ease-out" }}></div>
            
            <div style={{ position: "relative", zIndex: 1, transform: "translateZ(20px)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px", color: "var(--primary)" }}>
                <ShieldCheck className="icon-pulse" size={26} />
                <h3 style={{ fontSize: "1.25rem", color: "var(--text-main)", margin: 0, fontWeight: 700 }}>Management Information System</h3>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="interactive-card">
                  <div className="card-icon" style={{ background: "rgba(15, 118, 110, 0.1)", color: "var(--primary)", padding: "12px", borderRadius: "10px", display: "grid", placeItems: "center" }}>
                    <Users size={22} className="card-lucide-icon" />
                  </div>
                  <div className="card-text">
                    <h4 style={{ margin: 0, fontSize: "0.95rem", color: "var(--text-main)", fontWeight: 700 }}>Membres</h4>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>Suivi des bénéficiaires</span>
                  </div>
                </div>

                <div className="interactive-card">
                  <div className="card-icon" style={{ background: "rgba(15, 118, 110, 0.1)", color: "var(--primary)", padding: "12px", borderRadius: "10px", display: "grid", placeItems: "center" }}>
                    <Layers size={22} className="card-lucide-icon" />
                  </div>
                  <div className="card-text">
                    <h4 style={{ margin: 0, fontSize: "0.95rem", color: "var(--text-main)", fontWeight: 700 }}>Groupes</h4>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>Gestion des GS</span>
                  </div>
                </div>

                <div className="interactive-card">
                  <div className="card-icon" style={{ background: "rgba(15, 118, 110, 0.1)", color: "var(--primary)", padding: "12px", borderRadius: "10px", display: "grid", placeItems: "center" }}>
                    <Globe size={22} className="card-lucide-icon" />
                  </div>
                  <div className="card-text">
                    <h4 style={{ margin: 0, fontSize: "0.95rem", color: "var(--text-main)", fontWeight: 700 }}>Réseaux</h4>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>Coordination</span>
                  </div>
                </div>

                <div className="interactive-card">
                  <div className="card-icon" style={{ background: "rgba(15, 118, 110, 0.1)", color: "var(--primary)", padding: "12px", borderRadius: "10px", display: "grid", placeItems: "center" }}>
                    <BarChart3 size={22} className="card-lucide-icon" />
                  </div>
                  <div className="card-text">
                    <h4 style={{ margin: 0, fontSize: "0.95rem", color: "var(--text-main)", fontWeight: 700 }}>Statistiques</h4>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>Rapports globaux</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <p className="stagger-4" style={{ fontSize: "1.05rem", color: "var(--text-muted)", lineHeight: 1.6, margin: 0, padding: "0 10px" }}>
            Accélérez l'impact de vos projets grâce à une gestion centralisée, transparente et collaborative des membres et des groupes de solidarité.
          </p>
        </div>
      </div>

      {/* Right Column - Login */}
      <div
        className="login-form-section stagger-2"
        style={{
          width: "480px",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px",
          backgroundColor: "var(--surface)",
          overflowY: "auto",
          position: "relative",
          zIndex: 10
        }}
      >
        <div style={{ width: "100%", maxWidth: "380px" }}>
          <div style={{ display: "none" }} className="mobile-only-brand">
             <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
                <img src="/logo.jpg" alt="Logo" style={{ width: "64px", height: "64px", borderRadius: "50%", border: "1px solid var(--border)" }} />
             </div>
             <h2 style={{ fontSize: "1.5rem", color: "var(--primary)", textAlign: "center" }}>TSINJO AINA</h2>
          </div>
          
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "8px", letterSpacing: "-0.02em" }}>Bienvenue</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "24px" }}>
            Connectez-vous pour accéder à votre espace.
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <label className="input-animate">
              Nom d'utilisateur ou Email
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", transition: "color 0.2s" }} className="input-icon">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Ex: admin@tsinjo.org"
                  required
                  disabled={isLoading}
                  style={{ paddingLeft: "40px" }}
                  className="interactive-input"
                />
              </div>
            </label>

            <label className="input-animate">
              Mot de passe
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", transition: "color 0.2s" }} className="input-icon">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                  style={{ paddingLeft: "40px", paddingRight: "40px" }}
                  className="interactive-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    padding: 0,
                  }}
                  className="eye-btn"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {errorMsg && (
              <div className="error-animate" style={{
                background: "var(--danger-bg)",
                border: "1px solid var(--danger)",
                color: "var(--danger-text)",
                padding: "10px 14px",
                borderRadius: "var(--radius-md)",
                fontSize: "0.85rem",
                fontWeight: 500,
              }}>
                {errorMsg}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              style={{ width: "100%", padding: "12px", fontSize: "0.95rem", marginTop: "8px" }}
              className="interactive-btn"
            >
              Se connecter
            </Button>
          </form>

          <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid var(--border)", textAlign: "center" }}>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: 0 }} className="footer-link-animate">
              TSINJO AINA ONG &copy; 2026. <br /> Plateforme professionnelle.
            </p>
          </div>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        /* --- Background Effects --- */
        .login-background {
          position: absolute;
          top: -20px; left: -20px; right: -20px; bottom: -20px;
          z-index: 1;
          background-image: url('https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=2000&auto=format&fit=crop');
          background-size: cover;
          background-position: center;
          filter: blur(8px) brightness(0.8);
          opacity: 0.3;
        }
        .login-overlay {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          z-index: 2;
          background: linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(20, 184, 166, 0.15) 100%);
        }

        /* --- Animations d'entrée (Fade In Slide Up) --- */
        .login-page-container {
          opacity: 0;
          transition: opacity 0.5s ease-out;
        }
        .login-page-container.visible {
          opacity: 1;
        }
        
        .stagger-1 { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both; }
        .stagger-2 { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both; }
        .stagger-3 { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both; }
        .stagger-4 { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both; }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* --- Micro-interactions des Cartes (Hover) --- */
        .interactive-card {
          display: flex;
          align-items: center;
          gap: 14px;
          background: var(--background);
          padding: 14px;
          border-radius: 12px;
          border: 1px solid transparent;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: pointer;
        }
        .interactive-card:hover {
          transform: translateY(-4px) scale(1.02);
          border-color: rgba(20, 184, 166, 0.4);
          box-shadow: 0 10px 15px -3px rgba(20, 184, 166, 0.1);
          background: var(--surface);
        }
        .interactive-card:hover .card-icon {
          background: var(--primary) !important;
          color: var(--text-on-primary) !important;
        }
        .interactive-card:hover .card-lucide-icon {
          animation: wiggle 0.5s ease-in-out;
        }
        .card-icon {
          transition: all 0.3s ease;
        }
        
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }

        /* --- Animation d'illustration (Respiration et Parallaxe) --- */
        .float-anim {
          animation: float 6s ease-in-out infinite;
        }
        .shape-2 {
          animation: float2 8s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1) translateZ(-20px); }
          50% { transform: translateY(-15px) scale(1.05) translateZ(-20px); }
        }
        @keyframes float2 {
          0%, 100% { transform: translateY(0) rotate(45deg) translateZ(-10px); }
          50% { transform: translateY(10px) rotate(50deg) translateZ(-10px); }
        }
        
        .icon-pulse {
          animation: pulse 3s infinite ease-in-out;
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }

        /* --- Formulaires & Boutons --- */
        .interactive-input {
          transition: all 0.25s ease;
          border: 1px solid var(--border);
        }
        .interactive-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.15);
          transform: translateY(-2px);
        }
        .interactive-input:focus ~ .input-icon,
        .input-animate:focus-within .input-icon {
          color: var(--primary) !important;
        }
        
        .interactive-btn {
          position: relative;
          overflow: hidden;
          transition: all 0.25s ease;
        }
        .interactive-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 12px -3px rgba(15, 118, 110, 0.2);
        }
        .interactive-btn:active {
          transform: translateY(1px);
          box-shadow: 0 2px 4px -1px rgba(15, 118, 110, 0.2);
        }
        
        .eye-btn {
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .eye-btn:hover {
          color: var(--primary) !important;
          transform: translateY(-50%) scale(1.1) !important;
        }

        .error-animate {
          animation: shake 0.4s ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        .logo-container:hover {
          transform: scale(1.05) rotate(-3deg) !important;
        }

        /* Prefers-reduced-motion fallback */
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }

        @media (max-width: 900px) {
          .login-hero-section {
            display: none !important;
          }
          .login-form-section {
            width: 100% !important;
            padding: 24px !important;
          }
          .mobile-only-brand {
            display: block !important;
            margin-bottom: 24px;
          }
        }
      `}} />
    </div>
  );
}
