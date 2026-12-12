/**
 * Gen-Vaani API Endpoint Configuration
 *
 * 1. Local Development:
 *    Vite proxy in vite.config.js forwards '/api' requests to 'http://localhost:5000'.
 *
 * 2. Production (Vercel Frontend -> Render Backend):
 *    Defaults to 'https://genvaani.onrender.com/api' (or VITE_API_URL if set).
 */

const RENDER_BACKEND_URL = 'https://genvaani.onrender.com';
const customApiUrl = import.meta.env.VITE_API_URL;

const resolvedOrigin = customApiUrl
  ? customApiUrl.trim().replace(/\/+$/, '').replace(/\/api$/i, '')
  : import.meta.env.DEV
    ? ''
    : RENDER_BACKEND_URL;

export const BASE_API = `${resolvedOrigin}/api`;
