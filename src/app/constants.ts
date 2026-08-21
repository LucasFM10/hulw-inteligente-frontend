const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

declare global {
  interface Window {
    __HULW_CONFIG__?: {
      API_URL?: string;
      PORTAL_URL?: string;
    };
  }
}

const runtimeConfig =
  typeof window !== 'undefined' ? window.__HULW_CONFIG__ : undefined;

const normalizeBaseUrl = (value?: string): string | undefined => {
  const normalized = value?.trim().replace(/\/+$/, '');
  return normalized || undefined;
};

const runtimeApiUrl = normalizeBaseUrl(runtimeConfig?.API_URL);
const runtimePortalUrl = normalizeBaseUrl(runtimeConfig?.PORTAL_URL);

export const CONFIG = {
  // URL base do Backend FastAPI
  // Em desenvolvimento: 'http://localhost:8000'
  // Em produção (Vercel): 'https://hulw-inteligente-backend.vercel.app'
  API_URL: runtimeApiUrl ?? (isLocalhost
    ? 'http://localhost:8000'
    : 'https://hulw-inteligente-backend.vercel.app'),

  // URL base do Frontend (onde o paciente acessa o link mágico)
  // Em desenvolvimento: 'http://localhost:4200'
  // Em produção: utiliza a própria URL de origem do navegador
  PORTAL_URL: runtimePortalUrl ?? (isLocalhost
    ? 'http://localhost:4200'
    : (typeof window !== 'undefined' ? window.location.origin : 'https://hulw-inteligente-frontend.vercel.app')),
};

