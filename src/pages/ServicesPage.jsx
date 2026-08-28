import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const services = [
  { name: 'Instalación', duration: '1 a 2 días', text: 'Montaje profesional, nivelación y ajuste final para lograr cierres precisos y aislamiento óptimo.' },
  { name: 'Mantenimiento', duration: '2 a 4 horas', text: 'Limpieza, lubricación, revisión de herrajes y ajuste de rieles para recuperar el funcionamiento suave.' }
];

export default function ServicesPage({ onOpenLogin, session, onLogout }) {
  const { t, language } = useLanguage();
  const isEnglish = language === 'en';
  const localizedServices = [{ name: t('services.installation'), duration: isEnglish ? '1 to 2 days' : '1 a 2 días', text: t('services.installationText') }, { name: t('services.maintenance'), duration: isEnglish ? '2 to 4 hours' : '2 a 4 horas', text: t('services.maintenanceText') }];
  return <div className="page-shell inner-page"><Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} /><main className="standalone-content"><p className="section-kicker">{t('services.kicker')}</p><h1>{t('services.title')}</h1><div className="standalone-grid">{localizedServices.map((service) => <article className="standalone-card" key={service.name}><div className="service-icon" aria-hidden="true" /><h2>{service.name}</h2><p>{service.text}</p><strong>{t('services.duration')}: {service.duration}</strong><Link className="button primary" to={`/cotizador?servicio=${encodeURIComponent(isEnglish ? (service.name === t('services.installation') ? 'Instalación' : 'Mantenimiento') : service.name)}`}>{t('services.request')}</Link></article>)}</div></main></div>;
}
