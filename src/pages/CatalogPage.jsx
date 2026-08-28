import Header from '../components/Header.jsx';

export default function CatalogPage({ onOpenLogin, session, onLogout }) {
  return (
    <div className="page-shell catalog-page">
      <Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} />
      <main className="catalog-content">
        <div className="catalog-hero">
          <p className="eyebrow">Catálogo</p>
          <h1>Soluciones para cada espacio</h1>
          <p>
            Descubre modelos de ventanas corredizas, elevables y de aluminio premium diseñados para
            hogares, oficinas y proyectos arquitectónicos.
          </p>
        </div>

        <section className="catalog-grid">
          <article className="catalog-card">
            <div className="catalog-badge">Aluminio</div>
            <h2>Corredizas Slim</h2>
            <p>Perfil elegante y alta luminosidad para espacios modernos.</p>
          </article>

          <article className="catalog-card">
            <div className="catalog-badge">PVC</div>
            <h2>Monorriel</h2>
            <p>Diseño práctico, ahorro energético y excelente aislamiento.</p>
          </article>

          <article className="catalog-card">
            <div className="catalog-badge">Aislante</div>
            <h2>Elevables</h2>
            <p>Sellado superior con tecnología de alto rendimiento.</p>
          </article>
        </section>
      </main>
    </div>
  );
}
