import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:3000';

export default function AdminDashboardPage({ session, onLogout, showToast }) {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [projectForm, setProjectForm] = useState({
    titulo: '',
    fotoAntes: '',
    fotoDespues: '',
    descripcion: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [salesResponse, productsResponse, messagesResponse] = await Promise.all([
          fetch(`${API_BASE}/ventas`),
          fetch(`${API_BASE}/productos`),
          fetch(`${API_BASE}/mensajes_contacto`)
        ]);

        if (!salesResponse.ok || !productsResponse.ok || !messagesResponse.ok) {
          throw new Error('Error al cargar información administrativa');
        }

        setSales(await salesResponse.json());
        setProducts(await productsResponse.json());
        setMessages(await messagesResponse.json());
      } catch (error) {
        showToast?.(error.message || 'Error al cargar dashboard administrativo');
      }
    };

    loadData();
  }, [showToast]);

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.monto || 0), 0);

  const handleProjectChange = (event) => {
    const { name, value } = event.target;
    setProjectForm((current) => ({ ...current, [name]: value }));
  };

  const handleProjectSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/galeria`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...projectForm,
          fecha: new Date().toISOString().slice(0, 10)
        })
      });

      if (!response.ok) throw new Error('No se pudo registrar el proyecto');
      setProjectForm({ titulo: '', fotoAntes: '', fotoDespues: '', descripcion: '' });
      showToast?.('Proyecto agregado a la galería');
    } catch (error) {
      showToast?.(error.message || 'Error al guardar el proyecto');
    }
  };

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar dark-sidebar">
        <div className="dashboard-brand">
          <div className="brand-mark" aria-hidden="true">
            <span className="mark-window" />
          </div>
          <div>
            <div className="brand-name">VENTANEX</div>
            <div className="brand-tag">Panel Admin</div>
          </div>
        </div>

        <nav className="dashboard-nav">
          <span className="nav-active">Usuarios</span>
          <span>Catálogo</span>
          <span>Reportes</span>
          <span>Configuración</span>
        </nav>

        <button className="logout-button" type="button" onClick={onLogout}>
          Cerrar sesión
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow dashboard-eye">Administración</p>
            <h1>Bienvenido, {session?.label}</h1>
          </div>
          <Link to="/" className="button secondary dashboard-link">
            Ver sitio
          </Link>
        </header>

        <section className="stats-grid">
          <article className="stat-card accent-card">
            <span>Ventas del mes</span>
            <strong>€ {totalRevenue.toLocaleString('es-ES')}</strong>
            <small>+18.4% vs. mes anterior</small>
          </article>
          <article className="stat-card">
            <span>Cotizaciones convertidas</span>
            <strong>{sales.length ? Math.round((sales.length / Math.max(products.length, 1)) * 100) : 0}%</strong>
            <small>Intentos exitosos</small>
          </article>
          <article className="stat-card">
            <span>Mensajes recibidos</span>
            <strong>{messages.length}</strong>
            <small>técnicos realizados</small>
          </article>
        </section>

        <section className="dashboard-panels">
          <article className="panel-card">
            <h3>Gestión de usuarios</h3>
            <ul className="dashboard-list">
              <li>Vendedor activo: {session?.username || 'No identificado'}</li>
              <li>Productos activos: {products.length}</li>
              <li>Ventas registradas: {sales.length}</li>
            </ul>
          </article>

          <article className="panel-card">
            <h3>Últimos mensajes</h3>
            <ul className="dashboard-list">
              {messages.length ? (
                messages.slice(0, 3).map((message) => (
                  <li key={message.id}>
                    <strong>{message.nombre}</strong> · {message.asunto}
                  </li>
                ))
              ) : (
                <li>No hay mensajes recibidos.</li>
              )}
            </ul>
          </article>

          <article className="panel-card">
            <h3>Registrar proyecto en galería</h3>
            <form className="mini-form" onSubmit={handleProjectSubmit}>
              <input name="titulo" value={projectForm.titulo} onChange={handleProjectChange} placeholder="Título del proyecto" required />
              <input name="fotoAntes" value={projectForm.fotoAntes} onChange={handleProjectChange} placeholder="URL imagen antes" type="url" required />
              <input name="fotoDespues" value={projectForm.fotoDespues} onChange={handleProjectChange} placeholder="URL imagen después" type="url" required />
              <textarea name="descripcion" value={projectForm.descripcion} onChange={handleProjectChange} placeholder="Descripción" rows="3" required />
              <button type="submit">Agregar proyecto</button>
            </form>
          </article>
        </section>
      </main>
    </div>
  );
}
