// Componentes del router: BrowserRouter mantiene la navegación SPA y Routes/Route
// asocian cada URL con la vista correspondiente. Navigate protege accesos inválidos.
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// Hooks de React para conservar sesión, modal de login y notificaciones globales.
import { useEffect, useState } from 'react';
// Vistas públicas de la aplicación.
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import VendorDashboardPage from './pages/VendorDashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import QuotePage from './pages/QuotePage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
// Provider global del idioma y componente persistente de contacto por WhatsApp.
import { LanguageProvider } from './context/LanguageContext.jsx';
import WhatsAppButton from './components/WhatsAppButton.jsx';

// URL base del json-server utilizado por autenticación y datos del sitio.
const API_BASE = 'http://localhost:3000';

// Cliente HTTP compartido para respuestas JSON y errores consistentes.
async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Error en la petición');
  }

  return response.status === 204 ? null : response.json();
}

function App() {
  // Recupera la sesión anterior para que un refresh no expulse al usuario.
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ventanex-session') || 'null');
    } catch {
      return null;
    }
  });
  // Controla la visibilidad del modal de inicio de sesión.
  const [loginOpen, setLoginOpen] = useState(false);
  // Mensaje temporal mostrado después de operaciones importantes.
  const [toast, setToast] = useState('');

  // Sincroniza el estado de React con la sesión persistida del navegador.
  useEffect(() => {
    if (session) {
      localStorage.setItem('ventanex-session', JSON.stringify(session));
    } else {
      localStorage.removeItem('ventanex-session');
    }
  }, [session]);

  // Oculta automáticamente las notificaciones después de unos segundos.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Comprueba las credenciales contra la colección de usuarios del backend local.
  const handleLogin = async (username, password) => {
    const isEnglish = localStorage.getItem('ventanex-language') === 'en';
    try {
      const users = await fetchJson(`${API_BASE}/usuarios`);
      const matchedUser = users.find(
        (user) => user.usuario === username && String(user.password) === String(password)
      );

      if (!matchedUser) {
        return null;
      }

      const loggedSession = {
        username: matchedUser.usuario,
        role: matchedUser.rol,
        label: matchedUser.rol === 'vendedor' ? 'Vendedor' : 'Administrador'
      };

      setSession(loggedSession);
      setLoginOpen(false);
      setToast(isEnglish ? 'Signed in successfully' : 'Sesión iniciada correctamente');
      return loggedSession;
    } catch (error) {
      setToast(error.message || (isEnglish ? 'Could not sign in' : 'No se pudo iniciar sesión'));
      return null;
    }
  };

  // Cierra sesión, limpia el estado y elimina la sesión persistida.
  const handleLogout = () => {
    setSession(null);
    setToast(localStorage.getItem('ventanex-language') === 'en' ? 'Signed out' : 'Sesión cerrada');
  };

  return (
    // Router principal: todos los cambios de vista ocurren sin recargar el navegador.
    <BrowserRouter>
      {/* El idioma queda disponible para Header, páginas, login y paneles. */}
      <LanguageProvider>
      {/* Rutas públicas del sitio corporativo. */}
      <Routes>
        {/* Home renderiza el Hero y la presentación principal. */}
        <Route
          path="/"
          element={
            <HomePage
              onOpenLogin={() => setLoginOpen(true)}
              session={session}
              onLogout={handleLogout}
              showToast={setToast}
            />
          }
        />
        {/* Catálogo independiente de productos. */}
        <Route
          path="/catalogo"
          element={
            <CatalogPage
              onOpenLogin={() => setLoginOpen(true)}
              session={session}
              onLogout={handleLogout}
              showToast={setToast}
            />
          }
        />
        {/* Vistas independientes para servicios, cotizador, galería y contacto. */}
        <Route path="/servicios" element={<ServicesPage onOpenLogin={() => setLoginOpen(true)} session={session} onLogout={handleLogout} />} />
        <Route path="/cotizador" element={<QuotePage onOpenLogin={() => setLoginOpen(true)} session={session} onLogout={handleLogout} showToast={setToast} />} />
        <Route path="/galeria" element={<GalleryPage onOpenLogin={() => setLoginOpen(true)} session={session} onLogout={handleLogout} showToast={setToast} />} />
        <Route path="/contacto" element={<ContactPage onOpenLogin={() => setLoginOpen(true)} session={session} onLogout={handleLogout} showToast={setToast} />} />
        {/* Solo un vendedor autenticado puede acceder a su dashboard. */}
        <Route
          path="/dashboard/vendedor"
          element={
            session?.role === 'vendedor' ? (
              <VendorDashboardPage session={session} onLogout={handleLogout} showToast={setToast} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        {/* Solo un administrador autenticado puede acceder a su dashboard. */}
        <Route
          path="/dashboard/administrador"
          element={
            session?.role === 'administrador' ? (
              <AdminDashboardPage session={session} onLogout={handleLogout} showToast={setToast} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
      </Routes>

      {/* Modal global: puede abrirse desde cualquier Header del sitio. */}
      <LoginPage
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={handleLogin}
        session={session}
      />

      {/* Notificación global para éxitos y errores de formularios/API. */}
      {toast && <div className="toast-notification">{toast}</div>}
      {/* CTA persistente que abre WhatsApp en una pestaña nueva. */}
      <WhatsAppButton />
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
