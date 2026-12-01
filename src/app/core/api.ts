const ubicacion = typeof window !== 'undefined' ? window.location : null;
const desarrollo = ubicacion?.protocol === 'http:' && ubicacion.port === '4200';
export const API_ORIGEN = desarrollo ? `http://${ubicacion!.hostname}:5000` : (ubicacion?.origin ?? 'http://localhost:5000');
export const API_URL = `${API_ORIGEN}/api`;
