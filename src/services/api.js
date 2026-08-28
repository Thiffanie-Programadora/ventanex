const API_BASE = 'http://localhost:3000';

export async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });

  if (!response.ok) {
    throw new Error('No se pudo conectar con el servicio de VENTANEX.');
  }

  return response.status === 204 ? null : response.json();
}

export async function createQuote(quote) {
  const savedQuote = await requestJson('/cotizaciones', {
    method: 'POST',
    body: JSON.stringify({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...quote,
      estado: 'Pendiente',
      fecha: new Date().toISOString().slice(0, 10)
    })
  });

  const ticket = [
    'Nueva cotización VENTANEX',
    `Cliente: ${savedQuote.nombre}`,
    `Contacto: ${savedQuote.telefono}`,
    `Servicio: ${savedQuote.tipoServicio}`,
    `Detalle: ${savedQuote.detalles || 'Sin detalle adicional'}`
  ].join('\n');

  // Simula la bandeja de ventas hasta configurar EmailJS o un backend SMTP real.
  localStorage.setItem('ventanex-last-ticket', JSON.stringify({ to: 'ventanexcr@gmail.com', ticket }));
  return savedQuote;
}
