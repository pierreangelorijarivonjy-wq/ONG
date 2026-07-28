/**
 * services/import-export.service.ts
 * ----------------------------------
 * Service centralisé pour l'import et l'export de données.
 * Prépare les appels futurs vers le backend pour les formats CSV et PDF.
 */

import { Member, SolidariteGroup, Network, ExportFormat, ServiceResult } from "@/lib/types";
import { toServiceError } from "@/lib/errors";

export const importExportService = {
  /**
   * Import Excel — délègue au parseur existant.
   * Le résultat est passé au DataContext qui appelle membersService.importBatch().
   * Futur : POST /import/excel (FormData)
   */
  async importExcel(file: File): Promise<ServiceResult<{ members: Member[]; groups: SolidariteGroup[]; networks: Network[] }>> {
    try {
      // La logique de parsing Excel reste dans le composant d'import existant.
      // Ce service sera le point d'entrée API quand le backend sera prêt.
      throw new Error("Utiliser le parseur Excel du composant Import pour l'instant.");
    } catch (error) { return toServiceError(error); }
  },

  /**
   * Export Excel — déclenche le téléchargement côté client.
   * Futur : GET /export/excel?format=xlsx
   */
  async exportExcel(data: { members: Member[]; groups: SolidariteGroup[]; networks: Network[] }): Promise<ServiceResult<boolean>> {
    try {
      // La logique d'export XLSX est actuellement gérée par les composants.
      // Ce stub sera remplacé par un appel API.
      console.info("[ImportExportService] exportExcel called — delegating to component.");
      return { data: true, error: null, success: true };
    } catch (error) { return toServiceError(error); }
  },

  /**
   * Export CSV — stub pour future implémentation.
   * Futur : GET /export/csv
   */
  async exportCsv(data: object[]): Promise<ServiceResult<string>> {
    try {
      const headers = Object.keys(data[0] || {}).join(",");
      const rows = data.map((row) =>
        Object.values(row as Record<string, unknown>).map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      );
      const csv = [headers, ...rows].join("\n");
      return { data: csv, error: null, success: true };
    } catch (error) { return toServiceError(error); }
  },

  /**
   * Export PDF — stub pour future implémentation.
   * Futur : POST /export/pdf avec les données à rendre
   */
  async exportPdf(): Promise<ServiceResult<boolean>> {
    try {
      // Utiliser window.print() pour l'instant (géré par PrintLayout component)
      if (typeof window !== "undefined") window.print();
      return { data: true, error: null, success: true };
    } catch (error) { return toServiceError(error); }
  },

  /** Télécharge un blob en tant que fichier */
  downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  /** Télécharge une chaîne CSV en tant que fichier */
  downloadCsv(csv: string, filename: string): void {
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    importExportService.downloadBlob(blob, filename);
  },
};
