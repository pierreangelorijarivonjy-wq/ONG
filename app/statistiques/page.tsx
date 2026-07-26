"use client";

import Card from "@/components/Card/Card";
import { useData } from "@/context/DataContext";
import PrintLayout from "@/components/PrintLayout/PrintLayout";

export default function StatistiquesPage() {
  const { members, groups, networks } = useData();

  // Basic aggregations
  const totalMembers = members.length;
  const autonomousCount = members.filter((m) => m.autonome).length;
  const autonomyRate = totalMembers > 0 ? (autonomousCount / totalMembers) * 100 : 0;

  const femaleCount = members.filter((m) => m.sexe === "F").length;
  const maleCount = members.filter((m) => m.sexe === "M").length;

  // Youth (< 26 years old) stats
  const youthMembers = members.filter((m) => m.age < 26);
  const totalYouth = youthMembers.length;
  const femaleYouth = youthMembers.filter((m) => m.sexe === "F").length;
  const maleYouth = youthMembers.filter((m) => m.sexe === "M").length;

  // Responsibilities governance balance
  const presidents = members.filter((m) => m.responsabilite.toLowerCase().includes("président") || m.responsabilite.toLowerCase().includes("president"));
  const femalePresidents = presidents.filter((m) => m.sexe === "F").length;
  const malePresidents = presidents.filter((m) => m.sexe === "M").length;

  const treasurers = members.filter((m) => m.responsabilite.toLowerCase().includes("trésorier") || m.responsabilite.toLowerCase().includes("tresorier"));
  const femaleTreasurers = treasurers.filter((m) => m.sexe === "F").length;
  const maleTreasurers = treasurers.filter((m) => m.sexe === "M").length;

  const secretaries = members.filter((m) => m.responsabilite.toLowerCase().includes("secrétaire") || m.responsabilite.toLowerCase().includes("secretaire"));
  const femaleSecretaries = secretaries.filter((m) => m.sexe === "F").length;
  const maleSecretaries = secretaries.filter((m) => m.sexe === "M").length;

  // Training packages completion rates
  const countTraining = (key: keyof typeof members[0]["formations"]) => {
    return members.filter((m) => m.formations[key] === true).length;
  };

  const pctTraining = (key: keyof typeof members[0]["formations"]) => {
    return totalMembers > 0 ? ((countTraining(key) / totalMembers) * 100).toFixed(0) : "0";
  };

  // Agroecology and Nutrition validation counts
  const agroecologyCount = members.filter((m) => m.formations.agroecologie).length;
  const nutritionCount = members.filter((m) => m.formations.nutrition).length;

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="page-section">
      <div className="section-heading no-print">
        <div>
          <p className="eyebrow">Rapports d'impact</p>
          <h2>Statistiques de Performance</h2>
        </div>
        <button className="button ghost" onClick={handlePrint}>Imprimer le rapport</button>
      </div>

      <PrintLayout title="Rapport des Statistiques de Performance" />

      {/* Overview stats */}
      <div className="stats-grid" style={{ marginBottom: "24px" }}>
        <Card title="Membres Totaux" value={totalMembers.toString()} hint="Inscrits dans les GS" />
        <Card title="Taux d'Autonomie" value={`${autonomyRate.toFixed(0)}%`} hint={`${autonomousCount} bénéficiaires autonomes`} tone="accent" />
        <Card title="Groupes de Solidarité" value={groups.length.toString()} hint="Unités locales" />
        <Card title="Réseaux Structurés" value={networks.length.toString()} hint="Coopératives autonomes" />
      </div>

      <div className="dashboard-grid">
        {/* Gender & Youth Breakdown */}
        <div className="panel">
          <div className="panel-header">
            <h3>Structure Démographique</h3>
          </div>
          
          <div style={{ display: "grid", gap: "10px", marginTop: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px", background: "#fbfcf9", borderRadius: "8px", border: "1px solid var(--border)" }}>
              <span>Femmes (F)</span>
              <strong>{femaleCount} ({totalMembers > 0 ? ((femaleCount/totalMembers)*100).toFixed(0) : 0}%)</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px", background: "#fbfcf9", borderRadius: "8px", border: "1px solid var(--border)" }}>
              <span>Hommes (H)</span>
              <strong>{maleCount} ({totalMembers > 0 ? ((maleCount/totalMembers)*100).toFixed(0) : 0}%)</strong>
            </div>
          </div>

          <h4 style={{ color: "var(--accent)", marginTop: "20px", marginBottom: "8px", fontSize: "0.85rem", textTransform: "uppercase" }}>
            Focus Jeunes de moins de 26 ans
          </h4>
          <div style={{ display: "grid", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
              <span>Total jeunes (&lt; 26 ans) :</span>
              <strong>{totalYouth} membres</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
              <span>• Jeunes Filles (F) :</span>
              <strong>{femaleYouth} ({totalYouth > 0 ? ((femaleYouth/totalYouth)*100).toFixed(0) : 0}%)</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
              <span>• Jeunes Garçons (H) :</span>
              <strong>{maleYouth} ({totalYouth > 0 ? ((maleYouth/totalYouth)*100).toFixed(0) : 0}%)</strong>
            </div>
          </div>
        </div>

        {/* Governance & Gender Balance */}
        <div className="panel">
          <div className="panel-header">
            <h3>Gouvernance et Parité aux postes clés</h3>
          </div>
          <table className="data-table" style={{ fontSize: "0.9rem", marginTop: 0 }}>
            <thead>
              <tr>
                <th>Rôle</th>
                <th>Femmes (F)</th>
                <th>Hommes (H)</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Président(e)</strong></td>
                <td style={{ color: "#be185d", fontWeight: "bold" }}>{femalePresidents}</td>
                <td style={{ color: "#0369a1", fontWeight: "bold" }}>{malePresidents}</td>
                <td>{presidents.length}</td>
              </tr>
              <tr>
                <td><strong>Trésorier(e)</strong></td>
                <td style={{ color: "#be185d", fontWeight: "bold" }}>{femaleTreasurers}</td>
                <td style={{ color: "#0369a1", fontWeight: "bold" }}>{maleTreasurers}</td>
                <td>{treasurers.length}</td>
              </tr>
              <tr>
                <td><strong>Secrétaire</strong></td>
                <td style={{ color: "#be185d", fontWeight: "bold" }}>{femaleSecretaries}</td>
                <td style={{ color: "#0369a1", fontWeight: "bold" }}>{maleSecretaries}</td>
                <td>{secretaries.length}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Skill training pack validation progress */}
      <div className="panel" style={{ marginTop: "24px" }}>
        <div className="panel-header">
          <h3>Taux de Validation des Parcours de Formations</h3>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "10px" }}>
          
          <div style={{ padding: "12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "var(--muted)", fontSize: "0.85rem" }}>Gestion Simplifiée</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem" }}>{pctTraining("gestionSimplifiee")}%</strong>
              <small>{countTraining("gestionSimplifiee")} validés</small>
            </div>
          </div>

          <div style={{ padding: "12px", background: "#f0fdf4", border: "1px solid #86efac", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "#166534", fontSize: "0.85rem", fontWeight: "600" }}>🌱 Agroécologie (Global)</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem", color: "#166534" }}>{totalMembers > 0 ? ((agroecologyCount/totalMembers)*100).toFixed(0) : 0}%</strong>
              <small style={{ color: "#166534" }}>{agroecologyCount} validés</small>
            </div>
            <div style={{ display: "flex", gap: "8px", fontSize: "0.75rem", color: "#166534", marginTop: "8px" }}>
              <span>Eau: {pctTraining("eau")}%</span>
              <span>Sol: {pctTraining("sol")}%</span>
              <span>Veg: {pctTraining("vegetaux")}%</span>
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)" }}>
            <span style={{ display: "block", color: "var(--muted)", fontSize: "0.85rem" }}>🌾 Prod. Semences</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem" }}>{pctTraining("productionSemences")}%</strong>
              <small>{countTraining("productionSemences")} validés</small>
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--warning-bg)", border: "1px solid var(--warning)", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "#92400e", fontSize: "0.85rem", fontWeight: "600" }}>🍎 Nutrition (Global)</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem", color: "#92400e" }}>{totalMembers > 0 ? ((nutritionCount/totalMembers)*100).toFixed(0) : 0}%</strong>
              <small style={{ color: "#92400e" }}>{nutritionCount} validés</small>
            </div>
            <div style={{ display: "flex", gap: "8px", fontSize: "0.75rem", color: "#92400e", marginTop: "8px" }}>
              <span>Alim: {pctTraining("alimentationSaine")}%</span>
              <span>EAH: {pctTraining("eah")}%</span>
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "var(--muted)", fontSize: "0.85rem" }}>🏺 Conserv. Produits</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem" }}>{pctTraining("conservationProduits")}%</strong>
              <small>{countTraining("conservationProduits")} validés</small>
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "var(--muted)", fontSize: "0.85rem" }}>🧪 Transf. Produits</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem" }}>{pctTraining("transformationProduits")}%</strong>
              <small>{countTraining("transformationProduits")} validés</small>
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "var(--muted)", fontSize: "0.85rem" }}>👥 Thématique Genre</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem" }}>{pctTraining("genre")}%</strong>
              <small>{countTraining("genre")} validés</small>
            </div>
          </div>

          <div style={{ padding: "12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "10px" }}>
            <span style={{ display: "block", color: "var(--muted)", fontSize: "0.85rem" }}>⛈️ EPRACC</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "4px" }}>
              <strong style={{ fontSize: "1.4rem" }}>{pctTraining("epracc")}%</strong>
              <small>{countTraining("epracc")} validés</small>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
