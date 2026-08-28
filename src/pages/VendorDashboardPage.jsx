import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GalleryManager from '../components/GalleryManager.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const API = 'http://localhost:3000';
const TABS = ['tickets', 'catalogo', 'clientes', 'pedidos', 'galeria'];
const emptyClient = { nombre: '', telefono: '', correo: '', direccion: '' };
const emptyOrder = { cliente: '', producto: '', monto: '' };

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) throw new Error('No se pudo conectar con json-server.');
  return response.status === 204 ? null : response.json();
}

export default function VendorDashboardPage({ onLogout, showToast }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [tab, setTab] = useState('tickets');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quotes, setQuotes] = useState([]);
  const [products, setProducts] = useState([]);
  const [clients, setClients] = useState([]);
  const [sales, setSales] = useState([]);
  const [filter, setFilter] = useState('Todos');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [clientForm, setClientForm] = useState(emptyClient);
  const [orderForm, setOrderForm] = useState(emptyOrder);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true); setError('');
    try {
      const [quoteData, productData, clientData, saleData] = await Promise.all([request('/cotizaciones'), request('/productos'), request('/clientes'), request('/ventas')]);
      setQuotes(quoteData.map((quote) => ({ ...quote, estado: quote.estado === 'Pendiente' ? 'En espera' : quote.estado })));
      setProducts(productData); setClients(clientData); setSales(saleData);
    } catch (loadError) { setError(loadError.message); showToast?.(loadError.message); } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const logout = () => { localStorage.removeItem('ventanex-session'); onLogout?.(); navigate('/', { replace: true }); };
  const update = (setter) => (event) => setter((current) => ({ ...current, [event.target.name]: event.target.value }));
  const updateStatus = async (quote, estado) => {
    try { await request(`/cotizaciones/${quote.id}`, { method: 'PATCH', body: JSON.stringify({ estado }) }); setQuotes((current) => current.map((item) => item.id === quote.id ? { ...item, estado } : item)); showToast?.(`Estado del ticket #${quote.id} actualizado a ${estado}`); }
    catch (requestError) { showToast?.(requestError.message); }
  };
  const saveClient = async (event) => {
    event.preventDefault(); setSaving(true);
    try { const client = await request('/clientes', { method: 'POST', body: JSON.stringify(clientForm) }); setClients((current) => [...current, client]); setClientForm(emptyClient); showToast?.('Cliente registrado correctamente'); }
    catch (requestError) { showToast?.(requestError.message); } finally { setSaving(false); }
  };
  const saveOrder = async (event) => {
    event.preventDefault(); setSaving(true);
    try { const sale = await request('/ventas', { method: 'POST', body: JSON.stringify({ ...orderForm, monto: Number(orderForm.monto), estado: 'Registrado', fecha: new Date().toISOString().slice(0, 10) }) }); setSales((current) => [...current, sale]); setOrderForm(emptyOrder); showToast?.('Pedido registrado correctamente'); }
    catch (requestError) { showToast?.(requestError.message); } finally { setSaving(false); }
  };

  const visibleQuotes = filter === 'Todos' ? quotes : quotes.filter((quote) => quote.estado === filter);
  const visibleProducts = products.filter((product) => product.nombre.toLowerCase().includes(search.toLowerCase()) && (category === 'Todas' || product.categoria === category));
  const visibleClients = clients.filter((client) => `${client.nombre} ${client.telefono}`.toLowerCase().includes(search.toLowerCase()));
  const tabTitle = { tickets: t('dashboard.ticketsTitle'), catalogo: t('dashboard.catalogTitle'), clientes: t('dashboard.clientsTitle'), pedidos: t('dashboard.ordersTitle'), galeria: t('dashboard.galleryTitle') }[tab];

  return <div className="dashboard-shell"><aside className="dashboard-sidebar"><Link className="dashboard-brand" to="/"><div className="brand-mark" aria-hidden="true"><span className="mark-window" /></div><div><div className="brand-name">VENTANEX</div><div className="brand-tag">Panel Vendedor</div></div></Link><nav className="dashboard-nav">{TABS.map((item) => <button type="button" key={item} className={tab === item ? 'nav-active' : ''} onClick={() => { setTab(item); setSearch(''); }}>{item === 'tickets' ? 'Inicio / Tickets' : item[0].toUpperCase() + item.slice(1)}</button>)}</nav><button className="logout-button" type="button" onClick={logout}>Cerrar sesión</button></aside><main className="dashboard-main"><header className="dashboard-topbar"><div><p className="eyebrow dashboard-eye">Panel Vendedor</p><h1>{tabTitle}</h1></div><Link to="/" className="button secondary dashboard-link">Ver sitio</Link></header>{loading && <div className="loading-box">Cargando información...</div>}{!loading && error && <div className="error-box">{error} <button type="button" onClick={loadData}>Reintentar</button></div>}{!loading && !error && tab === 'tickets' && <><section className="stats-grid"><article className="stat-card"><span>Tickets</span><strong>{quotes.length}</strong><small>solicitudes recibidas</small></article><article className="stat-card"><span>En espera</span><strong>{quotes.filter((quote) => quote.estado === 'En espera').length}</strong><small>pendientes</small></article><article className="stat-card"><span>Ventas</span><strong>{sales.length}</strong><small>registradas</small></article></section><section className="panel-card ticket-panel"><div className="ticket-toolbar">{['Todos', 'En espera', 'Completado / Atendido', 'Con error / Cancelado'].map((status) => <button type="button" key={status} className={filter === status ? 'filter-active' : ''} onClick={() => setFilter(status)}>{status}</button>)}</div><div className="ticket-list">{visibleQuotes.map((quote) => <article className="ticket-card" key={quote.id}><div className="ticket-info"><div className="ticket-heading"><strong>Ticket #{quote.id}</strong><span>{quote.fecha}</span></div><p><b>Cliente:</b> {quote.nombre}</p><p><b>Contacto:</b> {quote.telefono}</p><p><b>Servicio:</b> {quote.tipoServicio}</p><p><b>Detalles:</b> {quote.detalles || 'Sin detalles'}</p></div><div className="ticket-actions"><select value={quote.estado || 'En espera'} onChange={(event) => updateStatus(quote, event.target.value)}><option>En espera</option><option>Completado / Atendido</option><option>Con error / Cancelado</option></select></div></article>)}</div></section></>}{!loading && !error && tab === 'catalogo' && <section className="panel-card"><div className="module-filters"><input className="search-input" placeholder="Buscar por nombre" value={search} onChange={(event) => setSearch(event.target.value)} /><select value={category} onChange={(event) => setCategory(event.target.value)}><option>Todas</option>{[...new Set(products.map((product) => product.categoria))].map((item) => <option key={item}>{item}</option>)}</select></div><div className="vendor-catalog-grid">{visibleProducts.map((product) => <article className="vendor-product-card" key={product.id}><img src={product.foto} alt={product.nombre} /><div><span>{product.categoria}</span><h3>{product.nombre}</h3><p>{product.descripcion}</p><strong>€ {product.precio}</strong><small>Stock disponible: {product.stock}</small></div></article>)}</div></section>}{!loading && !error && tab === 'clientes' && <section className="dashboard-panels"><article className="panel-card"><h3>Clientes registrados</h3><input className="search-input" placeholder="Buscar por nombre o teléfono" value={search} onChange={(event) => setSearch(event.target.value)} /><div className="client-list">{visibleClients.map((client) => <div key={client.id}><strong>{client.nombre}</strong><span>{client.telefono} · {client.correo}</span><small>{client.direccion || 'Dirección no indicada'}</small></div>)}</div></article><article className="panel-card"><h3>Registrar cliente</h3><form className="mini-form" onSubmit={saveClient}>{['nombre', 'telefono', 'correo', 'direccion'].map((name) => <input required key={name} name={name} type={name === 'correo' ? 'email' : 'text'} placeholder={name[0].toUpperCase() + name.slice(1)} value={clientForm[name]} onChange={update(setClientForm)} />)}<button disabled={saving} type="submit">{saving ? 'Guardando...' : 'Registrar cliente'}</button></form></article></section>}{!loading && !error && tab === 'pedidos' && <section className="dashboard-panels"><article className="panel-card"><h3>Nuevo pedido</h3><form className="mini-form" onSubmit={saveOrder}><select required name="cliente" value={orderForm.cliente} onChange={update(setOrderForm)}><option value="">Seleccionar cliente</option>{clients.map((client) => <option key={client.id}>{client.nombre}</option>)}</select><select required name="producto" value={orderForm.producto} onChange={update(setOrderForm)}><option value="">Seleccionar producto</option>{products.map((product) => <option key={product.id}>{product.nombre}</option>)}</select><input required name="monto" type="number" min="0" step="0.01" placeholder="Monto total" value={orderForm.monto} onChange={update(setOrderForm)} /><button disabled={saving} type="submit">{saving ? 'Guardando...' : 'Crear pedido'}</button></form></article><article className="panel-card"><h3>Historial de pedidos / ventas</h3><div className="order-list">{sales.map((sale) => <div key={sale.id}><strong>Pedido #{sale.id}</strong><span>{sale.cliente} · {sale.producto}</span><b>€ {sale.monto}</b><small>{sale.fecha} · {sale.estado || 'Registrado'}</small></div>)}</div></article></section>}{!loading && !error && tab === 'galeria' && <GalleryManager showToast={showToast} />}</main></div>;
}
