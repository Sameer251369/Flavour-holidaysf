import React, { useEffect } from 'react';
import {
  HeadContext,
  buildHeadPayload,
  useHeadCollector,
} from '../utils/headContext';
import { trackGA4PageView } from '../config/analytics';

function upsertMetaTag(attr, key, content) {
  if (!key) return;
  let element = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (link) link.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function syncJsonLdScripts(entries = []) {
  const desiredIds = new Set(entries.map((entry) => entry.id));

  document.head
    .querySelectorAll('script[type="application/ld+json"][data-seo-managed="true"]')
    .forEach((script) => {
      if (!desiredIds.has(script.id)) {
        script.remove();
      }
    });

  entries.forEach(({ id, data }) => {
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('id', id);
      script.setAttribute('data-seo-managed', 'true');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  });
}

export const HeadProvider = ({ collector = null, children }) => (
  <HeadContext.Provider value={collector}>{children}</HeadContext.Provider>
);

const SEO = ({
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
}) => {
  const collector = useHeadCollector();
  const payload = buildHeadPayload({
    title,
    description,
    keywords,
    canonicalUrl,
    image,
    type,
    article,
    tour,
    faqs,
    breadcrumbs,
    allowIndexing,
    extraSchemas,
  });

  if (collector && typeof window === 'undefined') {
    collector.setHead(payload);
  }

  const serializedPayload = JSON.stringify(payload);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const parsed = JSON.parse(serializedPayload);

    document.documentElement.setAttribute('lang', parsed.lang);
    document.title = parsed.title;
    upsertCanonical(parsed.canonical);

    const activeMetaKeys = new Set(parsed.metas.map((m) => `${m.attr}:${m.key}`));
    if (!activeMetaKeys.has('name:keywords')) {
      upsertMetaTag('name', 'keywords', '');
    }

    parsed.metas.forEach(({ attr, key, content }) => {
      upsertMetaTag(attr, key, content);
    });

    syncJsonLdScripts(parsed.jsonLd);
    trackGA4PageView(window.location.pathname, parsed.title);
  }, [serializedPayload]);

  return null;
};

export default SEO;
