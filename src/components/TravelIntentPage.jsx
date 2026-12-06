import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';
import OptimizedImage from './OptimizedImage';

const TravelIntentPage = ({ page, tours = [], blogs = [], onPlanTrip }) => (
  <main className="page-shell content-page travel-intent-page">
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: page.heading, href: page.path }]} />
    <header className="content-page__intro">
      <p className="eyebrow">Plan your journey</p>
      <h1>{page.heading}</h1>
      <p>{page.intro}</p>
      <button type="button" className="btn-primary" onClick={onPlanTrip}>
        <Compass size={17} aria-hidden="true" /> Ask about your trip
      </button>
    </header>

    {tours.length > 0 ? (
      <section className="content-page__related" aria-labelledby="intent-tours-heading">
        <h2 id="intent-tours-heading">Published trips for this travel style</h2>
        <div className="content-card-grid">
          {tours.map((tour) => (
            <article className="content-link-card" key={tour.slug}>
              {tour.cover_image && <OptimizedImage src={tour.cover_image} alt={tour.image_alt || tour.title} loading="lazy" sizes="(max-width: 720px) 100vw, 33vw" />}
              <h3><Link href={`/tours/${tour.slug}/`}>{tour.title}</Link></h3>
              {tour.overview && <p>{tour.overview}</p>}
              <Link className="text-link" href={`/tours/${tour.slug}/`}>View trip details <ArrowRight size={15} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </section>
    ) : (
      <section className="content-page__notice" aria-live="polite">
        <h2>No matching published trip yet</h2>
        <p>We will confirm what can be planned for your dates before recommending a route.</p>
      </section>
    )}

    {blogs.length > 0 && (
      <section className="content-page__related" aria-labelledby="intent-notes-heading">
        <h2 id="intent-notes-heading">Related travel notes</h2>
        <ul>
          {blogs.map((blog) => (
            <li key={blog.slug}>
              <Link href={`/blog/${blog.slug}/`}>{blog.title}<ArrowRight size={15} aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </section>
    )}
  </main>
);

export default TravelIntentPage;
