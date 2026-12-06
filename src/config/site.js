import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF, WHATSAPP_NUMBER } from './contact';

export const SITE_URL = 'https://www.flavourholidays.com';
export const SITE_NAME = 'Flavour Holidays';
export const SITE_ALTERNATE_NAME = 'Flavour Holidays Kashmir & Ladakh';
export const SITE_LANGUAGE = 'en-IN';
export const SITE_OG_LOCALE = 'en_IN';

export const DEFAULT_TITLE = 'Flavour Holidays | Kashmir, Kargil & Ladakh Tours';
export const DEFAULT_DESCRIPTION =
  'Explore Kashmir, Kargil and Ladakh with local-led itineraries, mountain-ready transport, and thoughtful stays from Flavour Holidays.';
export const DEFAULT_OG_IMAGE =
  'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=1200&auto=format&fit=crop';
export const SITE_LOGO_URL = `${SITE_URL}/brand-favicon.svg`;

export const CONTACT_EMAIL = 'info@flavourholidays.com';
export const CONTACT_PHONE_E164 = '+91-9797666859';
export { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF, WHATSAPP_NUMBER };

export const GEO_COORDINATES = {
  latitude: 34.0837,
  longitude: 74.7973,
};

// Verified locality/region from Footer & HTML geo tags.
// TODO: Verify exact streetAddress before adding it to PostalAddress schema.
export const VERIFIED_ADDRESS = {
  addressLocality: 'Srinagar',
  addressRegion: 'Jammu & Kashmir',
  postalCode: '190001',
  addressCountry: 'IN',
  streetAddress: 'TODO_STREET_ADDRESS',
};

// TODO: Add verified official social profile URLs (Instagram, Facebook, YouTube, Pinterest)
// once confirmed by the business owner. Only non-placeholder URLs are emitted in JSON-LD `sameAs`.
export const SOCIAL_PROFILES = [
  // 'https://www.instagram.com/TODO_HANDLE',
  // 'https://www.facebook.com/TODO_PAGE',
  // 'https://www.youtube.com/@TODO_CHANNEL',
];

// TODO: Replace placeholders via VITE_GA4_MEASUREMENT_ID and VITE_GSC_VERIFICATION_TOKEN
// in Vercel / .env before production launch.
export const GA4_MEASUREMENT_ID =
  import.meta.env.VITE_GA4_MEASUREMENT_ID || 'TODO_GA4_MEASUREMENT_ID';
export const GSC_VERIFICATION_TOKEN =
  import.meta.env.VITE_GSC_VERIFICATION_TOKEN || 'TODO_GSC_VERIFICATION_TOKEN';

export const AREA_SERVED = [
  { '@type': 'AdministrativeArea', name: 'Jammu and Kashmir' },
  { '@type': 'AdministrativeArea', name: 'Ladakh' },
  { '@type': 'City', name: 'Srinagar' },
  { '@type': 'City', name: 'Gulmarg' },
  { '@type': 'City', name: 'Pahalgam' },
  { '@type': 'City', name: 'Sonamarg' },
  { '@type': 'City', name: 'Kargil' },
  { '@type': 'City', name: 'Leh' },
];

export const isConfiguredValue = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return Boolean(trimmed) && !trimmed.startsWith('TODO_');
};

