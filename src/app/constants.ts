const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

export const CONFIG = {
  // URL base do Backend FastAPI
  // Em desenvolvimento: 'http://localhost:8000'
  // Em produção (Vercel): 'https://hulw-inteligente-backend.vercel.app'
  API_URL: isLocalhost
    ? 'http://localhost:8000'
    : 'https://hulw-inteligente-backend.vercel.app',

  // URL base do Frontend (onde o paciente acessa o link mágico)
  // Em desenvolvimento: 'http://localhost:4200'
  // Em produção: utiliza a própria URL de origem do navegador
  PORTAL_URL: isLocalhost
    ? 'http://localhost:4200'
    : (typeof window !== 'undefined' ? window.location.origin : 'https://hulw-inteligente-frontend.vercel.app'),
};

