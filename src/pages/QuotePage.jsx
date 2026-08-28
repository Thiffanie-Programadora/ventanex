import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { createQuote } from '../services/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const emptyForm = { nombre: '', telefono: '', tipoServicio: '', detalles: '' };

export default function QuotePage({ onOpenLogin, session, onLogout, showToast }) {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ ...emptyForm, tipoServicio: searchParams.get('servicio') || '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.nombre.trim() || !form.telefono.trim() || !form.tipoServicio || !form.detalles.trim()) {
      showToast?.(t('quote.error'));
      return;
    }

    setSubmitting(true);
    try {
      await createQuote(form);
      setForm(emptyForm);
      showToast?.(t('quote.success'));
    } catch (error) {
      showToast?.(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell inner-page">
      <Header onOpenLogin={onOpenLogin} session={session} onLogout={onLogout} />
      <main className="standalone-content">
        <p className="section-kicker">{t('quote.kicker')}</p>
        <h1>{t('quote.title')}</h1>
        <p className="standalone-lead">{t('quote.lead')}</p>
        <form className="standalone-form" onSubmit={handleSubmit}>
          <label>{t('quote.name')}<input name="nombre" value={form.nombre} onChange={handleChange} required /></label>
          <label>{t('quote.contact')}<input name="telefono" value={form.telefono} onChange={handleChange} required /></label>
          <label>{t('quote.service')}<select name="tipoServicio" value={form.tipoServicio} onChange={handleChange} required><option value="" disabled>{t('quote.choose')}</option><option value="Instalación">{t('services.installation')}</option><option value="Mantenimiento">{t('services.maintenance')}</option></select></label>
          <label>{t('quote.details')}<textarea name="detalles" value={form.detalles} onChange={handleChange} rows="6" required /></label>
          <button className="login-submit" type="submit" disabled={submitting}>{submitting ? t('quote.sending') : t('common.submit')}</button>
        </form>
      </main>
    </div>
  );
}
