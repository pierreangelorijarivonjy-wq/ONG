"use client";

import Card from "@/components/Card/Card";
import { useSearch } from "@/components/Layout/SearchContext";
import Table from "@/components/Table/Table";
import { useData } from "@/context/DataContext";

export default function DashboardPage() {
  const { searchQuery } = useSearch();
  const { members, groups, networks } = useData();

  const totalMembers = members.length;
  const autonomousCount = members.filter((m) => m.autonome).length;
  const autonomyPct = totalMembers > 0 ? ((autonomousCount / totalMembers) * 100).toFixed(0) : "0";

  const statCards = [
    {
      title: "Membres enregistrés",
      value: totalMembers.toString(),
      hint: `${femaleCount()} femmes inscrites`,
      tone: "accent" as const,
    },
    {
      title: "Groupes solidaires",
      value: groups.length.toString(),
      hint: "Suivi en temps réel",
    },
    {
      title: "Réseaux actifs",
      value: networks.length.toString(),
      hint: "Structures de solidarité",
    },
    {
      title: "Taux d'Autonomie",
      value: `${autonomyPct}%`,
      hint: "Objectif global",
    },
  ];

  function femaleCount() {
    return members.filter((m) => m.sexe === "F").length;
  }

  const normalizedQuery = searchQuery
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

  // Create table rows for the 5 most recently created/updated or simple first 5 members
  const recentRows = members.slice(0, 5).map((m) => [
    m.name,
    m.responsabilite || "Simple membre",
    m.groupName || "-",
    m.autonome ? "🏆 Autonome" : "Accompagné",
  ]);

  const filteredRecentRows = recentRows.filter((row) =>
    row.join(" ").toLowerCase().includes(normalizedQuery)
  );

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Vue d’ensemble</p>
          <h2>Tableau de Bord</h2>
        </div>
        <span className="status-pill">Système opérationnel</span>
      </div>

      <div className="stats-grid">
        {statCards.map((card) => (
          <Card
            key={card.title}
            title={card.title}
            value={card.value}
            hint={card.hint}
            tone={card.tone}
          />
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Membres de la base</h3>
            <a href="/membres">Voir tout</a>
          </div>
          <Table
            headers={["Nom", "Responsabilité", "Groupe (GS)", "Statut d'Autonomie"]}
            rows={filteredRecentRows}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Informations & Rappels</h3>
          </div>
          <ul className="bullet-list">
            <li>Les données d'importation sont lues à partir de feuilles Excel structurées.</li>
            <li>Calcul automatique de l'autonomie selon les paquets de formations certifiés.</li>
            <li>Toutes les statistiques démographiques de genre et d'âge se mettent à jour automatiquement à chaque import.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
