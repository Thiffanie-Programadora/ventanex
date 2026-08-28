import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';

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

const serviceDetails = {
  Instalación: {
    description: 'Montaje profesional, nivelación y ajuste final de ventanas para garantizar un cierre preciso y un aislamiento óptimo.',
    duration: '1 a 2 días según el proyecto'
  },
  Mantenimiento: {
    description: 'Limpieza, lubricación, revisión de herrajes y ajuste de rieles para recuperar el funcionamiento suave de tus ventanas.',
    duration: '2 a 4 horas'
  }
};

const values = [
  {
    title: 'Calidad Superior',
    text: 'Calidad superior garantizada en cada ventana para hogar y oficina.',
    icon: 'cert'
  },
  {
    title: 'Servicio Técnico Especializado',
    text: 'Personal profesional y capacitado para instalación y mantenimiento.',
    icon: 'tools'
  },
  {
    title: 'Atención Personalizada',
    text: 'Asesoría personalizada según las necesidades del proyecto.',
    icon: 'support'
  }
];

const productCards = [
  {
    title: 'Series Aislantes',
    tag: 'Aislación',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Series de Lujo',
    tag: 'Premium',
    image:
      'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Automatizadas',
    tag: 'Smart',
    image:
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80'
  }
];

export default function HomePage({ onOpenLogin, session, onLogout, showToast }) {
  const [quoteForm, setQuoteForm] = useState({
    nombre: '',
    telefono: '',
    tipoServicio: '',
    detalles: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [gallery, setGallery] = useState(fallbackGallery);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [selectedService, setSelectedService] = useState(null);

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
  }, [showToast]);

  const scrollToQuote = (service = '') => {
    setQuoteForm((current) => ({ ...current, tipoServicio: service }));
    setSelectedService(null);
    document.querySelector('#cotizador')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuoteChange = (event) => {
    const { name, value } = event.target;
    setQuoteForm((current) => ({ ...current, [name]: value }));
  };

  const handleQuoteSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/cotizaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...quoteForm,
          estado: 'Pendiente',
          fecha: new Date().toISOString().slice(0, 10)
        })
      });

      if (!response.ok) {
        throw new Error('No se pudo registrar la cotización');
      }

      setQuoteForm({ nombre: '', telefono: '', tipoServicio: '', detalles: '' });
      showToast?.('Cotización enviada correctamente');
    } catch (error) {
      showToast?.(error.message || 'Error al enviar la cotización');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} />

      <main className="landing-page">
        <section className="hero-section">
          <div className="hero-overlay" id="inicio">
            <p className="eyebrow">VENTANAS CORREDIZAS PREMIUM</p>
            <h1>EXPERIENCIA EN VENTANAS Y CRISTALES</h1>
            <p className="subtitle">
              Soluciones Premium de Corredizas para tu Hogar y Oficina. Instalación Profesional y
              Mantenimiento de Confianza.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#cotizador">
                SOLICITAR PRESUPUESTO GRATIS
              </a>
              <a className="button secondary" href="/catalogo">
                VER CATÁLOGO DE VENTANAS
              </a>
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
            <p className="section-kicker">¿Por qué VENTANEX?</p>
            <h2>Ventanas que combinan diseño, valor y confort.</h2>
          </div>

          <div className="values-grid">
            {values.map((value) => (
              <article className="value-card" key={value.title}>
                <div className={`value-icon icon-${value.icon}`} aria-hidden="true" />
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="modules-grid">
          <article className="module-card catalog-card">
            <div className="module-header">
              <span className="module-badge">CATÁLOGO DE PRODUCTOS</span>
            </div>
            <div className="catalog-tabs">
              <span className="tab active">Series Aislantes</span>
              <span className="tab">Series de Lujo</span>
              <span className="tab">Automatizadas</span>
            </div>
            <div className="catalog-preview">
              {productCards.map((card) => (
                <div className="mini-product" key={card.title}>
                  <div
                    className="mini-window"
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${card.image})` }}
                  />
                  <span>{card.tag}</span>
                  <strong>{card.title}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="module-card service-card" id="servicios">
            <div className="module-header">
              <span className="module-badge">SERVICIOS</span>
            </div>
            <div className="service-list">
              <button className="service-item" type="button" onClick={() => setSelectedService('Instalación')}>
                <div className="service-icon install" aria-hidden="true" />
                <div>
                  <h3>Instalación</h3>
                  <p>Montaje y ajuste perfecto de sistemas aislantes.</p>
                </div>
              </button>
              <button className="service-item" type="button" onClick={() => setSelectedService('Mantenimiento')}>
                <div className="service-icon care" aria-hidden="true" />
                <div>
                  <h3>Mantenimiento</h3>
                  <p>Limpieza, lubricación y ajuste de rieles y herrajes.</p>
                </div>
              </button>
            </div>
          </article>

          <article className="module-card quote-card" id="cotizador">
            <div className="module-header">
              <span className="module-badge">COTIZADOR EN LÍNEA</span>
            </div>
            <form className="quote-form" onSubmit={handleQuoteSubmit}>
              <input
                type="text"
                name="nombre"
                value={quoteForm.nombre}
                onChange={handleQuoteChange}
                placeholder="Nombre"
                required
              />
              <input
                type="text"
                name="telefono"
                value={quoteForm.telefono}
                onChange={handleQuoteChange}
                placeholder="Teléfono / Email"
                required
              />
              <select
                name="tipoServicio"
                value={quoteForm.tipoServicio}
                onChange={handleQuoteChange}
                required
              >
                <option value="" disabled>
                  Tipo de servicio
                </option>
                <option value="Instalación">Instalación</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Reemplazo">Reemplazo</option>
              </select>
              <textarea
                name="detalles"
                value={quoteForm.detalles}
                onChange={handleQuoteChange}
                placeholder="Detalles del proyecto"
                rows="3"
              />
              <button type="submit" disabled={submitting}>
                {submitting ? 'ENVIANDO...' : 'SOLICITAR'}
              </button>
            </form>
          </article>

          <article className="module-card gallery-card" id="galeria">
            <div className="module-header">
              <span className="module-badge">GALERÍA DE PROYECTOS</span>
            </div>
            <div className="gallery-mosaic">
              <div
                className="gallery-tile"
                style={{ backgroundImage: `linear-gradient(180deg, rgba(18, 32, 38, 0.26), rgba(18, 32, 38, 0.68)), url(${gallery[galleryIndex].fotoAntes})` }}
              ><span>Antes</span></div>
              <div
                className="gallery-tile"
                style={{ backgroundImage: `linear-gradient(180deg, rgba(19, 122, 135, 0.18), rgba(11, 36, 48, 0.7)), url(${gallery[galleryIndex].fotoDespues})` }}
              ><span>Después</span></div>
            </div>
            <div className="gallery-controls">
              <button type="button" className="carousel-arrow" onClick={() => setGalleryIndex((galleryIndex - 1 + gallery.length) % gallery.length)} aria-label="Proyecto anterior">‹</button>
              <span>{gallery[galleryIndex].titulo}</span>
              <button type="button" className="carousel-arrow" onClick={() => setGalleryIndex((galleryIndex + 1) % gallery.length)} aria-label="Proyecto siguiente">›</button>
            </div>
            <p className="gallery-description">{gallery[galleryIndex].descripcion}</p>
          </article>
        </section>

        <section className="testimonials-section" id="testimonios">
          <div className="section-heading left">
            <p className="section-kicker">TESTIMONIOS</p>
            <h2>Lo que dicen nuestros clientes.</h2>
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
              <li><a href="/catalogo">Catálogo</a></li>
              <li><a href="#servicios">Servicios</a></li>
              <li><a href="#cotizador">Cotizador</a></li>
              <li><a href="#galeria">Galería</a></li>
            </ul>
          </div>
          <div>
            <h3>Servicios y FAQ</h3>
            <ul>
              <li><a href="#servicios">Servicios</a></li>
              <li><a href="#cotizador">Cotizador</a></li>
              <li><a href="#testimonios">Testimonios</a></li>
              <li><a href="#contacto">Contacto</a></li>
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

      {selectedService && (
        <div className="service-modal-overlay" onClick={() => setSelectedService(null)}>
          <article className="service-modal" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="close-login" onClick={() => setSelectedService(null)} aria-label="Cerrar detalle">×</button>
            <p className="section-kicker">Servicio VENTANEX</p>
            <h2>{selectedService}</h2>
            <p>{serviceDetails[selectedService].description}</p>
            <strong>Tiempo promedio: {serviceDetails[selectedService].duration}</strong>
            <button type="button" className="login-submit" onClick={() => scrollToQuote(selectedService)}>Solicitar este servicio</button>
          </article>
        </div>
      )}
    </div>
  );
}
