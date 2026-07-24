import MembresManager from "@/components/MembresManager/MembresManager";

export default function MembresPage() {
  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Données de base</p>
          <h2>Membres</h2>
        </div>
      </div>

      <MembresManager />
    </section>
  );
}
