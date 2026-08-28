import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:3000';

export default function VendorDashboardPage({ session, onLogout, showToast }) {
  const [quotes, setQuotes] = useState([]);
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({ nombre: '', telefono: '', tipoServicio: 'Instalación', detalles: '' });

  const fetchDashboardData = async () => {
    try {
      const [quotesResponse, salesResponse] = await Promise.all([
        fetch(`${API_BASE}/cotizaciones`),
        fetch(`${API_BASE}/ventas`)
      ]);

      if (!quotesResponse.ok || !salesResponse.ok) {
        throw new Error('Error al cargar datos del dashboard');
      }

      const nextQuotes = await quotesResponse.json();
      const nextSales = await salesResponse.json();
      setQuotes(nextQuotes);
      setSales(nextSales);
    } catch (error) {
      showToast?.(error.message || 'Error cargando dashboard');
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [showToast]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/cotizaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          estado: 'Pendiente',
          fecha: new Date().toISOString().slice(0, 10)
        })
      });

      if (!response.ok) {
        throw new Error('No se pudo guardar la cotización');
      }

      setForm({ nombre: '', telefono: '', tipoServicio: 'Instalación', detalles: '' });
      await fetchDashboardData();
      showToast?.('Cotización registrada');
    } catch (error) {
      showToast?.(error.message || 'Error al registrar cotización');
    }
  };

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="brand-mark" aria-hidden="true">
            <span className="mark-window" />
          </div>
          <div>
            <div className="brand-name">VENTANEX</div>
            <div className="brand-tag">Panel Vendedor</div>
          </div>
        </div>

        <nav className="dashboard-nav">
          <span className="nav-active">Cotizaciones</span>
          <span>Catálogo</span>
          <span>Clientes</span>
          <span>Pedidos</span>
        </nav>

        <button className="logout-button" type="button" onClick={onLogout}>
          Cerrar sesión
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow dashboard-eye">Dashboard</p>
            <h1>Bienvenido, {session?.label}</h1>
          </div>
          <Link to="/" className="button secondary dashboard-link">
            Ver sitio
          </Link>
        </header>

        <section className="stats-grid">
          <article className="stat-card">
            <span>Cotizaciones</span>
            <strong>{quotes.length}</strong>
            <small>este mes</small>
          </article>
          <article className="stat-card">
            <span>Clientes activos</span>
            <strong>{new Set(quotes.map((quote) => quote.telefono)).size}</strong>
            <small>prospectos</small>
          </article>
          <article className="stat-card">
            <span>Pedidos en curso</span>
            <strong>{sales.length}</strong>
            <small>instalaciones</small>
          </article>
        </section>

        <section className="dashboard-panels">
          <article className="panel-card">
            <h3>Gestión de cotizaciones</h3>
            <ul className="dashboard-list">
              {quotes.length ? (
                quotes.slice(0, 4).map((quote) => (
                  <li key={quote.id}>
                    <strong>{quote.nombre}</strong> · {quote.tipoServicio} · {quote.estado}
                  </li>
                ))
              ) : (
                <li>No hay cotizaciones registradas.</li>
              )}
            </ul>
          </article>

          <article className="panel-card">
            <h3>Registro de clientes</h3>
            <form className="mini-form" onSubmit={handleSubmit}>
              <input
                type="text"
                name="nombre"
                placeholder="Nombre del cliente"
                value={form.nombre}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="telefono"
                placeholder="Teléfono"
                value={form.telefono}
                onChange={handleChange}
                required
              />
              <select name="tipoServicio" value={form.tipoServicio} onChange={handleChange}>
                <option value="Instalación">Instalación</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Reemplazo">Reemplazo</option>
              </select>
              <textarea
                name="detalles"
                placeholder="Detalles del proyecto"
                value={form.detalles}
                onChange={handleChange}
                rows="3"
              />
              <button type="submit">Guardar</button>
            </form>
          </article>
        </section>
      </main>
    </div>
  );
}
