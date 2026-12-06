import { createContext, useContext } from 'react';
import {
  AREA_SERVED,
  CONTACT_EMAIL,
  CONTACT_PHONE_E164,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  GEO_COORDINATES,
  GSC_VERIFICATION_TOKEN,
  SITE_ALTERNATE_NAME,
  SITE_LANGUAGE,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_OG_LOCALE,
  SITE_URL,
  SOCIAL_PROFILES,
  VERIFIED_ADDRESS,
  isConfiguredValue,
} from '../config/site';

export const HeadContext = createContext(null);

export const useHeadCollector = () => useContext(HeadContext);

export const createHeadCollector = () => {
  const state = {
    lang: SITE_LANGUAGE,
    title: DEFAULT_TITLE,
    canonical: `${SITE_URL}/`,
    metas: [],
    jsonLd: [],
  };

  return {
    state,
    setHead(next) {
      Object.assign(state, next);
    },
  };
};

export const escapeHtmlAttr = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

export const safeJsonLdStringify = (data) =>
  JSON.stringify(data).replaceAll('<', '\\u003c');

export const toAbsoluteUrl = (pathOrUrl = '/') => {
  if (!pathOrUrl) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
};

export const buildTravelAgencySchema = () => {
  const address = {
    '@type': 'PostalAddress',
    addressLocality: VERIFIED_ADDRESS.addressLocality,
    addressRegion: VERIFIED_ADDRESS.addressRegion,
    postalCode: VERIFIED_ADDRESS.postalCode,
    addressCountry: VERIFIED_ADDRESS.addressCountry,
  };
  if (isConfiguredValue(VERIFIED_ADDRESS.streetAddress)) {
    address.streetAddress = VERIFIED_ADDRESS.streetAddress;
  }

  const verifiedSocials = SOCIAL_PROFILES.filter(isConfiguredValue);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE_URL}/#travelagency`,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    url: SITE_URL,
    logo: SITE_LOGO_URL,
    image: DEFAULT_OG_IMAGE,
    description:
      'Srinagar-based travel agency offering Kashmir, Kargil and Ladakh tour packages and private mountain transport.',
    telephone: CONTACT_PHONE_E164,
    email: CONTACT_EMAIL,
    currenciesAccepted: 'INR',
    address,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: GEO_COORDINATES.latitude,
      longitude: GEO_COORDINATES.longitude,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: CONTACT_PHONE_E164,
      email: CONTACT_EMAIL,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['en', 'hi'],
    },
    areaServed: AREA_SERVED,
  };

  if (verifiedSocials.length > 0) {
    schema.sameAs = verifiedSocials;
  }

  return schema;
};

export const buildWebSiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAME,
  inLanguage: SITE_LANGUAGE,
  publisher: {
    '@id': `${SITE_URL}/#travelagency`,
  },
});

export const buildBreadcrumbSchema = (breadcrumbs = []) => {
  if (!Array.isArray(breadcrumbs) || breadcrumbs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: toAbsoluteUrl(crumb.href || '/'),
    })),
  };
};

export const buildFAQSchema = (faqs = []) => {
  const valid = (Array.isArray(faqs) ? faqs : []).filter(
    (item) => (item?.question || item?.q) && (item?.answer || item?.a)
  );
  if (!valid.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: valid.map((item) => ({
      '@type': 'Question',
      name: item.question || item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer || item.a,
      },
    })),
  };
};

export const buildTourSchema = (tour, canonicalUrl) => {
  if (!tour) return null;

  const prices = (tour.pricing_options || [])
    .map((option) => Number(option.price))
    .filter((value) => Number.isFinite(value) && value > 0);
  const lowestPrice = prices.length ? Math.min(...prices) : Number(tour.starting_price);
  const highestPrice = prices.length ? Math.max(...prices) : lowestPrice;

  const tourUrl = canonicalUrl || toAbsoluteUrl(`/tours/${tour.slug || tour.id}/`);
  const schema = {
    '@context': 'https://schema.org',
    '@type': ['TouristTrip', 'Product'],
    '@id': `${tourUrl}#tour`,
    name: tour.title,
    description: tour.meta_description || tour.overview || tour.tagline || DEFAULT_DESCRIPTION,
    image: tour.cover_image ? [tour.cover_image] : [DEFAULT_OG_IMAGE],
    url: tourUrl,
    brand: {
      '@id': `${SITE_URL}/#travelagency`,
    },
    provider: {
      '@id': `${SITE_URL}/#travelagency`,
    },
    touristType: tour.vibe_tag ? [tour.vibe_tag.replace('#', '')] : ['Leisure', 'Family', 'Adventure'],
  };

  if (Array.isArray(tour.checkpoints) && tour.checkpoints.length > 0) {
    schema.itinerary = {
      '@type': 'ItemList',
      numberOfItems: tour.checkpoints.length,
      itemListElement: tour.checkpoints.map((cp, index) => ({
        '@type': 'ListItem',
        position: cp.day_number || index + 1,
        name: `Day ${cp.day_number || index + 1}: ${cp.title}`,
        description: cp.description || cp.location_name || '',
      })),
    };
  }

  if (Number.isFinite(lowestPrice) && lowestPrice > 0) {
    schema.offers =
      prices.length > 1 && highestPrice > lowestPrice
        ? {
            '@type': 'AggregateOffer',
            priceCurrency: 'INR',
            lowPrice: lowestPrice,
            highPrice: highestPrice,
            offerCount: prices.length,
            availability: 'https://schema.org/InStock',
            url: tourUrl,
          }
        : {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: lowestPrice,
            availability: 'https://schema.org/InStock',
            url: tourUrl,
          };
  }

  return schema;
};

export const buildBlogSchema = (article, canonicalUrl, finalImage, finalDescription, finalKeywords) => {
  if (!article) return null;
  const publishedAt = article.created_at || article.published_at;
  const modifiedAt = article.updated_at;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${canonicalUrl}#article`,
    headline: article.seo_title || article.title,
    description: article.meta_description || article.excerpt || finalDescription,
    image: [finalImage],
    publisher: {
      '@id': `${SITE_URL}/#travelagency`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    keywords: article.meta_keywords || finalKeywords || '',
    articleSection: article.category || 'Travel Guide',
    inLanguage: SITE_LANGUAGE,
  };

  if (publishedAt && !Number.isNaN(Date.parse(publishedAt))) {
    schema.datePublished = publishedAt;
  }
  if (modifiedAt && !Number.isNaN(Date.parse(modifiedAt))) {
    schema.dateModified = modifiedAt;
  }
  if (article.author) {
    schema.author = {
      '@type': 'Person',
      name: article.author,
    };
  }

  return schema;
};

export const buildHeadPayload = ({
  title,
  description,
  keywords,
  canonicalUrl,
  image,
  type = 'website',
  article = null,
  tour = null,
  faqs = null,
  breadcrumbs = null,
  allowIndexing = true,
  extraSchemas = [],
} = {}) => {
  const finalTitle = title || DEFAULT_TITLE;
  const finalDescription = description || DEFAULT_DESCRIPTION;
  const finalCanonical = toAbsoluteUrl(canonicalUrl || '/');
  const finalImage = image || DEFAULT_OG_IMAGE;
  const robotsContent = allowIndexing ? 'index, follow' : 'noindex, nofollow';

  const metas = [
    { attr: 'name', key: 'description', content: finalDescription },
    { attr: 'name', key: 'robots', content: robotsContent },
    { attr: 'property', key: 'og:title', content: finalTitle },
    { attr: 'property', key: 'og:description', content: finalDescription },
    { attr: 'property', key: 'og:url', content: finalCanonical },
    { attr: 'property', key: 'og:image', content: finalImage },
    { attr: 'property', key: 'og:type', content: type },
    { attr: 'property', key: 'og:site_name', content: SITE_NAME },
    { attr: 'property', key: 'og:locale', content: SITE_OG_LOCALE },
    { attr: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { attr: 'name', key: 'twitter:title', content: finalTitle },
    { attr: 'name', key: 'twitter:description', content: finalDescription },
    { attr: 'name', key: 'twitter:image', content: finalImage },
    { attr: 'name', key: 'geo.region', content: 'IN-JK' },
    { attr: 'name', key: 'geo.placename', content: 'Srinagar, Jammu & Kashmir, India' },
    { attr: 'name', key: 'geo.position', content: `${GEO_COORDINATES.latitude};${GEO_COORDINATES.longitude}` },
    { attr: 'name', key: 'ICBM', content: `${GEO_COORDINATES.latitude}, ${GEO_COORDINATES.longitude}` },
  ];

  if (keywords) {
    metas.push({ attr: 'name', key: 'keywords', content: keywords });
  }

  if (isConfiguredValue(GSC_VERIFICATION_TOKEN)) {
    metas.push({ attr: 'name', key: 'google-site-verification', content: GSC_VERIFICATION_TOKEN });
  }

  const jsonLd = [
    { id: 'flavour-local-business-schema', data: buildTravelAgencySchema() },
    { id: 'flavour-website-schema', data: buildWebSiteSchema() },
  ];

  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbs);
  if (breadcrumbSchema) {
    jsonLd.push({ id: 'flavour-breadcrumb-schema', data: breadcrumbSchema });
  }

  const tourSchema = buildTourSchema(tour, finalCanonical);
  if (tourSchema) {
    jsonLd.push({ id: 'flavour-tour-schema', data: tourSchema });
  }

  const blogSchema = buildBlogSchema(article, finalCanonical, finalImage, finalDescription, keywords);
  if (blogSchema) {
    jsonLd.push({ id: 'flavour-blog-schema', data: blogSchema });
  }

  const faqSchema = buildFAQSchema(faqs);
  if (faqSchema) {
    jsonLd.push({ id: 'flavour-faq-schema', data: faqSchema });
  }

  (Array.isArray(extraSchemas) ? extraSchemas : []).forEach((item, index) => {
    if (item) {
      jsonLd.push({ id: `flavour-extra-schema-${index}`, data: item });
    }
  });

  return {
    lang: SITE_LANGUAGE,
    title: finalTitle,
    canonical: finalCanonical,
    metas,
    jsonLd,
  };
};

export const renderHeadTagsToString = (headState) => {
  const lines = [
    `<title>${escapeHtmlAttr(headState.title)}</title>`,
    `<link rel="canonical" href="${escapeHtmlAttr(headState.canonical)}" />`,
  ];

  for (const meta of headState.metas || []) {
    lines.push(
      `<meta ${meta.attr}="${escapeHtmlAttr(meta.key)}" content="${escapeHtmlAttr(meta.content)}" />`
    );
  }

  for (const entry of headState.jsonLd || []) {
    lines.push(
      `<script type="application/ld+json" id="${escapeHtmlAttr(entry.id)}" data-seo-managed="true">${safeJsonLdStringify(entry.data)}</script>`
    );
  }

  return lines.join('\n  ');
};

