import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(scriptDirectory, '..');
const outputDirectory = path.join(projectDirectory, 'dist');
const siteUrl = 'https://www.flavourholidays.com';
const escapeXml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;');
const escapeScriptJson = (value) => JSON.stringify(value)
  .replaceAll('<', '\\u003c')
  .replaceAll('>', '\\u003e')
  .replaceAll('&', '\\u0026');

const vite = await createServer({
  configFile: path.join(projectDirectory, 'vite.config.js'),
  mode: 'production',
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const [
    { fetchPrerenderCollections },
    { default: App },
    { HeadProvider },
    { RouterProvider },
    { createHeadCollector, escapeHtmlAttr, renderHeadTagsToString },
    { getDestinationPath, getDestinationRecordsForTours, getTravelIntentContent, TRAVEL_INTENT_PAGES },
    { getOptimizedImageUrl },
  ] = await Promise.all([
    vite.ssrLoadModule('/src/services/api.js'),
    vite.ssrLoadModule('/src/App.jsx'),
    vite.ssrLoadModule('/src/components/SEO.jsx'),
    vite.ssrLoadModule('/src/components/Router.jsx'),
    vite.ssrLoadModule('/src/utils/headContext.js'),
    vite.ssrLoadModule('/src/data/seoPages.js'),
    vite.ssrLoadModule('/src/utils/imageDelivery.js'),
  ]);
  const apiData = await fetchPrerenderCollections();
  const destinations = getDestinationRecordsForTours(apiData.tours, apiData.destinations);
  const data = { ...apiData, destinations };
  const routes = new Map();
  const addRoute = (route, allowIndexing = true) => {
    const normalized = route.endsWith('/') ? route : `${route}/`;
    if (routes.has(normalized)) return;
    routes.set(normalized, allowIndexing);
  };

  addRoute('/');
  addRoute('/vehicles/');
  addRoute('/ladakh-taxi-services/');
  addRoute('/customize-trip/');
  addRoute('/about/');
  if (data.testimonials.length > 0) addRoute('/testimonials/');

  for (const destination of destinations) {
    if (!destination.route_path) continue;
    const hasIndexableTours = data.tours.some((tour) =>
      getDestinationPath({ name: tour.destination_name, slug: tour.destination_slug }) === destination.route_path
      && tour.allow_indexing !== false
    );
    addRoute(destination.route_path, (destination.allow_indexing ?? true) && hasIndexableTours);
  }

  for (const tour of data.tours) {
    if (!tour.slug) continue;
    addRoute(`/tours/${encodeURIComponent(tour.slug)}/`, tour.allow_indexing ?? true);
  }

  for (const blog of data.blogs) {
    if (!blog.slug) continue;
    addRoute(`/blog/${encodeURIComponent(blog.slug)}/`, blog.allow_indexing ?? true);
  }

  for (const page of TRAVEL_INTENT_PAGES) {
    const matches = getTravelIntentContent(page, data.tours, data.blogs);
    const hasIndexableContent = [...matches.tours, ...matches.blogs]
      .some((record) => record.allow_indexing !== false);
    addRoute(page.path, hasIndexableContent);
  }

  const shell = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
  if (!/<title>[\s\S]*?<\/title>/i.test(shell)) {
    throw new Error('The built HTML shell is missing its title element.');
  }
  const template = shell
    .replace(/<title>[\s\S]*?<\/title>/i, '<!-- SEO_META -->')
    .replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '')
    .replace(/<meta\b(?=[^>]*\bname=["'](?:description|keywords|robots|twitter:[^"']+|geo\.[^"']+|ICBM|google-site-verification)["'])[^>]*>\s*/gi, '')
    .replace(/<meta\b(?=[^>]*\bproperty=["']og:[^"']+["'])[^>]*>\s*/gi, '');
  const shellWithoutImagePreloads = template.replace(
    /<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']image["'])[^>]*>\s*/gi,
    ''
  );

  const renderPage = (route, allowIndexing, pageData) => {
    const tourMatch = route.match(/^\/tours\/([^/]+)\/$/);
    const activeTourSlug = tourMatch ? decodeURIComponent(tourMatch[1]) : null;
    const hydrationData = {
      ...pageData,
      tours: pageData.tours.map((tour) => {
        if (tour.slug === activeTourSlug || String(tour.id) === activeTourSlug) return tour;
        const tourWithoutCheckpoints = { ...tour };
        delete tourWithoutCheckpoints.checkpoints;
        return tourWithoutCheckpoints;
      }),
    };
    const collector = createHeadCollector();
    const app = React.createElement(
      HeadProvider,
      { collector },
      React.createElement(
        RouterProvider,
        { initialUrl: route },
        React.createElement(App, { initialData: hydrationData })
      )
    );
    const markup = renderToString(app);
    if (!collector.state.title || !collector.state.canonical) {
      throw new Error(`Metadata was not collected while prerendering ${route}.`);
    }
    if (!allowIndexing) {
      collector.state.metas = collector.state.metas.map((meta) =>
        meta.key === 'robots'
          ? { ...meta, content: 'noindex, nofollow' }
          : meta
      );
    }

    const heroPreloads = route === '/'
      ? (() => {
          const heroPoster = pageData.tours.find((tour) =>
            /kashmir/i.test(tour.destination_name || '')
          )?.cover_image
            || 'https://images.unsplash.com/photo-1548625149-fc4a29cf7092?q=80&w=2000&auto=format&fit=crop';
          const mobile = getOptimizedImageUrl(heroPoster, 768);
          const desktop = getOptimizedImageUrl(heroPoster, 1280);
          return [
            `<link rel="preload" as="image" href="${escapeHtmlAttr(mobile)}" media="(max-width: 700px)" fetchpriority="high" />`,
            `<link rel="preload" as="image" href="${escapeHtmlAttr(desktop)}" media="(min-width: 701px)" fetchpriority="high" />`,
          ].join('\n  ');
        })()
      : '';
    const document = shellWithoutImagePreloads
      .replace('<!-- SEO_META -->', `${heroPreloads}\n  ${renderHeadTagsToString(collector.state)}`)
      .replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
      .replace(
        '</body>',
        `<script>window.__INITIAL_DATA__=${escapeScriptJson(hydrationData)};</script>\n</body>`
      );
    return document.replace('<html lang="en">', `<html lang="${collector.state.lang}">`);
  };

  for (const [route, allowIndexing] of routes) {
    const outputPath = route === '/'
      ? path.join(outputDirectory, 'index.html')
      : path.join(outputDirectory, route.replace(/^\/|\/$/g, ''), 'index.html');
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, renderPage(route, allowIndexing, data), 'utf8');
  }

  await writeFile(
    path.join(outputDirectory, '404.html'),
    renderPage('/404.html', false, data),
    'utf8'
  );

  const sitemapUrls = [];
  for (const [route, allowIndexing] of routes) {
    if (!allowIndexing) continue;
    const pageData = route.startsWith('/tours/')
      ? data.tours.find((tour) => `/tours/${encodeURIComponent(tour.slug)}/` === route)
      : route.startsWith('/blog/')
        ? data.blogs.find((blog) => `/blog/${encodeURIComponent(blog.slug)}/` === route)
        : null;
    const canonical = pageData?.canonical_url || `${siteUrl}${route}`;
    if (canonical.startsWith(`${siteUrl}/`)) sitemapUrls.push(canonical);
  }

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[...new Set(sitemapUrls)].map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemap, 'utf8');

  console.log(`Prerendered ${routes.size} routes and generated sitemap.xml.`);
} finally {
  await vite.close();
}
