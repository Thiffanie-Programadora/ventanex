import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
const API_BASE = 'http://localhost:3000';

const fallbackGallery = [
  {
    id: 'fallback-gallery',
    titulo: 'Renovación residencial',
    fotoAntes: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    fotoDespues: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80',
    descripcion: 'Ejemplo de renovación con mayor luminosidad y aislamiento.'
  }
];

const fallbackTestimonials = [
  {
    id: 'fallback-testimonial',
    nombre: 'María Pérez',
    comentario: 'La instalación superó nuestras expectativas. La calidad, el acabado y la atención fueron impecables.',
    calificacion: 5
  }
];

const values = [
  {
    title: 'quality',
    text: 'qualityText',
    icon: 'cert'
  },
  {
    title: 'technical',
    text: 'technicalText',
    icon: 'tools'
  },
  {
    title: 'personal',
    text: 'personalText',
    icon: 'support'
  }
];

export default function HomePage({ onOpenLogin, session, onLogout, showToast }) {
  const { language, t } = useLanguage();
  const isEnglish = language === 'en';
  const [gallery, setGallery] = useState(fallbackGallery);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const loadPublicModules = async () => {
      try {
        const [galleryResponse, testimonialsResponse] = await Promise.all([
          fetch(`${API_BASE}/galeria`),
          fetch(`${API_BASE}/testimonios`)
        ]);

        if (galleryResponse.ok) {
          const galleryData = await galleryResponse.json();
          if (galleryData.length) setGallery(galleryData);
        }
        if (testimonialsResponse.ok) {
          const testimonialData = await testimonialsResponse.json();
          if (testimonialData.length) setTestimonials(testimonialData);
        }
      } catch {
        showToast?.('API no disponible: se muestran datos de ejemplo');
      }
    };

    loadPublicModules();
    const refreshGallery = window.setInterval(loadPublicModules, 5000);
    return () => window.clearInterval(refreshGallery);
  }, [showToast]);

  return (
    <div className="page-shell">
      <Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} />

      <main className="landing-page">
        <section className="hero-section">
          <div className="hero-overlay" id="inicio">
            <p className="eyebrow">{t('home.eyebrow')}</p>
            <h1>{t('home.title')}</h1>
            <p className="subtitle">{t('home.subtitle')}</p>
            <div className="hero-actions">
              <Link className="button primary" to="/cotizador">
                {t('home.quote')}
              </Link>
              <Link className="button secondary" to="/catalogo">
                {t('home.catalog')}
              </Link>
            </div>
            <div className="slider-indicator" aria-label="Indicador de carrusel">
              <span className="slider-dot active" />
              <span className="slider-dot" />
              <span className="slider-dot" />
            </div>
          </div>
        </section>

        <section className="why-section">
          <div className="section-heading">
            <p className="section-kicker">{t('home.why')}</p>
            <h2>{t('home.whyTitle')}</h2>
          </div>

          <div className="values-grid">
            {values.map((value) => (
              <article className="value-card" key={value.title}>
                <div className={`value-icon icon-${value.icon}`} aria-hidden="true" />
                <h3>{t(`home.${value.title}`)}</h3>
                <p>{t(`home.${value.text}`)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="gallery-section" id="galeria">
          <article className="module-card gallery-card">
            <div className="module-header">
              <span className="module-badge">{t('home.gallery')}</span>
            </div>
            <div className="gallery-project-grid">
              {gallery.map((project) => (
                <article className="gallery-project-card" key={project.id}>
                  <img src={project.foto || project.fotoDespues} alt={project.titulo} />
                  <div>
                    <span>{project.categoria || 'Antes y Después'}</span>
                    <h3>{project.titulo}</h3>
                    <p>{project.descripcion}</p>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section className="testimonials-section" id="testimonios">
          <div className="section-heading left">
            <p className="section-kicker">{t('home.testimonials')}</p>
            <h2>{t('home.testimonialsTitle')}</h2>
          </div>

          <div className="testimonials-carousel">
            <button type="button" className="carousel-arrow" onClick={() => setTestimonialIndex((testimonialIndex - 1 + testimonials.length) % testimonials.length)} aria-label="Anterior">‹</button>
            <article className="testimonial-card">
              <p>“{testimonials[testimonialIndex].comentario || testimonials[testimonialIndex].comentarios}”</p>
              <div className="testimonial-author">
                <strong>{testimonials[testimonialIndex].nombre || testimonials[testimonialIndex].cliente}</strong>
                <span>{'★'.repeat(Number(testimonials[testimonialIndex].calificacion || testimonials[testimonialIndex].rating || 5))}</span>
              </div>
            </article>
            <button type="button" className="carousel-arrow" onClick={() => setTestimonialIndex((testimonialIndex + 1) % testimonials.length)} aria-label="Siguiente">›</button>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contacto">
        <div className="footer-grid">
          <div>
            <h3>VENTANEX</h3>
            <ul>
              <li><a href="#inicio">Inicio</a></li>
              <li><Link to="/catalogo">Catálogo</Link></li>
              <li><Link to="/servicios">{isEnglish ? 'Services' : 'Servicios'}</Link></li>
              <li><Link to="/cotizador">{isEnglish ? 'Quote' : 'Cotizador'}</Link></li>
              <li><Link to="/galeria">{isEnglish ? 'Gallery' : 'Galería'}</Link></li>
            </ul>
          </div>
          <div>
            <h3>Servicios y FAQ</h3>
            <ul>
              <li><Link to="/servicios">{isEnglish ? 'Services' : 'Servicios'}</Link></li>
              <li><Link to="/cotizador">{isEnglish ? 'Quote' : 'Cotizador'}</Link></li>
              <li><a href="#testimonios">{isEnglish ? 'Testimonials' : 'Testimonios'}</a></li>
              <li><Link to="/contacto">{isEnglish ? 'Contact' : 'Contacto'}</Link></li>
            </ul>
          </div>
          <div>
            <h3>Contacto</h3>
            <ul>
              <li>📞 +506 6381-1395</li>
              <li>✉️ ventanexcr@gmail.com</li>
              <li>📍 Desamparados</li>
              <li><a href="https://www.facebook.com/" target="_blank" rel="noreferrer">f</a> <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">in</a></li>
            </ul>
          </div>
        </div>
        <div className="copyright">Copyright © 2026 Ventanes Ventanex LLC. Todos los derechos reservados.</div>
      </footer>

    </div>
  );
}
