"use client";

import React, { useState, useMemo } from "react";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/Card/Card";
import PrintLayout from "@/components/PrintLayout/PrintLayout";

export default function RapportsPage() {
  const { members, groups, networks } = useData();
  const { users, currentUser } = useAuth();
  
  // States of selection
  const [selectedSoId, setSelectedSoId] = useState<string>("");
  const [selectedCommune, setSelectedCommune] = useState<string>("");

  // Get all SOs list
  const sosList = useMemo(() => {
    return users.filter((u) => u.role_applicatif === "SAISIE");
  }, [users]);

  // Get unique communes from all members in the database
  const communesList = useMemo(() => {
    const communesSet = new Set(members.map((m) => m.commune).filter(Boolean));
    return Array.from(communesSet);
  }, [members]);

  // Apply filters
  const filteredData = useMemo(() => {
    let resultMembers = [...members];
    let resultGroups = [...groups];
    let resultNetworks = [...networks];

    // Filter by SO
    if (selectedSoId) {
      const soIdNum = parseInt(selectedSoId);
      resultMembers = resultMembers.filter((m) => m.created_by === soIdNum);
      resultGroups = resultGroups.filter((g) => g.created_by === soIdNum);
      resultNetworks = resultNetworks.filter((n) => n.created_by === soIdNum);
    }

    // Filter by Commune
    if (selectedCommune) {
      resultMembers = resultMembers.filter((m) => m.commune === selectedCommune);
      resultGroups = resultGroups.filter((g) => {
        const groupMembers = members.filter((m) => m.groupName === g.name);
        return groupMembers.some((m) => m.commune === selectedCommune);
      });
      // networks are linked to GS, we filter by selected commune in this view
    }

    return {
      members: resultMembers,
      groups: resultGroups,
      networks: resultNetworks,
    };
  }, [members, groups, networks, selectedSoId, selectedCommune]);

  // Compute stats on filtered data
  const totalMembers = filteredData.members.length;
  const autonomousCount = filteredData.members.filter((m) => m.autonome).length;
  const autonomyRate = totalMembers > 0 ? (autonomousCount / totalMembers) * 100 : 0;
  
  const femaleCount = filteredData.members.filter((m) => m.sexe === "F").length;
  const maleCount = filteredData.members.filter((m) => m.sexe === "M").length;

  const countTraining = (key: keyof typeof members[0]["formations"]) => {
    return filteredData.members.filter((m) => m.formations[key] === true).length;
  };

  const pctTraining = (key: keyof typeof members[0]["formations"]) => {
    return totalMembers > 0 ? ((countTraining(key) / totalMembers) * 100).toFixed(0) : "0";
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const escapeCsvValue = (value: string) => `"${value.replace(/"/g, '""')}"`;
    
    let reportTitle = "Rapport - Global";
    if (selectedSoId) {
      const soName = users.find(u => u.id === parseInt(selectedSoId))?.nom || "";
      reportTitle += ` - SO ${soName}`;
    }
    if (selectedCommune) {
      reportTitle += ` - Commune ${selectedCommune}`;
    }

    const csvRows = [
      ["Titre du Rapport", reportTitle],
      ["Date d'extraction", new Date().toLocaleString("fr-FR")],
      [],
      ["Indicateur clé", "Valeur"],
      ["Nombre total de membres", totalMembers.toString()],
      ["Nombre de membres autonomes", autonomousCount.toString()],
      ["Taux d'autonomie", `${autonomyRate.toFixed(1)}%`],
      ["Nombre total de femmes", femaleCount.toString()],
      ["Nombre total d'hommes", maleCount.toString()],
      ["Nombre de Groupes de Solidarité", filteredData.groups.length.toString()],
      ["Nombre de Réseaux", filteredData.networks.length.toString()],
      [],
      ["Paquet de formation", "Taux de validation (%)", "Membres certifiés"],
      ["Gestion Simplifiée", `${pctTraining("gestionSimplifiee")}%`, countTraining("gestionSimplifiee").toString()],
      ["Agroécologie Eau", `${pctTraining("eau")}%`, countTraining("eau").toString()],
      ["Agroécologie Sol", `${pctTraining("sol")}%`, countTraining("sol").toString()],
      ["Agroécologie Végétaux", `${pctTraining("vegetaux")}%`, countTraining("vegetaux").toString()],
      ["Production Semences", `${pctTraining("productionSemences")}%`, countTraining("productionSemences").toString()],
      ["Alimentation Saine", `${pctTraining("alimentationSaine")}%`, countTraining("alimentationSaine").toString()],
      ["EAH (Hygiène)", `${pctTraining("eah")}%`, countTraining("eah").toString()],
      ["Conservation Produits", `${pctTraining("conservationProduits")}%`, countTraining("conservationProduits").toString()],
      ["Transformation Produits", `${pctTraining("transformationProduits")}%`, countTraining("transformationProduits").toString()],
      ["Thématique Genre", `${pctTraining("genre")}%`, countTraining("genre").toString()],
      ["EPRACC", `${pctTraining("epracc")}%`, countTraining("epracc").toString()]
    ];

    const csvContent = csvRows.map((row) => row.map(escapeCsvValue).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `rapport-tsinjo-aina-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    URL.revokeObjectURL(downloadUrl);
  };

  // Restrict access
  const isAuthorized = currentUser?.role_applicatif === "VALIDATION" || currentUser?.role_applicatif === "ADMINISTRATEUR_SYSTEME";

  if (!isAuthorized) {
    return (
      <section className="page-section" style={{ textAlign: "center", padding: "48px 24px" }}>
        <p style={{ fontSize: "3rem" }}>🚫</p>
        <h2>Accès Interdit</h2>
        <p className="section-copy">Seuls les Chefs de Projet et les Administrateurs ont accès au module des rapports.</p>
      </section>
    );
  }

  const selectedSoUser = users.find(u => u.id === parseInt(selectedSoId));

  return (
    <section className="page-section">
      <div className="section-heading with-actions no-print">
        <div>
          <p className="eyebrow">Supervision & Consolidation</p>
          <h2>Rapports et Analyses Globales</h2>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button className="button ghost" onClick={handlePrint}>
            🖨️ Imprimer la page
          </button>
          <button className="button primary" onClick={handleExportCSV}>
            📥 Exporter les données
          </button>
        </div>
      </div>

      <p className="section-copy no-print" style={{ marginBottom: "20px" }}>
        Utilisez les filtres ci-dessous pour filtrer les indicateurs de l'ONG par Socio-Organisateur responsable et par Commune d'intervention.
      </p>

      {/* FILTER BAR PANEL */}
      <div className="panel no-print" style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 240px" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Socio-Organisateur (SO) responsable</span>
            <select
              value={selectedSoId}
              onChange={(e) => setSelectedSoId(e.target.value)}
              style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid var(--border)" }}
            >
              <option value="">Tous les Socio-Organisateurs (Global)</option>
              {sosList.map((so) => (
                <option key={so.id} value={so.id.toString()}>
                  {so.prenom} {so.nom} ({so.commune || "Zone"})
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "1 1 240px" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Commune d'intervention</span>
            <select
              value={selectedCommune}
              onChange={(e) => setSelectedCommune(e.target.value)}
              style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid var(--border)" }}
            >
              <option value="">Toutes les Communes (Global)</option>
              {communesList.map((com) => (
                <option key={com} value={com}>
                  {com}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <PrintLayout title="Rapports et Analyses Globales" />

      {/* STATS TILES */}
      <div className="stats-grid" style={{ marginBottom: "24px" }}>
        <Card
          title="Bénéficiaires filtrés"
          value={totalMembers.toString()}
          hint={`${femaleCount} Femmes | ${maleCount} Hommes`}
        />
        <Card
          title="Taux d'Autonomie"
          value={`${autonomyRate.toFixed(0)}%`}
          hint={`${autonomousCount} bénéficiaires certifiés`}
          tone="accent"
        />
        <Card
          title="Groupes (GS) concernés"
          value={filteredData.groups.length.toString()}
          hint="Unités structurelles"
        />
        <Card
          title="Réseaux de coordination"
          value={filteredData.networks.length.toString()}
          hint="Coopératives de district"
        />
      </div>

      <div className="dashboard-grid">
        {/* Training pack breakdown */}
        <div className="panel">
          <div className="panel-header">
            <h3>Taux de validation des formations dans le secteur</h3>
          </div>
          
          <div style={{ display: "grid", gap: "10px", marginTop: "14px" }}>
            {[
              { name: "Gestion Simplifiée", key: "gestionSimplifiee" },
              { name: "Agroécologie - Gestion de l'Eau", key: "eau" },
              { name: "Agroécologie - Gestion du Sol", key: "sol" },
              { name: "Agroécologie - Gestion des Végétaux", key: "vegetaux" },
              { name: "Production de Semences", key: "productionSemences" },
              { name: "Alimentation Saine", key: "alimentationSaine" },
              { name: "EAH (Eau, Assainissement, Hygiène)", key: "eah" },
              { name: "Conservation des Produits", key: "conservationProduits" },
              { name: "Transformation des Produits", key: "transformationProduits" },
              { name: "Thématique Genre", key: "genre" },
              { name: "EPRACC", key: "epracc" },
            ].map((theme) => {
              const pct = pctTraining(theme.key as keyof typeof members[0]["formations"]);
              return (
                <div key={theme.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "8px" }}>
                  <span style={{ fontSize: "0.9rem" }}>{theme.name}</span>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                    <div style={{ width: "80px", background: "#eaeaea", height: "8px", borderRadius: "10px", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, background: "var(--accent)", height: "100%" }} />
                    </div>
                    <strong>{pct}%</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Local lists summary */}
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <div className="panel-header">
              <h3>Groupes de Solidarité ({filteredData.groups.length})</h3>
            </div>
            {filteredData.groups.length > 0 ? (
              <div style={{ maxHeight: "200px", overflowY: "auto", display: "grid", gap: "6px" }}>
                {filteredData.groups.map(g => (
                  <div key={g.name} style={{ padding: "8px 10px", background: "white", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "0.88rem", display: "flex", justifyContent: "space-between" }}>
                    <strong>{g.name}</strong>
                    <span>{g.membersCount} membres · {g.village}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Aucun groupe pour ces critères.</p>
            )}
          </div>

          <div>
            <div className="panel-header">
              <h3>Réseaux actifs ({filteredData.networks.length})</h3>
            </div>
            {filteredData.networks.length > 0 ? (
              <div style={{ maxHeight: "200px", overflowY: "auto", display: "grid", gap: "6px" }}>
                {filteredData.networks.map(n => (
                  <div key={n.name} style={{ padding: "8px 10px", background: "white", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "0.88rem", display: "flex", justifyContent: "space-between" }}>
                    <strong>{n.name}</strong>
                    <span>{n.gsMembers.length} GS · {n.autonome ? "🏆 Autonome" : "Accompagné"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Aucun réseau pour ces critères.</p>
            )}
          </div>
          
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "12px", borderRadius: "8px", fontSize: "0.85rem" }}>
            <strong>💡 Analyse de parité :</strong>
            <p style={{ margin: "4px 0 0", color: "#166534" }}>
              Sur ce périmètre filtré, les femmes représentent <strong>{totalMembers > 0 ? ((femaleCount/totalMembers)*100).toFixed(0) : 0}%</strong> des bénéficiaires et les hommes représentent <strong>{totalMembers > 0 ? ((maleCount/totalMembers)*100).toFixed(0) : 0}%</strong>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
