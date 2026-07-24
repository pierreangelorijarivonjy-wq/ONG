export default function ProfilePage() {
  return (
    <section className="page-section">
      <div className="section-heading with-actions">
        <div>
          <p className="eyebrow">Mon profil</p>
          <h2>Compte administrateur</h2>
        </div>
      </div>

      <div className="panel">
        <div className="profile-grid">
          <div>
            <p className="section-copy">Nom</p>
            <h3>Admin Tsinjo Aina</h3>
          </div>
          <div>
            <p className="section-copy">Email</p>
            <h3>admin@tsinjoaina.org</h3>
          </div>
          <div>
            <p className="section-copy">Rôle</p>
            <h3>Administrateur</h3>
          </div>
          <div>
            <p className="section-copy">Dernière connexion</p>
            <h3>Aujourd'hui</h3>
          </div>
        </div>

        <div className="profile-actions">
          <button className="button primary">Modifier le profil</button>
          <button className="button ghost">Se déconnecter</button>
        </div>
      </div>
    </section>
  );
}
