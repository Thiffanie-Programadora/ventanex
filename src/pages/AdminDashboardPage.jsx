import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GalleryManager from '../components/GalleryManager.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const API_BASE = 'http://localhost:3000';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) throw new Error('No se pudo completar la operación.');
  return response.status === 204 ? null : response.json();
}

export default function AdminDashboardPage({ session, onLogout, showToast }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [sales, setSales] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([]);
  const emptyProduct = { nombre: '', categoria: '', precio: '', foto: '', descripcion: '', stock: 0 };
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);
  const [activeTab, setActiveTab] = useState('catalogo');
  const [config, setConfig] = useState({ telefono: '+506 6381-1395', correo: 'ventanexcr@gmail.com', ubicacion: 'Desamparados', usuarioAdministrador: 'administrador01', passwordAdministrador: '' });
  const [configId, setConfigId] = useState(null);
  useEffect(() => {
    const loadData = async () => {
      try {
        const [salesData, quotesData, productsData, messagesData] = await Promise.all([
          apiRequest('/ventas'), apiRequest('/cotizaciones'), apiRequest('/productos'), apiRequest('/mensajes_contacto')
        ]);
        setSales(salesData);
        setQuotes(quotesData);
        setProducts(productsData);
        setMessages(messagesData);
      } catch (error) {
        showToast?.(error.message || 'Error al cargar dashboard administrativo');
      }
    };

    loadData();
    apiRequest('/configuracion').then((data) => {
      const saved = Array.isArray(data) ? data[0] : data;
      if (saved) { setConfigId(saved.id); setConfig((current) => ({ ...current, ...saved })); }
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('ventanex-session');
    onLogout?.();
    navigate('/', { replace: true });
  };

  const updateField = (event, setter) => {
    const { name, value } = event.target;
    setter((current) => ({ ...current, [name]: value }));
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    try {
      const payload = { ...productForm, precio: Number(productForm.precio), stock: Number(productForm.stock) };
      const path = editingProductId ? `/productos/${editingProductId}` : '/productos';
      await apiRequest(path, { method: editingProductId ? 'PUT' : 'POST', body: JSON.stringify({ ...payload, ...(editingProductId ? { id: editingProductId } : {}) }) });
      setProductForm(emptyProduct);
      setEditingProductId(null);
      await loadData();
      showToast?.(editingProductId ? 'Producto actualizado' : 'Producto creado');
    } catch (error) { showToast?.(error.message); }
  };

  const deleteProduct = async (id) => {
    try { await apiRequest(`/productos/${id}`, { method: 'DELETE' }); setProducts((current) => current.filter((product) => product.id !== id)); showToast?.('Producto eliminado'); }
    catch (error) { showToast?.(error.message); }
  };

  const updateQuoteStatus = async (quote, estado) => {
    try { const updated = await apiRequest(`/cotizaciones/${quote.id}`, { method: 'PATCH', body: JSON.stringify({ estado }) }); setQuotes((current) => current.map((item) => item.id === updated.id ? updated : item)); showToast?.(`Cotización ${estado.toLowerCase()}`); }
    catch (error) { showToast?.(error.message); }
  };

  const saveConfig = async (event) => {
    event.preventDefault();
    try {
      const payload = { telefono: config.telefono, correo: config.correo, ubicacion: config.ubicacion, usuarioAdministrador: config.usuarioAdministrador };
      const saved = configId ? await apiRequest(`/configuracion/${configId}`, { method: 'PATCH', body: JSON.stringify(payload) }) : await apiRequest('/configuracion', { method: 'POST', body: JSON.stringify({ id: 1, ...payload }) });
      setConfigId(saved.id);
      if (config.passwordAdministrador) {
        const users = await apiRequest('/usuarios');
        const admin = users.find((user) => user.rol === 'administrador');
        if (admin) await apiRequest(`/usuarios/${admin.id}`, { method: 'PATCH', body: JSON.stringify({ usuario: config.usuarioAdministrador, password: config.passwordAdministrador }) });
      }
      setConfig((current) => ({ ...current, ...saved, passwordAdministrador: '' }));
      showToast?.('Configuración guardada');
    } catch (error) { showToast?.(error.message); }
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.monto || 0), 0);

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar dark-sidebar">
        <Link className="dashboard-brand" to="/">
          <div className="brand-mark" aria-hidden="true">
            <span className="mark-window" />
          </div>
          <div>
            <div className="brand-name">VENTANEX</div>
            <div className="brand-tag">Panel Admin</div>
          </div>
        </Link>

        <nav className="dashboard-nav">
          {['catalogo', 'reportes', 'cotizaciones', 'configuracion'].map((tab) => (
            <button key={tab} type="button" className={activeTab === tab ? 'nav-active' : ''} onClick={() => setActiveTab(tab)}>
              {tab === 'catalogo' ? 'Catálogo' : tab === 'reportes' ? 'Reportes' : tab === 'cotizaciones' ? 'Cotizaciones' : 'Configuración'}
            </button>
          ))}
          <button key="galeria" type="button" className={activeTab === 'galeria' ? 'nav-active' : ''} onClick={() => setActiveTab('galeria')}>{t('dashboard.gallery')}</button>
        </nav>

        <button className="logout-button" type="button" onClick={handleLogout}>
          {t('common.logout')}
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow dashboard-eye">{t('dashboard.admin')}</p>
            <h1>{activeTab === 'catalogo' ? t('dashboard.catalogTitle') : activeTab === 'reportes' ? t('dashboard.reportsTitle') : activeTab === 'cotizaciones' ? 'Quote requests' : activeTab === 'galeria' ? t('dashboard.galleryTitle') : t('dashboard.settingsTitle')}</h1>
          </div>
          <Link to="/" className="button secondary dashboard-link">
            {t('common.viewSite')}
          </Link>
        </header>

        {activeTab === 'catalogo' && <section className="dashboard-panels">
          <article className="panel-card">
            <h3>{editingProductId ? 'Editar producto' : 'Nuevo producto'}</h3>
            <form className="mini-form" onSubmit={saveProduct}>
              {['nombre', 'categoria', 'precio', 'foto', 'descripcion', 'stock'].map((name) => name === 'descripcion' ? <textarea key={name} name={name} value={productForm[name]} onChange={(event) => updateField(event, setProductForm)} placeholder="Descripción" rows="3" required /> : <input key={name} name={name} value={productForm[name]} onChange={(event) => updateField(event, setProductForm)} placeholder={name[0].toUpperCase() + name.slice(1)} type={name === 'precio' || name === 'stock' ? 'number' : name === 'foto' ? 'url' : 'text'} required />)}
              <button type="submit">{editingProductId ? 'Actualizar producto' : 'Crear producto'}</button>
              {editingProductId && <button type="button" className="button secondary" onClick={() => { setEditingProductId(null); setProductForm(emptyProduct); }}>Cancelar edición</button>}
            </form>
          </article>
          <article className="panel-card"><h3>Productos activos ({products.length})</h3><div className="admin-product-list">{products.map((product) => <div className="admin-product-row" key={product.id}><img src={product.foto} alt="" /><div><strong>{product.nombre}</strong><span>{product.categoria} · € {product.precio} · Stock {product.stock}</span></div><button type="button" onClick={() => { setEditingProductId(product.id); setProductForm({ ...product }); }}>Editar</button><button type="button" onClick={() => deleteProduct(product.id)}>Eliminar</button></div>)}</div></article>
        </section>}

        {activeTab === 'reportes' && <>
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
        <section className="panel-card report-status"><h3>Estado de cotizaciones</h3>{['Pendiente', 'Aprobada', 'Rechazada'].map((status) => { const count = quotes.filter((quote) => quote.estado === status).length; return <div key={status}><span>{status}</span><strong>{count}</strong><progress value={count} max={Math.max(quotes.length, 1)} /></div>; })}</section>
        </>}

        {activeTab === 'cotizaciones' && <section className="panel-card"><h3>Solicitudes ({quotes.length})</h3><div className="quote-list">{quotes.map((quote) => <article key={quote.id}><div><strong>{quote.nombre}</strong><span>{quote.telefono} · {quote.tipoServicio}</span><p>{quote.detalles || 'Sin detalles adicionales'}</p></div><select value={quote.estado} onChange={(event) => updateQuoteStatus(quote, event.target.value)}><option>Pendiente</option><option>Aprobada</option><option>Rechazada</option></select></article>)}</div></section>}

        {activeTab === 'configuracion' && <section className="panel-card"><h3>Configuración del negocio</h3><form className="mini-form" onSubmit={saveConfig}><input name="telefono" value={config.telefono} onChange={(event) => updateField(event, setConfig)} placeholder="Teléfono" required /><input name="correo" type="email" value={config.correo} onChange={(event) => updateField(event, setConfig)} placeholder="Correo" required /><input name="ubicacion" value={config.ubicacion} onChange={(event) => updateField(event, setConfig)} placeholder="Ubicación" required /><input name="usuarioAdministrador" value={config.usuarioAdministrador} onChange={(event) => updateField(event, setConfig)} placeholder="Usuario administrador" required /><input name="passwordAdministrador" type="password" value={config.passwordAdministrador} onChange={(event) => updateField(event, setConfig)} placeholder="Nueva contraseña (opcional)" /><button type="submit">Guardar cambios</button></form></section>}
        {activeTab === 'galeria' && <GalleryManager showToast={showToast} />}

      </main>
    </div>
  );
}
