import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from './Router';

const Breadcrumbs = ({ items = [], variant = 'light', className = '' }) => {
  if (!Array.isArray(items) || items.length < 2) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`breadcrumbs${variant === 'dark' ? ' breadcrumbs--dark' : ''}${className ? ` ${className}` : ''}`}
    >
      <ol className="breadcrumbs__list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="breadcrumbs__item">
              {isLast || !item.href ? (
                <span className="breadcrumbs__current" aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="breadcrumbs__link">
                  {item.label}
                </Link>
              )}
              {!isLast && (
                <ChevronRight size={14} className="breadcrumbs__sep" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;

