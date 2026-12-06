import { createContext, useContext } from 'react';

export const RouterContext = createContext({
  pathname: '/',
  search: '',
  hash: '',
  state: null,
  navigate: () => {},
});

export const useRouter = () => useContext(RouterContext);

export const parseLocation = (rawUrl = '/') => {
  const input = String(rawUrl || '/').trim() || '/';
  try {
    const parsed = new URL(input, 'https://www.flavourholidays.com');
    return {
      pathname: normalizePathname(parsed.pathname),
      search: parsed.search || '',
      hash: parsed.hash || '',
    };
  } catch {
    return { pathname: '/', search: '', hash: '' };
  }
};

export const normalizePathname = (pathname = '/') => {
  const cleaned = String(pathname || '/').replace(/\/{2,}/g, '/');
  if (!cleaned || cleaned === '/') return '/';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
};

export const stripTrailingSlash = (pathname = '/') => {
  const normalized = normalizePathname(pathname);
  return normalized === '/' ? '/' : normalized.replace(/\/+$/, '') || '/';
};

export const isExternalHref = (href = '') =>
  /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);

export const scrollToElementId = (elementId, behavior = 'smooth') => {
  if (typeof document === 'undefined' || !elementId) return false;
  const target = document.getElementById(elementId);
  if (!target) return false;
  target.scrollIntoView({ behavior });
  return true;
};

