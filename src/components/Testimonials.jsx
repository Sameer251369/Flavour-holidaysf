import React, { useEffect, useState } from 'react';
import { Quote, Star } from 'lucide-react';
import { fetchTestimonials } from '../services/api';
import OptimizedImage from './OptimizedImage';

const Testimonials = ({ testimonials = [] }) => {
  const [reviews, setReviews] = useState(testimonials);

  useEffect(() => {
    if (testimonials.length > 0) return undefined;

    let active = true;
    fetchTestimonials().then(data => {
      if (active) {
        setReviews(data);
      }
    });
    return () => { active = false; };
  }, [testimonials.length]);

  if (reviews.length === 0) return null;

  return (
    <section className="section testimonials-section">
      <div className="section-heading section-heading--center">
        <span className="eyebrow">Guest Notes</span>
        <h2>Travelers remember the details.</h2>
      </div>

      <div className="testimonial-grid">
        {reviews.map((rev, idx) => (
          <article key={rev.id || `${rev.client_name || rev.name}-${idx}`} className="testimonial-card">
            <Quote size={34} />

            <div className="stars">
              {[...Array(rev.rating)].map((_, i) => (
                <Star key={i} size={17} fill="currentColor" />
              ))}
            </div>

            <p>{rev.comment}</p>

            <div className="testimonial-card__guest">
              <OptimizedImage
                src={rev.avatar_url || rev.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200'}
                alt={rev.client_name || rev.name}
                loading="lazy"
                sizes="48px"
              />
              <div>
                <strong>{rev.client_name || rev.name}</strong>
                <span>{rev.trip_type || rev.trip}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
