import React from 'react';
import { ArrowRight, Compass, MapPin } from 'lucide-react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';
import OptimizedImage from './OptimizedImage';
import { getDestinationPath } from '../data/seoPages';

const DestinationHubPage = ({ destination, tours = [], blogs = [], destinations = [], onPlanTrip }) => {
  const stops = Array.from(new Set(
    tours.flatMap((tour) => (Array.isArray(tour.checkpoints) ? tour.checkpoints : [])
      .map((checkpoint) => checkpoint.location_name)
      .filter(Boolean))
  ));
  const searchTerm = `${destination.name || ''} ${destination.slug || ''}`.toLowerCase();
  const relatedBlogs = blogs.filter((blog) => {
    const searchText = `${blog.title || ''} ${blog.excerpt || ''} ${blog.content || ''}`.toLowerCase();
    return searchText.includes(searchTerm.split(/\s+/)[0]);
  });
  const relatedDestinations = destinations.filter(
    (item) => item.slug !== destination.slug && getDestinationPath(item)
  );
  const description = destination.description || tours.map((tour) => tour.overview).filter(Boolean).join(' ');

  return (
    <main className="page-shell content-page destination-hub-page">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: destination.name, href: getDestinationPath(destination) || '/' },
        ]}
      />
      <header className="destination-heading">
        {destination.cover_image && (
          <OptimizedImage
            src={destination.cover_image}
            alt={destination.image_alt || `${destination.name} landscape`}
            priority
            sizes="(max-width: 760px) 100vw, 1240px"
          />
        )}
        <div>
          <p className="eyebrow">Explore the region</p>
          <h1>{destination.name}</h1>
          {description && <p>{description}</p>}
          <div className="detail-meta">
            {destination.best_time && <span>Best time: {destination.best_time}</span>}
            {destination.altitude_range && <span>Altitude: {destination.altitude_range}</span>}
          </div>
          <button type="button" className="btn-primary" onClick={onPlanTrip}>
            <Compass size={17} aria-hidden="true" /> Plan a trip
          </button>
        </div>
      </header>

      {stops.length > 0 && (
        <section aria-labelledby="destination-stops-heading">
          <h2 id="destination-stops-heading">Places on published routes</h2>
          <ul className="destination-stop-list">
            {stops.map((stop) => <li key={stop}><MapPin size={15} aria-hidden="true" />{stop}</li>)}
          </ul>
        </section>
      )}

      {tours.length > 0 && (
        <section className="content-page__related" aria-labelledby="destination-tours-heading">
          <h2 id="destination-tours-heading">Published trips</h2>
          <div className="content-card-grid">
            {tours.map((tour) => (
              <article className="content-link-card" key={tour.slug}>
                {tour.cover_image && <OptimizedImage src={tour.cover_image} alt={tour.image_alt || tour.title} loading="lazy" sizes="(max-width: 720px) 100vw, 33vw" />}
                <h3><Link href={`/tours/${tour.slug}/`}>{tour.title}</Link></h3>
                {tour.overview && <p>{tour.overview}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {relatedBlogs.length > 0 && (
        <section className="content-page__related" aria-labelledby="destination-notes-heading">
          <h2 id="destination-notes-heading">Travel notes</h2>
          <ul>
            {relatedBlogs.map((blog) => (
              <li key={blog.slug}>
                <Link href={`/blog/${blog.slug}/`}>{blog.title}<ArrowRight size={15} aria-hidden="true" /></Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {relatedDestinations.length > 0 && (
        <nav className="content-page__related" aria-label="Other destinations">
          <h2>Explore nearby destinations</h2>
          <ul>
            {relatedDestinations.map((item) => (
              <li key={item.slug}>
                <Link href={getDestinationPath(item)}>{item.name}<ArrowRight size={15} aria-hidden="true" /></Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
};

export default DestinationHubPage;