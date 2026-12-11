import React, { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TourExplorer from './components/TourExplorer';
import TourDetailModal from './components/TourDetailModal';
import TourBlog from './components/TourBlog';
import TripBuilder from './components/TripBuilder';
import TripPlannerPage from './components/TripPlannerPage';
import BlogDetailPage from './components/BlogDetailPage';
import DestinationHubPage from './components/DestinationHubPage';
import AboutPage from './components/AboutPage';
import TestimonialsPage from './components/TestimonialsPage';
import TravelIntentPage from './components/TravelIntentPage';
import NotFoundPage from './components/NotFoundPage';
import VehiclesShowcase from './components/VehiclesShowcase';
import VehicleRatesPage from './components/VehicleRatesPage';
import FAQSection from './components/FAQSection';
import Testimonials from './components/Testimonials';
import InquiryModal from './components/InquiryModal';
import Footer from './components/Footer';
import SEO from './components/SEO';

import {
  fetchTours,
  fetchBlogs,
  fetchVehicles,
  fetchKashmirRouteFares,
  fetchLadakhRouteFares,
  fetchFAQs,
  submitBookingSearch,
} from './services/api';
import { getDestinationsFromTours } from './utils/destinations';
import { trackTourView } from './config/metaPixel';
import { DEFAULT_FAQS } from './data/defaultFaqs';
import {
  getDestinationPath,
  getDestinationRecordsForTours,
  getTravelIntentContent,
  TRAVEL_INTENT_PAGES,
} from './data/seoPages';
import { SITE_URL } from './config/site';
import {
  scrollToElementId,
  stripTrailingSlash,
  useRouter,
} from './utils/routerContext';
import './styles/index.css';
import './styles/homepage.css';
import './styles/vehicle-rates.css';
import './styles/image-loading.css';

const getBlogSlugFromPath = (pathname = '/') => {
  const match = String(pathname).match(/^\/blog\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
};

const getTourKeyFromPath = (pathname = '/') => {
  const match = String(pathname).match(/^\/tours\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
};

const getTourPath = (tour) => {
  const key = tour?.slug || tour?.id;
  return key == null ? '/' : `/tours/${encodeURIComponent(String(key))}/`;
};

const NotFoundRoute = () => (
  <div style={{ minHeight: '100vh', position: 'relative' }}>
    <SEO
      title="Page not found | Flavour Holidays"
      description="The page you requested could not be found. Browse Flavour Holidays tours or return to the homepage."
      canonicalUrl={`${SITE_URL}/404.html`}
      allowIndexing={false}
    />
    <NotFoundPage />
  </div>
);

function App({ initialData = null }) {
  const { pathname, hash, navigate, state: navigationState } = useRouter();
  const routePath = stripTrailingSlash(pathname);

  const [allTours, setAllTours] = useState(initialData?.tours || []);
  const [searchMatchedTours, setSearchMatchedTours] = useState(null);
  const [blogs, setBlogs] = useState(initialData?.blogs || []);
  const [allBlogs, setAllBlogs] = useState(initialData?.blogs || []);
  const [blogsLoading, setBlogsLoading] = useState(() => {
    if (!initialData) return true;
    const routeBlogSlug = getBlogSlugFromPath(pathname);
    return Boolean(routeBlogSlug && !initialData.blogs?.some((blog) => blog.slug === routeBlogSlug));
  });
  const [vehicles, setVehicles] = useState(initialData?.vehicles || []);
  const [kashmirRouteFares, setKashmirRouteFares] = useState(initialData?.routeFares || []);
  const [ladakhRouteFares, setLadakhRouteFares] = useState(initialData?.ladakhRouteFares || []);
  const [faqs, setFaqs] = useState(initialData?.faqs?.length ? initialData.faqs : DEFAULT_FAQS);
  const [toursLoading, setToursLoading] = useState(() => {
    if (!initialData) return true;
    const routeTourKey = getTourKeyFromPath(pathname);
    return Boolean(
      routeTourKey &&
      !initialData.tours?.some(
        (tour) => String(tour.slug || '') === routeTourKey || String(tour.id) === routeTourKey
      )
    );
  });
  const [toursError, setToursError] = useState('');

  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquirySelectedTour, setInquirySelectedTour] = useState(null);
  const [inquiryPrefill, setInquiryPrefill] = useState(null);
  const [bookingSearchLoading, setBookingSearchLoading] = useState(false);
  const [bookingSearchError, setBookingSearchError] = useState('');
  const [bookingSearchSummary, setBookingSearchSummary] = useState('');
  const [tourFilter, setTourFilter] = useState('ALL');

  const destinations = getDestinationsFromTours(allTours);
  const destinationRecords = getDestinationRecordsForTours(
    allTours,
    initialData?.destinations || []
  );
  const tours = searchMatchedTours ?? allTours;
  const featuredTour = useMemo(
    () => tours.find((tour) => tour.is_featured) || tours[0] || null,
    [tours]
  );
  const hasActiveSearch = searchMatchedTours !== null;

  const activeTourKey = getTourKeyFromPath(pathname);
  const selectedTourModal = useMemo(() => {
    if (!activeTourKey) return null;
    return (
      allTours.find(
        (tour) => String(tour.slug || '') === activeTourKey || String(tour.id) === activeTourKey
      ) || null
    );
  }, [activeTourKey, allTours]);

  const activeBlogSlug = getBlogSlugFromPath(pathname);
  const activeBlogNote = useMemo(() => {
    if (!activeBlogSlug || activeTourKey) return null;
    return allBlogs.find((blog) => blog.slug === activeBlogSlug) || null;
  }, [activeBlogSlug, activeTourKey, allBlogs]);
  // A tour URL must render the same detail experience whether it was opened
  // from the homepage or loaded directly. Use the route to activate the tour;
  // history state only determines whether the homepage sits behind the modal.
  const showTourModal = Boolean(activeTourKey && selectedTourModal);
  const showBlogModal = Boolean(
    activeBlogSlug && navigationState?.modalBlogSlug === activeBlogSlug
  );
  const routeBlog = activeBlogSlug ? activeBlogNote : null;
  const destinationPage = destinationRecords.find(
    (destination) => stripTrailingSlash(destination.route_path || '') === routePath
  );
  const travelIntentPage = TRAVEL_INTENT_PAGES.find(
    (page) => stripTrailingSlash(page.path) === routePath
  );

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (!initialData) setToursLoading(true);
      setToursError('');

      try {
        // Prerendered data keeps the first paint fast, but tour and blog
        // catalogs can go stale after an admin publishes new content.
        if (initialData) {
          const [tourResult, blogResult, ladakhFareResult] = await Promise.allSettled([
            fetchTours(),
            fetchBlogs(),
            fetchLadakhRouteFares(),
          ]);
          if (!isMounted) return;
          if (tourResult.status === 'fulfilled') setAllTours(tourResult.value);
          if (blogResult.status === 'fulfilled') {
            setAllBlogs(blogResult.value);
            setBlogs(blogResult.value);
          }
          if (ladakhFareResult.status === 'fulfilled') setLadakhRouteFares(ladakhFareResult.value);
          return;
        }

        const [tourData, blogData, vehicleData, fareData, ladakhFareData, faqData] = await Promise.all([
          fetchTours(),
          fetchBlogs(),
          fetchVehicles(),
          fetchKashmirRouteFares(),
          fetchLadakhRouteFares(),
          fetchFAQs(),
        ]);

        if (!isMounted) return;

        setAllTours(tourData);
        setAllBlogs(blogData);
        setBlogs(blogData);
        setVehicles(vehicleData);
        setKashmirRouteFares(fareData);
        setLadakhRouteFares(ladakhFareData);
        if (Array.isArray(faqData) && faqData.length > 0) {
          setFaqs(faqData);
        }
      } catch {
        if (!isMounted) return;

        // Keep the prerendered catalog as a fallback if the live API is down.
        if (initialData) return;

        setAllTours([]);
        setSearchMatchedTours(null);
        setAllBlogs([]);
        setBlogs([]);
        setBlogsLoading(false);
        setVehicles([]);
        setToursError('We could not load the expedition routes right now.');
      } finally {
        if (isMounted) {
          setToursLoading(false);
          setBlogsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [initialData]);

  useEffect(() => {
    if (selectedTourModal) {
      trackTourView({ tourTitle: selectedTourModal.title });
    }
  }, [selectedTourModal]);

  useEffect(() => {
    if (toursLoading || !hash) return undefined;

    const targetId = decodeURIComponent(hash.slice(1));
    const frame = window.requestAnimationFrame(() => {
      scrollToElementId(targetId);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [toursLoading, hash]);

  const handleOpenBlog = (note) => {
    const targetPath = `/blog/${note.slug}/`;
    if (pathname !== targetPath) {
      navigate(targetPath, { state: { modalBlogSlug: note.slug }, scroll: false });
    }
  };

  const handleCloseBlog = () => {
    if (pathname.startsWith('/blog/')) {
      navigate('/', { scroll: false });
    }
  };

  const handleScrollTo = (elementId) => {
    if (routePath === '/customize-trip' || routePath === '/vehicles' || routePath === '/ladakh-taxi-services') {
      if (elementId === 'customize-trip' && routePath === '/customize-trip') return;
      navigate(`/#${elementId}`);
      return;
    }

    const isDetailRoute = /^\/(?:blog|tours)\//.test(pathname);
    const targetUrl = `/#${elementId}`;

    if (pathname !== '/' || hash !== `#${elementId}`) {
      navigate(targetUrl, { replace: !isDetailRoute, scroll: false });
    }

    if (isDetailRoute) {
      window.requestAnimationFrame(() => scrollToElementId(elementId));
    } else {
      scrollToElementId(elementId);
    }
  };

  const clearBookingSearch = () => {
    setSearchMatchedTours(null);
    setBlogs(allBlogs);
    setBookingSearchError('');
    setBookingSearchSummary('');
    setTourFilter('ALL');
  };

  const handleSelectDestination = (destinationName) => {
    clearBookingSearch();
    setTourFilter(destinationName);
    handleScrollTo('tours');
  };

  const handleOpenInquiry = (tour = null, vehiclePref = '') => {
    setInquiryPrefill((current) => {
      const next = { ...(current || {}) };
      if (vehiclePref) next.vehicle_preference = vehiclePref;
      return Object.keys(next).length ? next : null;
    });
    setInquirySelectedTour(tour);
    if (pathname.startsWith('/tours/')) {
      navigate('/', { replace: true, scroll: false });
    }
    setInquiryModalOpen(true);
  };

  const handleOpenInquiryWithCustom = (customData) => {
    setInquirySelectedTour(null);
    setInquiryPrefill(customData);
    setInquiryModalOpen(true);
  };

  const handleSelectTour = (tour) => {
    const targetPath = getTourPath(tour);
    if (pathname !== targetPath) {
      navigate(targetPath, {
        state: { modalTourKey: String(tour.slug || tour.id) },
        scroll: false,
      });
    }
  };

  const handleCloseTour = () => {
    if (pathname.startsWith('/tours/')) {
      navigate('/', { replace: true, scroll: false });
    }
  };

  const handleSelectTourBySlug = (slug) => {
    const tour = allTours.find((item) => item.slug === slug) || tours.find((item) => item.slug === slug);
    if (tour) {
      handleSelectTour(tour);
    }
  };

  const handleBookingSearch = async (bookingData) => {
    setBookingSearchLoading(true);
    setBookingSearchError('');

    try {
      const result = await submitBookingSearch(bookingData);
      const matchedTours = result.tours || [];
      setSearchMatchedTours(matchedTours);
      setTourFilter('ALL');
      setBlogs(result.blogs && result.blogs.length ? result.blogs : allBlogs);

      const selected = allTours.find((tour) => tour.id === Number(bookingData.selected_tour));
      const peopleLabel = Number(bookingData.people) === 1 ? '1 traveler' : `${bookingData.people} travelers`;
      setBookingSearchSummary(
        matchedTours.length
          ? `Showing ${matchedTours.length} matching route${matchedTours.length === 1 ? '' : 's'} for ${peopleLabel} (${bookingData.check_in} → ${bookingData.check_out})${selected ? ` near ${selected.destination_name || selected.title}` : ''}.`
          : `No routes matched ${peopleLabel} for ${bookingData.check_in} → ${bookingData.check_out}. Try different dates or clear the search.`
      );

      setInquiryPrefill({
        travel_dates: `${bookingData.check_in} to ${bookingData.check_out}`,
        travelers_count: bookingData.people
      });

      handleScrollTo('tours');
    } catch {
      setBookingSearchError('We could not find matching routes. Please try again.');
      setBookingSearchSummary('');
    } finally {
      setBookingSearchLoading(false);
    }
  };

  if (routePath === '/vehicles') {
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title="Kashmir Taxi Service & Vehicle Rates | Flavour Holidays"
          description="Compare private Kashmir taxi fares for Sedan, Innova Crysta and Tempo Traveller across Srinagar, Gulmarg, Pahalgam, Sonamarg, Kargil and Ladakh."
          canonicalUrl={`${SITE_URL}/vehicles/`}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Kashmir Taxi Services', href: '/vehicles/' },
          ]}
        />
        <Navbar
          destinations={destinations}
          onOpenInquiry={() => handleOpenInquiry()}
          onScrollTo={handleScrollTo}
          onSelectDestination={handleSelectDestination}
        />
        <VehicleRatesPage vehicles={vehicles} routeFares={kashmirRouteFares} onRent={handleOpenInquiry} />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
        {inquiryModalOpen && (
          <InquiryModal
            prefillData={inquiryPrefill}
            selectedTour={inquirySelectedTour}
            onClose={() => setInquiryModalOpen(false)}
          />
        )}
      </div>
    );
  }

  if (routePath === '/ladakh-taxi-services') {
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title="Ladakh Taxi Services & Vehicle Rates | Flavour Holidays"
          description="Compare private Ladakh taxi fares for Sedan, Innova and Tempo Traveller routes from Leh. Ask our local team to confirm route access and travel dates."
          canonicalUrl={`${SITE_URL}/ladakh-taxi-services/`}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Ladakh Taxi Services', href: '/ladakh-taxi-services/' },
          ]}
        />
        <Navbar
          destinations={destinations}
          onOpenInquiry={() => handleOpenInquiry()}
          onScrollTo={handleScrollTo}
          onSelectDestination={handleSelectDestination}
        />
        <VehicleRatesPage
          vehicles={vehicles}
          routeFares={ladakhRouteFares}
          onRent={handleOpenInquiry}
          regionName="Ladakh"
          cityName="Leh"
          servicePath="/ladakh-taxi-services/"
        />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
        {inquiryModalOpen && (
          <InquiryModal
            prefillData={inquiryPrefill}
            selectedTour={inquirySelectedTour}
            onClose={() => setInquiryModalOpen(false)}
          />
        )}
      </div>
    );
  }

  if (routePath === '/customize-trip') {
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title="Customize Your Kashmir & Ladakh Trip | Flavour Holidays"
          description="Plan a custom Kashmir, Kargil or Ladakh itinerary with local stays, private 4x4 transport, Inner Line Permits and cost estimates from Flavour Holidays."
          canonicalUrl={`${SITE_URL}/customize-trip/`}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Customize Your Trip', href: '/customize-trip/' },
          ]}
        />
        <Navbar
          destinations={destinations}
          onOpenInquiry={() => handleOpenInquiry()}
          onScrollTo={handleScrollTo}
          onSelectDestination={handleSelectDestination}
        />
        <TripPlannerPage initialOptions={initialData?.plannerOptions || null} />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
        {inquiryModalOpen && (
          <InquiryModal
            prefillData={inquiryPrefill}
            selectedTour={inquirySelectedTour}
            onClose={() => setInquiryModalOpen(false)}
          />
        )}
      </div>
    );
  }

  if (routePath === '/about') {
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title="About Flavour Holidays | Local Kashmir & Ladakh Travel Team"
          description="Meet Flavour Holidays, a Srinagar-based travel team planning thoughtful Kashmir, Kargil and Ladakh trips, private transport and local stays."
          canonicalUrl={`${SITE_URL}/about/`}
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About', href: '/about/' }]}
        />
        <Navbar
          destinations={destinations}
          onOpenInquiry={() => handleOpenInquiry()}
          onScrollTo={handleScrollTo}
          onSelectDestination={handleSelectDestination}
        />
        <AboutPage />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
        {inquiryModalOpen && (
          <InquiryModal
            prefillData={inquiryPrefill}
            selectedTour={inquirySelectedTour}
            onClose={() => setInquiryModalOpen(false)}
          />
        )}
      </div>
    );
  }

  if (routePath === '/testimonials') {
    const reviews = initialData?.testimonials || [];
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title="Traveler Reviews | Flavour Holidays Kashmir & Ladakh"
          description="Read guest feedback shared with Flavour Holidays after trips across Kashmir, Kargil and Ladakh."
          canonicalUrl={`${SITE_URL}/testimonials/`}
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Guest reviews', href: '/testimonials/' }]}
          allowIndexing={reviews.length > 0}
        />
        <Navbar destinations={destinations} onScrollTo={handleScrollTo} onSelectDestination={handleSelectDestination} />
        <TestimonialsPage testimonials={reviews} />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
      </div>
    );
  }

  if (activeBlogSlug && !showBlogModal) {
    if (!routeBlog && blogsLoading) {
      return <div className="min-h-screen bg-white" role="status" aria-live="polite">Loading travel note…</div>;
    }
    if (!routeBlog) return <NotFoundRoute />;
    const relatedBlogs = allBlogs.filter((blog) => blog.slug !== routeBlog.slug).slice(0, 3);
    const relatedTours = routeBlog.related_tour_slug
      ? allTours.filter((tour) => tour.slug === routeBlog.related_tour_slug)
      : [];
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title={routeBlog.seo_title || `${routeBlog.title} | Flavour Holidays`}
          description={routeBlog.meta_description || routeBlog.excerpt}
          keywords={routeBlog.meta_keywords || undefined}
          canonicalUrl={routeBlog.canonical_url || `${SITE_URL}/blog/${routeBlog.slug}/`}
          image={routeBlog.cover_image || undefined}
          type="article"
          article={routeBlog}
          allowIndexing={routeBlog.allow_indexing ?? true}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Travel Notes', href: '/#blogs' },
            { label: routeBlog.title, href: `/blog/${routeBlog.slug}/` },
          ]}
        />
        <Navbar destinations={destinations} onScrollTo={handleScrollTo} onSelectDestination={handleSelectDestination} />
        <BlogDetailPage blog={routeBlog} relatedBlogs={relatedBlogs} relatedTours={relatedTours} />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
      </div>
    );
  }

  // On a fresh load there is no history state to identify a tour as a modal.
  // Render the same tour experience by itself so refresh never swaps to the
  // alternate sidebar layout or includes the homepage beneath the dialog.
  if (activeTourKey && selectedTourModal && navigationState?.modalTourKey !== activeTourKey) {
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title={selectedTourModal.seo_title || `${selectedTourModal.title} | Flavour Holidays`}
          description={selectedTourModal.meta_description || selectedTourModal.tagline || selectedTourModal.overview}
          keywords={selectedTourModal.meta_keywords || undefined}
          canonicalUrl={selectedTourModal.canonical_url || `${SITE_URL}${getTourPath(selectedTourModal)}`}
          image={selectedTourModal.cover_image || undefined}
          tour={selectedTourModal}
          faqs={selectedTourModal.faqs}
          allowIndexing={selectedTourModal.allow_indexing ?? true}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: selectedTourModal.destination_name || 'Tours', href: '/#tours' },
            { label: selectedTourModal.title, href: getTourPath(selectedTourModal) },
          ]}
        />
        <TourDetailModal
          tour={selectedTourModal}
          onClose={handleCloseTour}
          onBookNow={(tour) => handleOpenInquiry(tour)}
        />
        {inquiryModalOpen && (
          <InquiryModal
            prefillData={inquiryPrefill}
            selectedTour={inquirySelectedTour}
            onClose={() => setInquiryModalOpen(false)}
          />
        )}
      </div>
    );
  }

  if (destinationPage) {
    const destinationTours = allTours.filter((tour) => {
      return getDestinationPath({
        name: tour.destination_name,
        slug: tour.destination_slug,
      }) === destinationPage.route_path;
    });
    const destinationBlogs = allBlogs.filter((blog) =>
      `${blog.title || ''} ${blog.excerpt || ''}`.toLowerCase()
        .includes(String(destinationPage.name || '').toLowerCase().split(/\s+/)[0])
    );
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title={destinationPage.seo_title || `${destinationPage.name} Tour Packages | Flavour Holidays`}
          description={destinationPage.meta_description || destinationPage.description}
          canonicalUrl={destinationPage.canonical_url || `${SITE_URL}${destinationPage.route_path}`}
          image={destinationPage.cover_image || undefined}
          allowIndexing={(destinationPage.allow_indexing ?? true) && destinationTours.length > 0}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: destinationPage.name, href: destinationPage.route_path },
          ]}
        />
        <Navbar destinations={destinations} onScrollTo={handleScrollTo} onSelectDestination={handleSelectDestination} />
        <DestinationHubPage
          destination={destinationPage}
          tours={destinationTours}
          blogs={destinationBlogs}
          destinations={destinationRecords}
          onPlanTrip={() => navigate('/customize-trip/')}
        />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
      </div>
    );
  }

  if (travelIntentPage) {
    const content = getTravelIntentContent(travelIntentPage, allTours, allBlogs);
    const hasIndexableContent = [
      ...content.tours,
      ...content.blogs,
    ].some((record) => record.allow_indexing !== false);
    return (
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <SEO
          title={travelIntentPage.title}
          description={travelIntentPage.description}
          canonicalUrl={`${SITE_URL}${travelIntentPage.path}`}
          allowIndexing={hasIndexableContent}
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: travelIntentPage.heading, href: travelIntentPage.path },
          ]}
        />
        <Navbar destinations={destinations} onScrollTo={handleScrollTo} onSelectDestination={handleSelectDestination} />
        <TravelIntentPage
          page={travelIntentPage}
          tours={content.tours}
          blogs={content.blogs}
          onPlanTrip={() => navigate('/customize-trip/')}
        />
        <Footer onScrollTo={handleScrollTo} onOpenInquiry={() => handleOpenInquiry()} />
      </div>
    );
  }

  if (activeTourKey && !selectedTourModal && toursLoading) {
    return <div className="min-h-screen bg-white" role="status" aria-live="polite">Loading tour details…</div>;
  }

  if (routePath !== '/' && !showTourModal && !showBlogModal) {
    return <NotFoundRoute />;
  }

  const activeTourBreadcrumbs = showTourModal && selectedTourModal
    ? [
        { label: 'Home', href: '/' },
        ...(selectedTourModal.destination_name
          ? [
              {
                label: selectedTourModal.destination_name,
                href: getDestinationPath({ name: selectedTourModal.destination_name }) || '/#tours',
              },
            ]
          : []),
        { label: selectedTourModal.title, href: getTourPath(selectedTourModal) },
      ]
    : null;

  const activeBlogBreadcrumbs = showBlogModal && activeBlogNote
    ? [
        { label: 'Home', href: '/' },
        { label: 'Travel Notes', href: '/#blogs' },
        { label: activeBlogNote.title, href: `/blog/${activeBlogNote.slug}/` },
      ]
    : null;

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <SEO
        title={showBlogModal && activeBlogNote
          ? (activeBlogNote.seo_title || `${activeBlogNote.title} | Flavour Holidays`)
          : showTourModal && selectedTourModal
            ? (selectedTourModal.seo_title || `${selectedTourModal.title} | Flavour Holidays`)
            : undefined}
        description={showBlogModal && activeBlogNote
          ? (activeBlogNote.meta_description || activeBlogNote.excerpt)
          : showTourModal && selectedTourModal
            ? (selectedTourModal.meta_description || selectedTourModal.tagline || selectedTourModal.overview)
            : undefined}
        keywords={showBlogModal && activeBlogNote
          ? (activeBlogNote.meta_keywords || undefined)
          : showTourModal && selectedTourModal
            ? (selectedTourModal.meta_keywords || `${selectedTourModal.title}, ${selectedTourModal.destination_name || ''}, Kashmir tour packages, Flavour Holidays`)
            : undefined}
        canonicalUrl={showBlogModal && activeBlogNote
          ? (activeBlogNote.canonical_url || `${SITE_URL}/blog/${activeBlogNote.slug}/`)
          : showTourModal && selectedTourModal
            ? (selectedTourModal.canonical_url || `${SITE_URL}${getTourPath(selectedTourModal)}`)
            : undefined}
        image={showBlogModal && activeBlogNote
          ? (activeBlogNote.cover_image || undefined)
          : showTourModal && selectedTourModal
            ? (selectedTourModal.cover_image || undefined)
            : undefined}
        type={showBlogModal && activeBlogNote ? 'article' : 'website'}
        article={showBlogModal ? activeBlogNote : null}
        tour={showTourModal ? selectedTourModal : null}
        faqs={showTourModal ? selectedTourModal?.faqs : (!showBlogModal ? faqs : null)}
        breadcrumbs={activeBlogBreadcrumbs || activeTourBreadcrumbs}
        allowIndexing={
          showBlogModal && activeBlogNote
            ? (activeBlogNote.allow_indexing ?? true)
            : showTourModal && selectedTourModal
              ? (selectedTourModal.allow_indexing ?? true)
              : true
        }
      />

      <Navbar
        destinations={destinations}
        onOpenInquiry={() => handleOpenInquiry()}
        onScrollTo={handleScrollTo}
        onSelectDestination={handleSelectDestination}
      />

      <Hero
        tours={allTours}
        toursLoading={toursLoading}
        toursError={toursError}
        onBookingSearch={handleBookingSearch}
        bookingSearchLoading={bookingSearchLoading}
        bookingSearchError={bookingSearchError}
      />

      <TourExplorer
        tours={tours}
        featuredTour={featuredTour}
        selectedFilter={tourFilter}
        onFilterChange={setTourFilter}
        onSelectTour={handleSelectTour}
        searchSummary={bookingSearchSummary}
        hasActiveSearch={hasActiveSearch}
        toursLoading={toursLoading}
        onClearSearch={clearBookingSearch}
      />

      <TripBuilder
        onOpenInquiryWithCustom={handleOpenInquiryWithCustom}
      />

      <TourBlog
        blogs={blogs}
        onSelectTourBySlug={handleSelectTourBySlug}
        activeNote={activeBlogNote}
        onOpenNote={handleOpenBlog}
        onCloseNote={handleCloseBlog}
      />

      <VehiclesShowcase
        vehicles={vehicles}
        onOpenInquiry={handleOpenInquiry}
      />

      <FAQSection faqs={faqs} />

      <Testimonials testimonials={initialData?.testimonials || []} />

      <Footer
        onScrollTo={handleScrollTo}
        onOpenInquiry={() => handleOpenInquiry()}
      />

      {showTourModal && selectedTourModal && (
        <TourDetailModal
          tour={selectedTourModal}
          onClose={handleCloseTour}
          onBookNow={(tour) => handleOpenInquiry(tour)}
        />
      )}

      {inquiryModalOpen && (
        <InquiryModal
          prefillData={inquiryPrefill}
          selectedTour={inquirySelectedTour}
          onClose={() => setInquiryModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
