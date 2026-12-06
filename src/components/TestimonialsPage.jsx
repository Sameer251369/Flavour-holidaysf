import React from 'react';
import { Quote, Star } from 'lucide-react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';
import OptimizedImage from './OptimizedImage';

const TestimonialsPage = ({ testimonials = [] }) => (
  <main className="page-shell content-page testimonials-page">
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Guest reviews', href: '/testimonials/' }]} />
    <header className="content-page__intro">
      <p className="eyebrow">Guest notes</p>
      <h1>Traveler reviews</h1>
      <p>Reviews shared with Flavour Holidays by guests after their trips.</p>
    </header>
    {testimonials.length > 0 ? (
      <section className="testimonial-grid" aria-label="Guest reviews">
        {testimonials.map((review) => (
          <article className="testimonial-card" key={review.id || `${review.client_name}-${review.comment}`}>
            <Quote size={30} aria-hidden="true" />
            {Number.isInteger(Number(review.rating)) && Number(review.rating) > 0 && (
              <div className="stars" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: Math.min(Number(review.rating), 5) }, (_, index) => (
                  <Star key={index} size={17} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
            )}
            <p>{review.comment}</p>
            <div className="testimonial-card__guest">
              {(review.avatar_url || review.avatar) && (
                <OptimizedImage src={review.avatar_url || review.avatar} alt="" loading="lazy" sizes="48px" />
              )}
              <div>
                <strong>{review.client_name || review.name}</strong>
                {(review.trip_type || review.location_visited) && (
                  <span>{[review.trip_type, review.location_visited].filter(Boolean).join(' · ')}</span>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>
    ) : (
      <section className="content-page__notice">
        <h2>No guest reviews are currently available.</h2>
        <p>Browse our published trips or contact the team to discuss a route.</p>
        <Link href="/#tours">Browse tours</Link>
      </section>
    )}
  </main>
);

export default TestimonialsPage;