const textFor = (record = {}) => [
  record.title,
  record.slug,
  record.destination_name,
  record.name,
  record.tagline,
  record.overview,
  record.excerpt,
  record.content,
  ...(Array.isArray(record.highlights) ? record.highlights : []),
  ...(Array.isArray(record.checkpoints)
    ? record.checkpoints.flatMap((checkpoint) => [
        checkpoint.title,
        checkpoint.location_name,
        checkpoint.description,
      ])
    : []),
].filter(Boolean).join(' ').toLowerCase();

const DESTINATION_ROUTE_RULES = [
  { pattern: /kashmir/i, path: '/kashmir-tour-packages/' },
  { pattern: /ladakh|leh/i, path: '/ladakh-tour-packages/' },
  { pattern: /kargil/i, path: '/kargil-tour-packages/' },
  { pattern: /zanskar/i, path: '/zanskar-tour-packages/' },
];

export const getDestinationPath = (destination) => {
  const value = typeof destination === 'string'
    ? destination
    : `${destination?.name || ''} ${destination?.slug || ''}`;
  const rule = DESTINATION_ROUTE_RULES.find(({ pattern }) => pattern.test(value));
  if (!rule) return null;

  const canonicalUrl = typeof destination === 'object' ? destination?.canonical_url : '';
  if (canonicalUrl) {
    try {
      return new URL(canonicalUrl, 'https://www.flavourholidays.com').pathname;
    } catch {
      return rule.path;
    }
  }
  return rule.path;
};

export const DESTINATION_ROUTE_ALIASES = [
  { path: '/destinations/kashmir/', destinationPattern: /kashmir/i },
  { path: '/destinations/ladakh/', destinationPattern: /ladakh|leh/i },
  { path: '/destinations/kargil/', destinationPattern: /kargil/i },
];

export const TRAVEL_INTENT_PAGES = [
  {
    path: '/kashmir-honeymoon-packages/',
    title: 'Kashmir Honeymoon Packages | Flavour Holidays',
    description: 'Compare published Kashmir honeymoon routes, travel notes and trip details with local planning from Flavour Holidays.',
    heading: 'Kashmir honeymoon packages',
    intro: 'Explore the published Kashmir routes and travel notes that specifically mention honeymoon or romantic travel. Review each package’s listed duration, stops and pricing, then ask our Srinagar team about a plan for your dates.',
    tourPattern: /honeymoon|romantic/i,
    blogPattern: /honeymoon|romantic/i,
  },
  {
    path: '/kashmir-family-trips/',
    title: 'Kashmir Family Trips | Flavour Holidays',
    description: 'Explore Kashmir itineraries and travel guides that mention family travel, with route details from Flavour Holidays.',
    heading: 'Kashmir family trips',
    intro: 'Compare the published Kashmir packages and travel notes that refer to family holidays. Check the actual route, duration and inclusions on each package page before requesting a personalized plan.',
    tourPattern: /family/i,
    blogPattern: /family/i,
  },
  {
    path: '/ladakh-bike-trips/',
    title: 'Ladakh Bike Trips | Flavour Holidays',
    description: 'Review the published Zanskar bike expedition and related Ladakh travel notes from Flavour Holidays.',
    heading: 'Ladakh bike trips',
    intro: 'The current published catalog includes a Zanskar Valley bike expedition. Review its listed route and duration, and contact our team to confirm trip details for your travel dates.',
    tourPattern: /bike|motorcycle/i,
    blogPattern: /bike|motorcycle/i,
    regionPattern: /ladakh|zanskar|leh/i,
  },
  {
    path: '/great-lakes-trekking/',
    title: 'Great Lakes Trekking | Flavour Holidays',
    description: 'Ask Flavour Holidays about planning a Great Lakes trek and confirm route details with the local team.',
    heading: 'Great Lakes trekking',
    intro: 'There is no Great Lakes trek in the currently published tour catalog. Share your preferred dates and requirements with our team to discuss whether a suitable trip can be planned.',
    tourPattern: /great lakes/i,
    blogPattern: /great lakes/i,
  },
  {
    path: '/kargil-adventures/',
    title: 'Kargil Adventures | Flavour Holidays',
    description: 'Explore published itineraries and travel notes that include Kargil, Drass or Suru Valley.',
    heading: 'Kargil adventures',
    intro: 'Browse the published routes and travel notes that mention Kargil and nearby parts of the journey. Package pages list the stops and details currently available from Flavour Holidays.',
    tourPattern: /kargil|suru valley|drass/i,
    blogPattern: /kargil|suru valley|drass/i,
  },
];

export const getTravelIntentContent = (page, tours = [], blogs = []) => {
  const matches = (record, pattern) => {
    if (!pattern || !pattern.test(textFor(record))) return false;
    return !page.regionPattern || page.regionPattern.test(textFor(record));
  };
  return {
    tours: tours.filter((tour) => matches(tour, page.tourPattern)),
    blogs: blogs.filter((blog) => matches(blog, page.blogPattern)),
  };
};

export const getDestinationKind = (destination) => {
  const path = getDestinationPath(destination);
  if (path === '/kashmir-tour-packages/') return 'kashmir';
  if (path === '/ladakh-tour-packages/') return 'ladakh';
  if (path === '/kargil-tour-packages/') return 'kargil';
  if (path === '/zanskar-tour-packages/') return 'zanskar';
  return null;
};

export const getDestinationRecordsForTours = (tours = [], destinations = []) => {
  const records = destinations.map((destination) => ({
    ...destination,
    route_path: getDestinationPath(destination),
  })).filter((destination) => destination.route_path);

  const represented = new Set(records.map((destination) => getDestinationKind(destination)));
  if (!represented.has('kargil')) {
    const kargilTours = tours.filter((tour) => /kargil|suru valley|drass/i.test(textFor(tour)));
    if (kargilTours.length) {
      records.push({
        name: 'Kargil',
        slug: 'kargil',
        route_path: '/kargil-tour-packages/',
        description: kargilTours.map((tour) => tour.overview).filter(Boolean).join(' '),
        cover_image: kargilTours.find((tour) => tour.cover_image)?.cover_image || '',
        best_time: '',
        altitude_range: '',
        derived_from_tours: true,
      });
    }
  }

  return records;
};