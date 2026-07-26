import React from "react";

interface PrintLayoutProps {
  title: string;
  totalRecords?: number;
}

export default function PrintLayout({ title, totalRecords }: PrintLayoutProps) {
  const currentDate = new Date().toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div className="print-layout-headers">
      <h1>TSINJO AINA</h1>
      <h2>{title}</h2>
      <div className="print-meta">
        <span>Date d'impression : {currentDate}</span>
        {totalRecords !== undefined && (
          <span>Nombre total d'enregistrements : {totalRecords}</span>
        )}
      </div>
    </div>
  );
}
