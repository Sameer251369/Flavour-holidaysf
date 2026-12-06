import React from 'react';
import { ArrowLeft, Compass, MapPin } from 'lucide-react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';

const NotFoundPage = () => (
  <main className="page-shell content-page not-found-page">
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Page not found' }]} />
    <section className="not-found-panel">
      <p className="eyebrow">404 · Page not found</p>
      <h1>We couldn’t find that page.</h1>
      <p>The address may have changed. Explore published trips or return to the homepage.</p>
      <nav aria-label="Helpful links">
        <Link className="btn-primary" href="/"><ArrowLeft size={17} aria-hidden="true" /> Home</Link>
        <Link className="btn-outline" href="/#tours"><Compass size={17} aria-hidden="true" /> Browse tours</Link>
        <Link className="btn-outline" href="/kashmir-tour-packages/"><MapPin size={17} aria-hidden="true" /> Destinations</Link>
      </nav>
    </section>
  </main>
);

export default NotFoundPage;