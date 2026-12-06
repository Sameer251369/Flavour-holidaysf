import React from 'react';
import { ArrowRight, Check, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';
import CheckpointTimeline from './CheckpointTimeline';
import OptimizedImage from './OptimizedImage';
import { getDestinationPath } from '../data/seoPages';
import { getTourMedia } from '../utils/destinations';
import { WHATSAPP_NUMBER } from '../config/contact';
import { trackWhatsAppClick } from '../config/metaPixel';

const formatPrice = (value) => Number(value || 0).toLocaleString('en-IN');

const TourDetailPage = ({ tour, relatedTours = [], relatedBlogs = [], onOpenInquiry }) => {
  const destinationPath = getDestinationPath({
    name: tour.destination_name,
    slug: tour.destination_slug,
  });
  const media = getTourMedia(tour);
  const checkpoints = Array.isArray(tour.checkpoints) ? tour.checkpoints : [];
  const highlights = Array.isArray(tour.highlights) ? tour.highlights : [];
  const inclusions = Array.isArray(tour.inclusions) ? tour.inclusions : [];
  const exclusions = Array.isArray(tour.exclusions) ? tour.exclusions : [];
  const faqs = Array.isArray(tour.faqs) ? tour.faqs : [];
  const prices = (Array.isArray(tour.pricing_options) ? tour.pricing_options : [])
    .map((option) => Number(option.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  const startingPrice = prices.length ? Math.min(...prices) : Number(tour.starting_price);
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi, I'm interested in ${tour.title}. Please share more details.`
  )}`;

  return (
    <main className="page-shell content-page tour-detail-page">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          ...(destinationPath
            ? [{ label: tour.destination_name, href: destinationPath }]
            : []),
          { label: tour.title, href: `/tours/${tour.slug}/` },
        ]}
      />
      <header className="detail-hero">
        <OptimizedImage
          src={tour.cover_image || media.src}
          alt={tour.image_alt || media.alt}
          priority
          sizes="(max-width: 760px) 100vw, 1240px"
          className="detail-hero__image"
        />
        <div className="detail-hero__copy">
          <p className="eyebrow">{tour.destination_name || 'Himalayas'}</p>
          <h1>{tour.title}</h1>
          {tour.tagline && <p>{tour.tagline}</p>}
          <div className="detail-meta">
            {tour.duration_days > 0 && (
              <span>{tour.duration_days} days{tour.duration_nights != null ? ` / ${tour.duration_nights} nights` : ''}</span>
            )}
            {tour.best_time && <span>Best time: {tour.best_time}</span>}
            {Number.isFinite(startingPrice) && startingPrice > 0 && (
              <span>Starting from ₹{formatPrice(startingPrice)}</span>
            )}
          </div>
          <div className="detail-actions">
            <button type="button" className="btn-primary" onClick={() => onOpenInquiry?.(tour)}>
              <Phone size={17} aria-hidden="true" /> Ask about this trip
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
              onClick={() => trackWhatsAppClick({ source: 'tour_detail_page', tourTitle: tour.title })}
            >
              <MessageCircle size={17} aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </div>
      </header>

      <div className="content-page__grid">
        <div className="content-page__main">
          <section aria-labelledby="tour-overview-heading">
            <h2 id="tour-overview-heading">About this trip</h2>
            <p>{tour.overview}</p>
          </section>

          {highlights.length > 0 && (
            <section aria-labelledby="tour-highlights-heading">
              <h2 id="tour-highlights-heading">Trip highlights</h2>
              <ul className="detail-check-list">
                {highlights.map((highlight, index) => (
                  <li key={`${highlight}-${index}`}><Check size={17} aria-hidden="true" />{highlight}</li>
                ))}
              </ul>
            </section>
          )}

          {checkpoints.length > 0 && (
            <section aria-labelledby="tour-itinerary-heading">
              <h2 id="tour-itinerary-heading">Day-by-day itinerary</h2>
              <CheckpointTimeline checkpoints={checkpoints} />
            </section>
          )}

          {(inclusions.length > 0 || exclusions.length > 0) && (
            <section className="detail-inclusions" aria-label="Tour inclusions and exclusions">
              {inclusions.length > 0 && (
                <div>
                  <h2>Included</h2>
                  <ul>{inclusions.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
                </div>
              )}
              {exclusions.length > 0 && (
                <div>
                  <h2>Not included</h2>
                  <ul>{exclusions.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
                </div>
              )}
            </section>
          )}

          {faqs.length > 0 && (
            <section aria-labelledby="tour-faq-heading">
              <h2 id="tour-faq-heading">Questions about this tour</h2>
              <div className="detail-faq-list">
                {faqs.map((faq, index) => (
                  <article key={faq.id || faq.question || index}>
                    <h3>{faq.question || faq.q}</h3>
                    <p>{faq.answer || faq.a}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="content-page__aside">
          {destinationPath && (
            <Link href={destinationPath} className="content-page__related-link">
              <MapPin size={16} aria-hidden="true" /> Explore {tour.destination_name}
            </Link>
          )}
          {relatedTours.length > 0 && (
            <section aria-labelledby="related-tours-heading">
              <h2 id="related-tours-heading">Related trips</h2>
              <ul>
                {relatedTours.map((related) => (
                  <li key={related.slug}>
                    <Link href={`/tours/${related.slug}/`}>{related.title}<ArrowRight size={15} aria-hidden="true" /></Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {relatedBlogs.length > 0 && (
            <section aria-labelledby="related-notes-heading">
              <h2 id="related-notes-heading">Related travel notes</h2>
              <ul>
                {relatedBlogs.map((blog) => (
                  <li key={blog.slug}>
                    <Link href={`/blog/${blog.slug}/`}>{blog.title}<ArrowRight size={15} aria-hidden="true" /></Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
};

export default TourDetailPage;