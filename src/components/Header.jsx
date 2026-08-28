const navItems = [
  { label: 'INICIO', href: '#inicio' },
  { label: 'CATÁLOGO DE PRODUCTOS', href: '/catalogo' },
  { label: 'SERVICIOS', href: '#servicios' },
  { label: 'COTIZADOR EN LÍNEA', href: '#cotizador' },
  { label: 'GALERÍA DE PROYECTOS', href: '#galeria' },
  { label: 'TESTIMONIOS', href: '#testimonios' },
  { label: 'CONTACTO', href: '#contacto' }
];

export default function Header({ onOpenLogin, onLogout, session }) {
  return (
    <header className="topbar-wrap">
      <div className="topbar">
        <div className="brand" aria-label="VENTANEX logo">
          <div className="brand-mark" aria-hidden="true">
            <span className="mark-window" />
          </div>
          <div className="brand-copy">
            <div className="brand-name">VENTANEX</div>
            <div className="brand-tag">SOLUCIONES EN VENTANAS Y CRISTALES</div>
          </div>
        </div>

        <div className="header-actions">
          {session ? (
            <button className="login-button" type="button" onClick={onLogout}>
              CERRAR SESIÓN
            </button>
          ) : (
            <button className="login-button" type="button" onClick={onOpenLogin}>
              LOGIN
            </button>
          )}
          <div className="lang-pill">ES</div>
        </div>
      </div>

      <nav className="main-nav" aria-label="Navegación principal">
        {navItems.map((item, index) => {
          const className = index === 0 ? 'nav-item active' : 'nav-item';

          if (item.href.startsWith('#')) {
            return (
              <a key={item.label} href={item.href} className={className}>
                {item.label}
              </a>
            );
          }

          return (
            <a key={item.label} href={item.href} className={className}>
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
