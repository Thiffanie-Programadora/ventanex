import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import VendorDashboardPage from './pages/VendorDashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';

const API_BASE = 'http://localhost:3000';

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
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ventanex-session') || 'null');
    } catch {
      return null;
    }
  });
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (session) {
      localStorage.setItem('ventanex-session', JSON.stringify(session));
    } else {
      localStorage.removeItem('ventanex-session');
    }
  }, [session]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleLogin = async (username, password) => {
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
      setToast('Sesión iniciada correctamente');
      return loggedSession;
    } catch (error) {
      setToast(error.message || 'No se pudo iniciar sesión');
      return null;
    }
  };

  const handleLogout = () => {
    setSession(null);
    setToast('Sesión cerrada');
  };

  return (
    <BrowserRouter>
      <Routes>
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

      <LoginPage
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={handleLogin}
        session={session}
      />

      {toast && <div className="toast-notification">{toast}</div>}
    </BrowserRouter>
  );
}

export default App;
