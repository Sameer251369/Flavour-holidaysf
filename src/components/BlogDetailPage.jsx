import React from 'react';
import { ArrowRight, CalendarDays, MessageCircle } from 'lucide-react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';
import OptimizedImage from './OptimizedImage';
import { NoteBlocks } from './TourBlog';
import { WHATSAPP_NUMBER } from '../config/contact';
import { trackWhatsAppClick } from '../config/metaPixel';

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

const BlogDetailPage = ({ blog, relatedBlogs = [], relatedTours = [] }) => {
  const linkedTour = relatedTours.find((tour) => tour.slug === blog.related_tour_slug);
  const publishedDate = formatDate(blog.created_at || blog.published_at);
  const modifiedDate = formatDate(blog.updated_at);
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi, I read "${blog.title}" and would like help planning a trip.`
  )}`;

  return (
    <main className="page-shell content-page blog-detail-page">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Travel Notes', href: '/#blogs' },
          { label: blog.title, href: `/blog/${blog.slug}/` },
        ]}
      />
      <article>
        <header className="article-heading">
          {blog.category && <p className="eyebrow">{blog.category}</p>}
          <h1>{blog.title}</h1>
          {blog.excerpt && <p className="article-heading__summary">{blog.excerpt}</p>}
          <div className="article-meta">
            {blog.author && <span>{blog.author}</span>}
            {publishedDate && (
              <time dateTime={blog.created_at || blog.published_at}>
                <CalendarDays size={15} aria-hidden="true" /> Published {publishedDate}
              </time>
            )}
            {modifiedDate && modifiedDate !== publishedDate && (
              <time dateTime={blog.updated_at}>Updated {modifiedDate}</time>
            )}
            {blog.read_time && <span>{blog.read_time}</span>}
          </div>
        </header>

        {blog.cover_image && (
          <OptimizedImage
            src={blog.cover_image}
            alt={blog.image_alt || blog.title}
            priority
            sizes="(max-width: 760px) 100vw, 1240px"
            className="article-hero-image"
          />
        )}
        <div className="article-body">
          <NoteBlocks content={blog.content || blog.excerpt || ''} />
        </div>

        <div className="article-actions">
          {linkedTour && (
            <Link href={`/tours/${linkedTour.slug}/`} className="btn-primary">
              View related tour <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline"
            onClick={() => trackWhatsAppClick({ source: 'blog_detail_page', tourTitle: blog.title })}
          >
            <MessageCircle size={16} aria-hidden="true" /> Ask our team
          </a>
        </div>
      </article>

      {relatedBlogs.length > 0 && (
        <section className="content-page__related" aria-labelledby="related-articles-heading">
          <h2 id="related-articles-heading">Related travel notes</h2>
          <ul>
            {relatedBlogs.map((related) => (
              <li key={related.slug}>
                <Link href={`/blog/${related.slug}/`}>{related.title}<ArrowRight size={15} aria-hidden="true" /></Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
};

export default BlogDetailPage;