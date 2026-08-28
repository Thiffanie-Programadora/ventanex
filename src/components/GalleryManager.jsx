import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

const API_BASE = 'http://localhost:3000';
const emptyProject = { titulo: '', foto: '', categoria: '', descripcion: '' };

async function galleryRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!response.ok) throw new Error('No se pudo actualizar la galería.');
  return response.status === 204 ? null : response.json();
}

export default function GalleryManager({ showToast }) {
    const { language } = useLanguage();
    const isEnglish = language === 'en';
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyProject);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [inputMode, setInputMode] = useState('archivo');
  const fileInputRef = useRef(null);

  const loadProjects = async () => {
    try {
      setProjects(await galleryRequest('/galeria'));
    } catch (error) {
      showToast?.(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProjects(); }, []);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const readImageFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      showToast?.(isEnglish ? 'Select a valid image file.' : 'Selecciona un archivo de imagen válido.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast?.(isEnglish ? 'The image cannot exceed 5 MB.' : 'La imagen no puede superar los 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, foto: reader.result }));
    reader.onerror = () => showToast?.(isEnglish ? 'The selected image could not be read.' : 'No se pudo leer la imagen seleccionada.');
    reader.readAsDataURL(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    readImageFile(event.dataTransfer.files[0]);
  };

  const clearPhoto = () => setForm((current) => ({ ...current, foto: '' }));

  const saveProject = async (event) => {
    event.preventDefault();
    if (!form.foto) {
      showToast?.(isEnglish ? 'Select an image or add a direct URL.' : 'Selecciona una imagen o agrega una URL directa.');
      return;
    }
    setSaving(true);
    try {
      const created = await galleryRequest('/galeria', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          fotoAntes: form.foto,
          fotoDespues: form.foto,
          fecha: new Date().toISOString().slice(0, 10)
        })
      });
      setProjects((current) => [...current, created]);
      setForm(emptyProject);
      showToast?.(isEnglish ? 'Project added to gallery' : 'Proyecto agregado a la galería');
    } catch (error) {
      showToast?.(error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (id) => {
    try {
      await galleryRequest(`/galeria/${id}`, { method: 'DELETE' });
      setProjects((current) => current.filter((project) => project.id !== id));
      showToast?.(isEnglish ? 'Project removed from gallery' : 'Proyecto eliminado de la galería');
    } catch (error) {
      showToast?.(error.message);
    }
  };

  return (
    <section className="gallery-manager panel-card">
      <div className="gallery-manager-heading">
        <div><p className="section-kicker">{isEnglish ? 'Public content' : 'Contenido público'}</p><h3>{isEnglish ? 'Manage gallery' : 'Administrar galería'}</h3></div>
        <span>{projects.length} {isEnglish ? 'projects' : 'proyectos'}</span>
      </div>
      <form className="mini-form" onSubmit={saveProject}>
        <input name="titulo" value={form.titulo} onChange={updateForm} placeholder="Título del proyecto" required />
        <div className="gallery-input-tabs" role="tablist" aria-label="Origen de la imagen">
          <button type="button" className={inputMode === 'archivo' ? 'active' : ''} onClick={() => setInputMode('archivo')}>Subir archivo</button>
          <button type="button" className={inputMode === 'archivo' ? 'active' : ''} onClick={() => setInputMode('archivo')}>{isEnglish ? 'Upload file' : 'Subir archivo'}</button>
          <button type="button" className={inputMode === 'url' ? 'active' : ''} onClick={() => setInputMode('url')}>{isEnglish ? 'Use URL' : 'Usar URL'}</button>
        </div>
        {inputMode === 'url' ? (
          <>
            <input name="foto" value={form.foto.startsWith('data:') ? '' : form.foto} onChange={updateForm} type="url" placeholder="URL de la foto" required />
            {form.foto && !form.foto.startsWith('data:') && <div className="gallery-preview"><img src={form.foto} alt="Vista previa del proyecto" /><button type="button" onClick={clearPhoto}>Quitar / Cambiar foto</button></div>}
          </>
        ) : (
          <>
            <input ref={fileInputRef} className="gallery-file-input" type="file" accept="image/*" onChange={(event) => readImageFile(event.target.files[0])} />
            {!form.foto ? (
              <button type="button" className={`gallery-dropzone${dragActive ? ' is-dragging' : ''}`} onClick={() => fileInputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragActive(true); }} onDragLeave={() => setDragActive(false)} onDrop={handleDrop}>
                <strong>Arrastra una imagen aquí</strong>
                <strong>{isEnglish ? 'Drag an image here' : 'Arrastra una imagen aquí'}</strong>
                <span>{isEnglish ? 'or click to select a file' : 'o haz clic para seleccionar un archivo'}</span>
              </button>
            ) : (
              <div className="gallery-preview">
                <img src={form.foto} alt="Vista previa del proyecto" />
                <button type="button" onClick={() => { clearPhoto(); if (fileInputRef.current) fileInputRef.current.value = ''; }}>Quitar / Cambiar foto</button>
                              <button type="button" onClick={() => { clearPhoto(); if (fileInputRef.current) fileInputRef.current.value = ''; }}>{isEnglish ? 'Remove / Change photo' : 'Quitar / Cambiar foto'}</button>
              </div>
            )}
          </>
        )}
        <input name="categoria" value={form.categoria} onChange={updateForm} placeholder={isEnglish ? 'Category / type of work' : 'Categoría / tipo de trabajo'} required />
        <textarea name="descripcion" value={form.descripcion} onChange={updateForm} placeholder={isEnglish ? 'Description' : 'Descripción'} rows="3" required />
        <button type="submit" disabled={saving}>{saving ? (isEnglish ? 'Saving...' : 'Guardando...') : (isEnglish ? 'Add project' : 'Agregar proyecto')}</button>
      </form>
      {loading ? <p className="loading-inline">Cargando galería...</p> : <div className="gallery-manager-list">{projects.map((project) => <article key={project.id}><img src={project.foto || project.fotoDespues} alt={project.titulo} /><div><strong>{project.titulo}</strong><span>{project.categoria || 'Proyecto VENTANEX'}</span><small>{project.descripcion}</small></div><button type="button" onClick={() => deleteProject(project.id)}>Eliminar</button></article>)}</div>}
      {loading ? <p className="loading-inline">{isEnglish ? 'Loading gallery...' : 'Cargando galería...'}</p> : <div className="gallery-manager-list">{projects.map((project) => <article key={project.id}><img src={project.foto || project.fotoDespues} alt={project.titulo} /><div><strong>{project.titulo}</strong><span>{project.categoria || (isEnglish ? 'VENTANEX project' : 'Proyecto VENTANEX')}</span><small>{project.descripcion}</small></div><button type="button" onClick={() => deleteProject(project.id)}>{isEnglish ? 'Delete' : 'Eliminar'}</button></article>)}</div>}
    </section>
  );
}
