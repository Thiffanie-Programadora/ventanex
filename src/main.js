import './style.css';

document.querySelector('#app').innerHTML = `
  <div class="page-shell">
    <header class="topbar">
      <div class="brand" aria-label="VENTANEX logo">
        <div class="brand-mark">
          <span class="mark-window"></span>
        </div>
        <div class="brand-copy">
          <div class="brand-name">VENTANEX</div>
          <div class="brand-tag">SOLUCIONES EN VENTANAS Y CRISTALES</div>
        </div>
      </div>

      <nav class="nav" aria-label="Navegación principal">
        <a href="#">Home</a>
        <a href="#">Catálogo</a>
        <a href="#">Servicios</a>
        <a href="#">Nosotros</a>
        <a href="#">Contacto</a>
      </nav>

      <button class="cta-button" type="button">Pedir Presupuesto</button>
    </header>

    <main class="hero">
      <section class="hero-copy">
        <p class="eyebrow">Ventanas premium para ambientes modernos</p>
        <h1>VENTANAS CORREDIZAS PREMIUM DE ALUMINIO Y PVC</h1>
        <p class="subtitle">
          Maximiza la luz natural, ahorra espacio y disfruta de un aislamiento acústico y térmico
          superior en tu hogar u oficina.
        </p>

        <div class="hero-actions">
          <a class="button primary" href="#">Ver Modelos de Ventanas</a>
          <a class="button secondary" href="#">Cotizar Mi Proyecto</a>
        </div>
      </section>

      <section class="hero-visual" aria-label="Vista de ventana corrediza moderna">
        <div class="visual-frame">
          <div class="room-scene">
            <div class="wall"></div>
            <div class="window-frame">
              <div class="window-rails rail-1"></div>
              <div class="window-rails rail-2"></div>
              <div class="window-pane pane-left"></div>
              <div class="window-pane pane-right"></div>
              <div class="window-bottom"></div>
            </div>
          </div>
        </div>

        <div class="feature-strip" aria-label="Características de ventanas">
          <article class="feature-item">
            <div class="icon icon-rail" aria-hidden="true"></div>
            <div>
              <strong>Correderas Monorriel</strong>
              <span>Ventanilla pequeña</span>
            </div>
          </article>

          <article class="feature-item">
            <div class="icon icon-lift" aria-hidden="true"></div>
            <div>
              <strong>Correderas Elevables</strong>
              <span>Para mejor sellado</span>
            </div>
          </article>

          <article class="feature-item">
            <div class="icon icon-insulation" aria-hidden="true"></div>
            <div>
              <strong>Acristalamiento Doble</strong>
              <span>Icono de aislamiento</span>
            </div>
          </article>
        </div>
      </section>
    </main>
  </div>
`;
