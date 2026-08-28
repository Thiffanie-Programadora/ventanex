import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function LoginPage({ isOpen, onClose, onLogin, session }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (session?.role === 'vendedor') {
      navigate('/dashboard/vendedor', { replace: true });
    }
    if (session?.role === 'administrador') {
      navigate('/dashboard/administrador', { replace: true });
    }
  }, [session, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    const loggedUser = await onLogin(form.username, form.password);
    setSubmitting(false);

    if (!loggedUser) {
      setError(t('common.invalidLogin'));
      return;
    }

    if (loggedUser.role === 'vendedor') {
      navigate('/dashboard/vendedor', { replace: true });
      return;
    }

    navigate('/dashboard/administrador', { replace: true });
  };

  if (session?.role === 'vendedor') {
    return <Navigate to="/dashboard/vendedor" replace />;
  }

  if (session?.role === 'administrador') {
    return <Navigate to="/dashboard/administrador" replace />;
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="login-overlay" onClick={onClose}>
      <div className="login-card" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="close-login" onClick={onClose} aria-label="Cerrar login">
          ×
        </button>

        <div className="login-brand">
          <div className="brand-mark login-mark" aria-hidden="true">
            <span className="mark-window" />
          </div>
          <div>
            <div className="brand-name login-title">VENTANEX</div>
            <div className="brand-tag login-subtitle">{t('common.corporateAccess')}</div>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="username">
            {t('common.username')}
          </label>
          <input
            id="username"
            name="username"
            type="text"
            value={form.username}
            onChange={handleChange}
            placeholder={t('common.username')}
            autoComplete="username"
          />

          <label className="field-label" htmlFor="password">
            {t('common.password')}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder={t('common.password')}
            autoComplete="current-password"
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-submit" disabled={submitting}>
            {submitting ? t('common.signingIn') : t('common.signIn')}
          </button>
        </form>
      </div>
    </div>
  );
}
