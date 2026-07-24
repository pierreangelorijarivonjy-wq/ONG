import ImportBlock from "@/components/Import/ImportBlock";

export default function ImportPage() {
  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Traitement des données</p>
          <h2>Import Excel</h2>
        </div>
      </div>

      <div className="panel">
        <h3>Chargement de données</h3>
        <p className="section-copy">
          Sélectionnez un fichier Excel pour préparer l’importation de membres, groupes ou réseaux.
        </p>
        <ImportBlock />
      </div>
    </section>
  );
}
