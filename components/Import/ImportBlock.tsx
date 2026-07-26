"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import { useData } from "@/context/DataContext";
import { Member, SolidariteGroup, Network } from "@/lib/types";
import { useNotification } from "@/context/NotificationContext";
import Button from "@/components/UI/Button";
import ConfirmDialog from "@/components/Modal/ConfirmDialog";

function isCellChecked(val: any): boolean {
  if (val === null || val === undefined) return false;
  const s = String(val).trim().toLowerCase();
  return s === "1" || s === "x" || s === "a" || s === "vrai" || s === "true" || s === "oui";
}

export default function ImportBlock() {
  const { importExcelData, resetData } = useData();
  const { addNotification } = useNotification();
  
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setStatus(null);
    setError(null);

    if (file) {
      setFileName(file.name);
    } else {
      setFileName(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Lecture du fichier...");
    setError(null);
    setIsImporting(true);

    const input = event.currentTarget.querySelector("input[type=file]") as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) {
      setError("Aucun fichier sélectionné.");
      setStatus(null);
      addNotification("Aucun fichier sélectionné.", "warning");
      setIsImporting(false);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });

        // Find sheets
        const sheetNames = workbook.SheetNames;
        const mainSheetName = sheetNames.find((name) =>
          name.toLowerCase().includes("donn")
        );
        const networksSheetName = sheetNames.find((name) =>
          name.toLowerCase().includes("reseau")
        );

        if (!mainSheetName) {
          throw new Error(
            "Feuille 'Gestion des données' manquante dans le fichier Excel."
          );
        }

        // Parse main sheet
        const mainSheet = workbook.Sheets[mainSheetName];
        const rawRows = XLSX.utils.sheet_to_json<any[]>(mainSheet, { header: 1 });

        const parsedMembers: Member[] = [];

        for (const row of rawRows) {
          if (!row || row.length < 12) continue;

          // Member ID check
          const num = parseInt(row[1]);
          if (isNaN(num)) continue; // skip titles, header lines, or footers

          const name = String(row[2] || "").trim();
          if (!name) continue;

          const chefMenage = String(row[3] || "").trim();
          const noMenage = String(row[4] || "").trim();
          const groupName = String(row[5] || "").trim();

          // Safe group creation date
          let groupCreationDate = "";
          if (row[6]) {
            if (row[6] instanceof Date) {
              groupCreationDate = row[6].toISOString().split("T")[0];
            } else {
              groupCreationDate = String(row[6]).split(" ")[0];
            }
          }

          const village = String(row[7] || "").trim();
          const fokontany = String(row[8] || "").trim();
          const commune = String(row[9] || "").trim();
          const age = parseInt(row[10]) || 0;
          const sexe = String(row[11] || "").trim().toUpperCase() === "F" ? "F" : "M";

          // Responsabilités
          let responsabilite = "Simple membre";
          if (isCellChecked(row[12])) responsabilite = "Président(e)";
          else if (isCellChecked(row[13])) responsabilite = "Trésorier(e)";
          else if (isCellChecked(row[14])) responsabilite = "Secrétaire";
          else if (row[15] && String(row[15]).trim() !== "") {
            responsabilite = String(row[15]).trim();
          }

          const reseau = String(row[16] || "").trim();

          // Formations mapping matching original Excel columns index
          const f = {
            gestionSimplifiee: isCellChecked(row[17]),
            eau: isCellChecked(row[18]),
            sol: isCellChecked(row[19]),
            vegetaux: isCellChecked(row[20]),
            agroecologie: false, // will compute
            productionSemences: isCellChecked(row[22]),
            alimentationSaine: isCellChecked(row[23]),
            eah: isCellChecked(row[24]),
            nutrition: false, // will compute
            conservationProduits: isCellChecked(row[26]),
            transformationProduits: isCellChecked(row[27]),
            genre: isCellChecked(row[28]),
            epracc: isCellChecked(row[29]),
            autre: row[30] ? String(row[30]).trim() : "",
          };

          // Compute business rules
          f.agroecologie = f.eau && f.sol && f.vegetaux;
          f.nutrition = f.alimentationSaine && f.eah;

          const autonome =
            f.gestionSimplifiee &&
            f.agroecologie &&
            f.productionSemences &&
            f.nutrition &&
            f.conservationProduits &&
            f.transformationProduits &&
            f.genre &&
            f.epracc;

          parsedMembers.push({
            id: num,
            name,
            chefMenage,
            noMenage,
            groupName,
            groupCreationDate,
            village,
            fokontany,
            commune,
            age,
            sexe,
            responsabilite,
            reseau,
            formations: f,
            autonome,
          });
        }

        if (parsedMembers.length === 0) {
          throw new Error("Aucun membre valide n'a pu être chargé depuis le fichier.");
        }

        // Dynamically compute groups
        const parsedGroups: SolidariteGroup[] = [];
        const groupMap = new Map<string, Member[]>();
        for (const m of parsedMembers) {
          if (m.groupName) {
            if (!groupMap.has(m.groupName)) {
              groupMap.set(m.groupName, []);
            }
            groupMap.get(m.groupName)!.push(m);
          }
        }

        for (const [name, gMembers] of groupMap.entries()) {
          const first = gMembers[0];
          parsedGroups.push({
            name,
            village: first.village,
            fokontany: first.fokontany,
            membersCount: gMembers.length,
            femmesCount: gMembers.filter((m) => m.sexe === "F").length,
            hommesCount: gMembers.filter((m) => m.sexe === "M").length,
            menagesCount: new Set(gMembers.map((m) => m.noMenage)).size,
          });
        }

        // Extract networks layout
        const networkMap = new Map<string, string[]>();
        if (networksSheetName) {
          const netSheet = workbook.Sheets[networksSheetName];
          const rawNetRows = XLSX.utils.sheet_to_json<any[]>(netSheet, { header: 1 });
          let currentNet = "";

          for (const row of rawNetRows) {
            if (!row || row.length < 3) continue;
            const netVal = String(row[1] || "").trim();
            const gsVal = String(row[2] || "").trim();

            if (netVal && !netVal.toLowerCase().includes("nom du reseau")) {
              currentNet = netVal;
            }

            if (gsVal && currentNet && !gsVal.toLowerCase().includes("membres")) {
              if (!networkMap.has(currentNet)) {
                networkMap.set(currentNet, []);
              }
              if (!networkMap.get(currentNet)!.includes(gsVal)) {
                networkMap.get(currentNet)!.push(gsVal);
              }
            }
          }
        }

        // Fallback for members whose network was filled but not in Networks sheet
        for (const m of parsedMembers) {
          if (m.reseau && m.groupName) {
            if (!networkMap.has(m.reseau)) {
              networkMap.set(m.reseau, []);
            }
            if (!networkMap.get(m.reseau)!.includes(m.groupName)) {
              networkMap.get(m.reseau)!.push(m.groupName);
            }
          }
        }

        const parsedNetworks: Network[] = [];
        for (const [netName, gsNames] of networkMap.entries()) {
          const netMembers = parsedMembers.filter((m) => gsNames.includes(m.groupName));
          parsedNetworks.push({
            name: netName,
            gsMembers: gsNames,
            femmesCount: netMembers.filter((m) => m.sexe === "F").length,
            hommesCount: netMembers.filter((m) => m.sexe === "M").length,
            menagesCount: new Set(netMembers.map((m) => m.noMenage)).size,
            devActivity: true,
            plaidoyer: true,
            devPlan: true,
            autonome: netMembers.length > 0 && netMembers.every((m) => m.autonome),
          });
        }

        // Save imported state
        importExcelData(parsedMembers, parsedGroups, parsedNetworks);
        
        // Simuler un léger délai pour que l'utilisateur perçoive l'état de chargement UX
        setTimeout(() => {
          setStatus(
            `Importation réussie : ${parsedMembers.length} membres, ${parsedGroups.length} groupes et ${parsedNetworks.length} réseaux importés.`
          );
          addNotification("Importation terminée avec succès.", "success");
          setIsImporting(false);
        }, 1000);
        
      } catch (err: any) {
        console.error(err);
        setError(`Erreur lors de l'analyse : ${err?.message || "Format invalide"}`);
        addNotification("Échec de l'importation.", "error");
        setStatus(null);
        setIsImporting(false);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  async function confirmReset() {
    setIsResetting(true);
    await new Promise(r => setTimeout(r, 800)); // Artificial delay UX
    resetData();
    addNotification("Bases de données réinitialisées par défaut.", "info");
    setIsResetting(false);
    setShowResetConfirm(false);
  }

  return (
    <div className="import-block">
      <form className="upload-form" onSubmit={handleSubmit}>
        <label className="upload-input-label">
          <input type="file" accept=".xlsx,.xls" onChange={handleFile} disabled={isImporting} />
          <span className="upload-text">Sélectionner un fichier Excel (.xlsx, .xls)</span>
        </label>
        {fileName ? <p className="upload-file">Fichier sélectionné : {fileName}</p> : null}
        <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
          <Button type="submit" variant="primary" disabled={!fileName} isLoading={isImporting}>
            Valider l’import
          </Button>
          <Button type="button" variant="ghost" onClick={() => setShowResetConfirm(true)} disabled={isImporting}>
            Réinitialiser par défaut
          </Button>
        </div>
      </form>
      
      {status && !isImporting ? <p className="section-copy" style={{ color: "var(--primary)" }}>{status}</p> : null}
      {error ? <p className="section-copy" style={{ color: "var(--danger)" }}>{error}</p> : null}

      <ConfirmDialog
        isOpen={showResetConfirm}
        title="Réinitialiser l'application"
        message="Vous êtes sur le point de réinitialiser toutes les données vers les données exemples ('Factory default'). Toutes les nouvelles entrées seront supprimées. Cette action est irréversible."
        type="danger"
        onConfirm={confirmReset}
        onCancel={() => setShowResetConfirm(false)}
        isConfirming={isResetting}
      />
    </div>
  );
}
