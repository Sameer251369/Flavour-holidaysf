import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

test.after(async () => {
  await vite.close();
});

test('routerContext parses, normalizes and strips trailing slashes safely', async () => {
  const { parseLocation, stripTrailingSlash, isExternalHref } = await vite.ssrLoadModule(
    '/src/utils/routerContext.js'
  );

  assert.deepEqual(parseLocation('/tours/kashmir-tour/#itinerary'), {
    pathname: '/tours/kashmir-tour/',
    search: '',
    hash: '#itinerary',
  });
  assert.deepEqual(parseLocation('vehicles?sort=price'), {
    pathname: '/vehicles',
    search: '?sort=price',
    hash: '',
  });
  assert.equal(stripTrailingSlash('/vehicles/'), '/vehicles');
  assert.equal(stripTrailingSlash('/'), '/');
  assert.equal(isExternalHref('https://wa.me/919797666859'), true);
  assert.equal(isExternalHref('tel:+919797666859'), true);
  assert.equal(isExternalHref('/customize-trip/'), false);
});

test('headContext builds clean schemas without unverified TODO values', async () => {
  const {
    buildHeadPayload,
    renderHeadTagsToString,
  } = await vite.ssrLoadModule('/src/utils/headContext.js');

  const payload = buildHeadPayload({
    title: 'Kashmir Snow & Lakes | Flavour Holidays',
    description: 'Explore 6D/5N Kashmir tour with Dal Lake houseboat and Gulmarg Gondola.',
    canonicalUrl: '/tours/kashmir-snow-lakes-genz-circuit/',
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Kashmir Valley', href: '/kashmir-tour-packages/' },
      { label: 'Kashmir Snow & Lakes', href: '/tours/kashmir-snow-lakes-genz-circuit/' },
    ],
    tour: {
      title: 'Kashmir Snow & Lakes',
      slug: 'kashmir-snow-lakes-genz-circuit',
      starting_price: 17999,
      overview: '6-day Kashmir tour.',
      checkpoints: [
        { day_number: 1, title: 'Srinagar Arrival', description: 'Dal Lake stay' },
      ],
    },
    faqs: [{ question: 'Best time?', answer: 'Year-round.' }],
  });

  assert.equal(payload.lang, 'en-IN');
  assert.equal(
    payload.canonical,
    'https://www.flavourholidays.com/tours/kashmir-snow-lakes-genz-circuit/'
  );

  const types = payload.jsonLd.flatMap((entry) =>
    Array.isArray(entry.data['@type']) ? entry.data['@type'] : [entry.data['@type']]
  );
  assert.ok(types.includes('TravelAgency'));
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('BreadcrumbList'));
  assert.ok(types.includes('TouristTrip'));
  assert.ok(types.includes('Product'));
  assert.ok(types.includes('FAQPage'));

  const html = renderHeadTagsToString(payload);
  assert.equal(html.includes('TODO_'), false);
  assert.ok(html.includes('"priceCurrency":"INR"'));
  assert.ok(html.includes('en_IN'));
});

test('App renders safely in SSR/SSG mode across /, /vehicles/ and /customize-trip/', async () => {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
  const { HeadProvider } = await vite.ssrLoadModule('/src/components/SEO.jsx');
  const { RouterProvider } = await vite.ssrLoadModule('/src/components/Router.jsx');
  const { createHeadCollector } = await vite.ssrLoadModule('/src/utils/headContext.js');

  const renderRoute = (url) => {
    const collector = createHeadCollector();
    const html = renderToString(
      React.createElement(
        HeadProvider,
        { collector },
        React.createElement(
          RouterProvider,
          { initialUrl: url },
          React.createElement(App)
        )
      )
    );
    return { html, head: collector.state };
  };

  const home = renderRoute('/');
  assert.ok(home.html.includes('Kashmir, Kargil &amp; Ladakh Tours'));
  assert.ok(home.html.includes('id="customize-trip"'));
  assert.equal(home.head.title, 'Flavour Holidays | Kashmir, Kargil & Ladakh Tours');
  assert.equal(home.head.canonical, 'https://www.flavourholidays.com/');
  assert.ok(home.head.jsonLd.some((s) => s.data['@type'] === 'FAQPage'));

  const vehicles = renderRoute('/vehicles/');
  assert.ok(vehicles.html.includes('Kashmir Taxi Services'));
  assert.ok(vehicles.html.includes('aria-label="Breadcrumb"'));
  assert.equal(vehicles.head.title, 'Kashmir Taxi Service & Vehicle Rates | Flavour Holidays');
  assert.equal(vehicles.head.canonical, 'https://www.flavourholidays.com/vehicles/');
  assert.ok(vehicles.head.jsonLd.some((s) => s.data['@type'] === 'BreadcrumbList'));

  const customize = renderRoute('/customize-trip/');
  assert.ok(customize.html.includes('Customize your trip'));
  assert.ok(customize.html.includes('aria-label="Breadcrumb"'));
  assert.equal(customize.head.title, 'Customize Your Kashmir & Ladakh Trip | Flavour Holidays');
  assert.equal(customize.head.canonical, 'https://www.flavourholidays.com/customize-trip/');
  assert.ok(customize.head.jsonLd.some((s) => s.data['@type'] === 'BreadcrumbList'));
});

test('App renders indexable detail routes, keeps itinerary off home, and noindexes missing content', async () => {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
  const { HeadProvider } = await vite.ssrLoadModule('/src/components/SEO.jsx');
  const { RouterProvider } = await vite.ssrLoadModule('/src/components/Router.jsx');
  const { createHeadCollector } = await vite.ssrLoadModule('/src/utils/headContext.js');
  const initialData = {
    tours: [{
      id: 1,
      slug: 'kashmir-honeymoon',
      title: 'Kashmir Honeymoon',
      destination_name: 'Kashmir',
      overview: 'A published honeymoon route across Kashmir.',
      starting_price: 15000,
      duration_days: 5,
      duration_nights: 4,
      checkpoints: [{
        day_number: 1,
        title: 'Hidden itinerary stop',
        location_name: 'Dal Lake',
        description: 'Arrive in Srinagar.',
      }],
      highlights: [],
      inclusions: [],
      exclusions: [],
      faqs: [],
      pricing_options: [],
    }],
    blogs: [{
      id: 1,
      slug: 'kashmir-travel-guide',
      title: 'Kashmir Travel Guide',
      excerpt: 'A practical guide to planning Kashmir travel.',
      content: 'Start in Srinagar and plan ahead for mountain roads.',
    }],
    destinations: [{ id: 1, name: 'Kashmir', slug: 'kashmir', description: 'Explore Kashmir.' }],
    vehicles: [],
    routeFares: [],
    faqs: [],
    testimonials: [],
    plannerOptions: null,
  };
  const renderRoute = (url) => {
    const collector = createHeadCollector();
    const html = renderToString(
      React.createElement(
        HeadProvider,
        { collector },
        React.createElement(
          RouterProvider,
          { initialUrl: url },
          React.createElement(App, { initialData })
        )
      )
    );
    return { html, head: collector.state };
  };

  const home = renderRoute('/');
  assert.equal(home.html.includes('Hidden itinerary stop'), false);
  assert.ok(home.html.includes('href="/tours/kashmir-honeymoon/"'));

  const tour = renderRoute('/tours/kashmir-honeymoon/');
  assert.ok(tour.html.includes('Hidden itinerary stop'));
  assert.equal(tour.head.title, 'Kashmir Honeymoon | Flavour Holidays');

  const blog = renderRoute('/blog/kashmir-travel-guide/');
  assert.ok(blog.html.includes('Start in Srinagar'));
  const blogSchema = blog.head.jsonLd.find((schema) => schema.data['@type'] === 'BlogPosting');
  assert.equal('datePublished' in blogSchema.data, false);
  assert.equal('dateModified' in blogSchema.data, false);

  const destination = renderRoute('/kashmir-tour-packages/');
  assert.ok(destination.html.includes('Published trips'), destination.head.title);
  assert.equal(destination.head.canonical, 'https://www.flavourholidays.com/kashmir-tour-packages/');

  const intent = renderRoute('/kashmir-honeymoon-packages/');
  assert.ok(intent.html.includes('Kashmir Honeymoon'));
  assert.equal(intent.head.metas.find((meta) => meta.key === 'robots').content, 'index, follow');

  const missing = renderRoute('/not-a-real-page/');
  assert.ok(missing.html.includes('We couldn’t find that page.'));
  assert.equal(missing.head.metas.find((meta) => meta.key === 'robots').content, 'noindex, nofollow');
});

test('analytics & metaPixel helpers are SSR-safe and dispatch events when globals exist', async () => {
  const {
    trackWhatsAppClick,
    trackPhoneClick,
    trackInquiryLead,
    trackTourView,
  } = await vite.ssrLoadModule('/src/config/metaPixel.js');
  const { initGA4 } = await vite.ssrLoadModule('/src/config/analytics.js');

  // Safe in Node without window
  assert.equal(initGA4(), false);
  trackWhatsAppClick({ source: 'test' });
  trackPhoneClick({ source: 'test' });
  trackInquiryLead({ tourTitle: 'Test Tour' });
  trackTourView({ tourTitle: 'Test Tour' });

  const fbqCalls = [];
  globalThis.window = {
    location: { pathname: '/tours/test/' },
    fbq: (...args) => fbqCalls.push(args),
  };

  try {
    trackWhatsAppClick({ source: 'hero', tourTitle: 'Kashmir Tour' });
    trackPhoneClick({ source: 'header' });
    trackInquiryLead({ tourTitle: 'Kashmir Tour' });
    trackTourView({ tourTitle: 'Kashmir Tour' });

    assert.equal(fbqCalls.length, 5);
    assert.equal(fbqCalls[0][1], 'Contact');
    assert.equal(fbqCalls[1][0], 'trackCustom');
    assert.equal(fbqCalls[2][1], 'Contact');
    assert.equal(fbqCalls[3][1], 'Lead');
    assert.equal(fbqCalls[4][1], 'ViewContent');
  } finally {
    delete globalThis.window;
  }
});

