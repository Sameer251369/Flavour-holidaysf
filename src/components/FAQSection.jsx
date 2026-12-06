import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { fetchFAQs } from '../services/api';
import { DEFAULT_FAQS } from '../data/defaultFaqs';

const FAQSection = ({ faqs: providedFaqs }) => {
  const [openIdx, setOpenIdx] = useState(0);
  const [internalFaqs, setInternalFaqs] = useState(DEFAULT_FAQS);

  useEffect(() => {
    if (Array.isArray(providedFaqs) && providedFaqs.length > 0) return undefined;

    let active = true;
    fetchFAQs().then((data) => {
      if (active && data && data.length > 0) {
        setInternalFaqs(data);
      }
    });
    return () => {
      active = false;
    };
  }, [providedFaqs]);

  const faqs =
    Array.isArray(providedFaqs) && providedFaqs.length > 0
      ? providedFaqs
      : internalFaqs;

  return (
    <section id="faqs" className="section section--narrow faq-section">
      <div className="section-heading section-heading--center">
        <span className="eyebrow">Before You Go</span>
        <h2>Clear answers for common travel questions.</h2>
      </div>

      <div className="faq-list">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <button
              key={faq.id || idx}
              className={`faq-item${isOpen ? ' faq-item--open' : ''}`}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              type="button"
              aria-expanded={isOpen}
            >
              <span className="faq-item__question">
                {faq.question || faq.q}
                {isOpen ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
              </span>

              {isOpen && <span className="faq-item__answer">{faq.answer || faq.a}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default FAQSection;
