import { GA4_MEASUREMENT_ID, isConfiguredValue } from './site';

let gaInitialized = false;

export const isGA4Enabled = () =>
  typeof window !== 'undefined' && isConfiguredValue(GA4_MEASUREMENT_ID);

export const initGA4 = () => {
  if (!isGA4Enabled() || gaInitialized) return false;
  gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  window.gtag('js', new Date());
  window.gtag('config', GA4_MEASUREMENT_ID, {
    send_page_view: false,
  });

  if (!document.querySelector(`script[data-ga4="${GA4_MEASUREMENT_ID}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
    script.setAttribute('data-ga4', GA4_MEASUREMENT_ID);
    document.head.appendChild(script);
  }

  return true;
};

export const trackGA4Event = (eventName, params = {}) => {
  if (!isGA4Enabled() || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params);
};

export const trackGA4PageView = (path, title) => {
  if (!isGA4Enabled() || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path || window.location.pathname,
    page_title: title || document.title,
    page_location: window.location.href,
  });
};

