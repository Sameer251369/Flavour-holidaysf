import { trackGA4Event } from './analytics';

// Create a Meta Events Manager custom conversion for the WhatsAppClick event
// (or optimize an ad set for the standard Contact event) to report WhatsApp leads.
export const META_WHATSAPP_EVENT_NAME =
  import.meta.env.VITE_META_WHATSAPP_EVENT_NAME || 'WhatsAppClick';

const getPixel = () => (typeof window !== 'undefined' ? window.fbq : null);
const getCurrentPath = () =>
  typeof window !== 'undefined' ? window.location.pathname : '/';

export const trackWhatsAppClick = ({ source, tourTitle } = {}) => {
  const pagePath = getCurrentPath();
  const details = {
    content_name: tourTitle || 'Kashmir and Ladakh trip inquiry',
    content_category: 'WhatsApp lead',
    source: source || 'site',
    page_path: pagePath,
  };

  const fbq = getPixel();
  if (typeof fbq === 'function') {
    fbq('track', 'Contact', details);
    fbq('trackCustom', META_WHATSAPP_EVENT_NAME, details);
  }

  trackGA4Event('whatsapp_click', {
    event_category: 'lead',
    event_label: tourTitle || 'General WhatsApp inquiry',
    source: source || 'site',
    page_path: pagePath,
  });
};

export const trackPhoneClick = ({ source, tourTitle } = {}) => {
  const pagePath = getCurrentPath();
  const details = {
    content_name: tourTitle || 'Phone call inquiry',
    content_category: 'Phone lead',
    source: source || 'site',
    page_path: pagePath,
  };

  const fbq = getPixel();
  if (typeof fbq === 'function') {
    fbq('track', 'Contact', details);
  }

  trackGA4Event('phone_click', {
    event_category: 'lead',
    event_label: tourTitle || 'Phone call',
    source: source || 'site',
    page_path: pagePath,
  });
};

export const trackInquiryLead = ({ tourTitle } = {}) => {
  const pagePath = getCurrentPath();
  const fbq = getPixel();
  if (typeof fbq === 'function') {
    fbq('track', 'Lead', {
      content_name: tourTitle || 'Trip inquiry form',
      content_category: 'Trip inquiry',
      page_path: pagePath,
    });
  }

  trackGA4Event('generate_lead', {
    event_category: 'lead',
    event_label: tourTitle || 'Trip inquiry form',
    page_path: pagePath,
  });
};

export const trackTourView = ({ tourTitle } = {}) => {
  const pagePath = getCurrentPath();
  const fbq = getPixel();
  if (typeof fbq === 'function') {
    fbq('track', 'ViewContent', {
      content_name: tourTitle || 'Tour details',
      content_category: 'Tour itinerary',
      page_path: pagePath,
    });
  }

  trackGA4Event('view_item', {
    item_name: tourTitle || 'Tour details',
    item_category: 'Tour Package',
    page_path: pagePath,
  });
};
