import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import { requestJson } from '../services/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const fallback = [{ id: 'fallback', titulo: 'Renovación residencial', fotoAntes: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80', fotoDespues: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1000&q=80', descripcion: 'Ejemplo de renovación con mayor luminosidad y aislamiento.' }];

export default function GalleryPage({ onOpenLogin, session, onLogout, showToast }) {
  const { t } = useLanguage();
  const [projects, setProjects] = useState(fallback);
  const [index, setIndex] = useState(0);
  useEffect(() => { requestJson('/galeria').then((data) => data.length && setProjects(data)).catch(() => showToast?.('API no disponible: se muestran imágenes de ejemplo.')); }, [showToast]);
  const project = projects[index];
  return <div className="page-shell inner-page"><Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} /><main className="standalone-content"><p className="section-kicker">{t('gallery.kicker')}</p><h1>{t('gallery.title')}</h1><div className="gallery-mosaic standalone-gallery"><div className="gallery-tile" style={{ backgroundImage: `url(${project.fotoAntes})` }}><span>{t('gallery.before')}</span></div><div className="gallery-tile" style={{ backgroundImage: `url(${project.fotoDespues})` }}><span>{t('gallery.after')}</span></div></div><div className="gallery-controls"><button className="carousel-arrow" onClick={() => setIndex((index - 1 + projects.length) % projects.length)} aria-label={t('gallery.previous')}>‹</button><strong>{project.titulo}</strong><button className="carousel-arrow" onClick={() => setIndex((index + 1) % projects.length)} aria-label={t('gallery.next')}>›</button></div><p className="gallery-description">{project.descripcion}</p></main></div>;
}
