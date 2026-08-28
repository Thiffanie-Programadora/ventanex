import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

const navItems = [
  { label: 'INICIO', href: '/' },
  { label: 'CATÁLOGO DE PRODUCTOS', href: '/catalogo' },
  { label: 'SERVICIOS', href: '/servicios' },
  { label: 'COTIZADOR EN LÍNEA', href: '/cotizador' },
  { label: 'GALERÍA DE PROYECTOS', href: '/galeria' },
  { label: 'CONTACTO', href: '/contacto' }
];

export default function Header({ onOpenLogin, onLogout, session }) {
  const { language, toggleLanguage, t } = useLanguage();
  const labels = [t('nav.home'), t('nav.catalog'), t('nav.services'), t('nav.quote'), t('nav.gallery'), t('nav.contact')];
  return (
    <header className="topbar-wrap">
      <div className="topbar">
        <Link className="brand" to="/" aria-label="VENTANEX logo">
          <div className="brand-mark" aria-hidden="true">
            <span className="mark-window" />
          </div>
          <div className="brand-copy">
            <div className="brand-name">VENTANEX</div>
            <div className="brand-tag">SOLUCIONES EN VENTANAS Y CRISTALES</div>
          </div>
        </Link>

        <div className="header-actions">
          {session ? (
            <button className="login-button" type="button" onClick={onLogout}>
              {t('common.logout')}
            </button>
          ) : (
            <button className="login-button" type="button" onClick={onOpenLogin}>
              {t('common.login')}
            </button>
          )}
          <button className="lang-pill" type="button" onClick={toggleLanguage} aria-label="Cambiar idioma">
            {language.toUpperCase()} / {language === 'es' ? 'EN' : 'ES'}
          </button>
        </div>
      </div>

      <nav className="main-nav" aria-label="Navegación principal">
        {navItems.map((item, index) => {
          const className = index === 0 ? 'nav-item active' : 'nav-item';

          return (
            <Link key={item.label} to={item.href} className={className}>
              {labels[index]}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
