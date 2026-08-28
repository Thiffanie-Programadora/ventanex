import { useState } from 'react';
import Header from '../components/Header.jsx';
import { requestJson } from '../services/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function ContactPage({ onOpenLogin, session, onLogout, showToast }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({ nombre: '', correo: '', asunto: '', mensaje: '' });
  const [sending, setSending] = useState(false);
  const handleChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      await requestJson('/mensajes_contacto', { method: 'POST', body: JSON.stringify({ ...form, fecha: new Date().toISOString().slice(0, 10) }) });
      setForm({ nombre: '', correo: '', asunto: '', mensaje: '' });
      showToast?.(t('contact.success'));
    } catch (error) { showToast?.(error.message); } finally { setSending(false); }
  };
  return <div className="page-shell inner-page"><Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} /><main className="standalone-content"><p className="section-kicker">{t('contact.kicker')}</p><h1>{t('contact.title')}</h1><div className="contact-layout"><section className="contact-details"><h2>VENTANEX</h2><p>📞 +506 6381-1395</p><p>✉️ ventanexcr@gmail.com</p><p>📍 Desamparados</p></section><form className="standalone-form" onSubmit={handleSubmit}><label>{t('quote.name')}<input name="nombre" value={form.nombre} onChange={handleChange} required /></label><label>{t('contact.email')}<input name="correo" type="email" value={form.correo} onChange={handleChange} required /></label><label>{t('contact.subject')}<input name="asunto" value={form.asunto} onChange={handleChange} required /></label><label>{t('contact.message')}<textarea name="mensaje" value={form.mensaje} onChange={handleChange} rows="5" required /></label><button className="login-submit" disabled={sending}>{sending ? t('contact.sending') : t('common.send')}</button></form></div></main></div>;
}
