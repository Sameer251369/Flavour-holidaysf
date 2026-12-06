import React from 'react';
import { Link } from './Router';
import Breadcrumbs from './Breadcrumbs';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  SITE_NAME,
  VERIFIED_ADDRESS,
} from '../config/site';
import { trackPhoneClick } from '../config/metaPixel';

const AboutPage = () => (
  <main className="page-shell content-page about-page">
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About', href: '/about/' }]} />
    <header className="content-page__intro">
      <p className="eyebrow">About us</p>
      <h1>{SITE_NAME}</h1>
      <p>
        Flavour Holidays is a Srinagar-based travel agency planning trips across
        Kashmir, Kargil and Ladakh. The team helps travelers compare published
        routes, transport and stays, and can discuss a personalized itinerary.
      </p>
    </header>
    <section className="content-page__related" aria-labelledby="about-contact-heading">
      <h2 id="about-contact-heading">Talk with our local team</h2>
      <p>
        {VERIFIED_ADDRESS.addressLocality}, {VERIFIED_ADDRESS.addressRegion} {VERIFIED_ADDRESS.postalCode}
      </p>
      <ul className="about-contact-links">
        <li><a href={CONTACT_PHONE_HREF} onClick={() => trackPhoneClick({ source: 'about_page' })}>{CONTACT_PHONE_DISPLAY}</a></li>
        <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
        <li><Link href="/customize-trip/">Customize a trip</Link></li>
        <li><Link href="/#tours">Browse published tours</Link></li>
      </ul>
    </section>
  </main>
);

export default AboutPage;