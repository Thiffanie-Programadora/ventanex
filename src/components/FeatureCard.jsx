export default function FeatureCard({ title, subtitle, type }) {
  return (
    <article className="feature-item">
      <div className={`icon icon-${type}`} aria-hidden="true" />
      <div className="feature-copy">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
      <button className="mini-arrow" type="button" aria-label={`Más información de ${title}`}>
        →
      </button>
    </article>
  );
}
