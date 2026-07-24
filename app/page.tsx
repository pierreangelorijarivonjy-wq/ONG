export default function Home() {
  return (
    <main className="page-shell">
      <section className="page-card">
        <h1 className="page-title">TSINJO AINA</h1>
        <p className="page-subtitle">
          Tableau de bord d’administration pour la gestion professionnelle des membres,
          groupes et réseaux d’une organisation.
        </p>

        <div className="link-list">
          <a className="link-pill" href="/dashboard">
            Ouvrir le tableau de bord
          </a>
        </div>

        <div className="card-grid">
          <article className="info-card">
            <h3>Gestion des membres</h3>
            <p>Centraliser les profils, statuts et informations de contact.</p>
          </article>
          <article className="info-card">
            <h3>Groupes de solidarité</h3>
            <p>Suivre les regroupements et l’organisation interne.</p>
          </article>
          <article className="info-card">
            <h3>Réseaux</h3>
            <p>Visualiser les liens et les structures associatives.</p>
          </article>
          <article className="info-card">
            <h3>Import Excel</h3>
            <p>Préparer l’entrée de données à grande échelle.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
