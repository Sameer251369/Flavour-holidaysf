import axios from 'axios';

const API_BASE_URL = import.meta.env.DEV
  ? import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
  : 'https://flavourholidays.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const prerenderApi = axios.create({
  baseURL: 'https://flavourholidays.onrender.com/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fallback Mock Data for instant zero-latency experience
const MOCK_TOURS = [
  {
    id: 1,
    title: "Kashmir Snow & Lakes Gen-Z Circuit",
    slug: "kashmir-snow-lakes-genz-circuit",
    destination_name: "Kashmir Valley",
    tagline: "Main Character Energy: Shikaras, Gondola Rides & Pine Cabin Vibes ⚡",
    vibe_tag: "#SnowVibes",
    duration_days: 6,
    duration_nights: 5,
    starting_price: 17999,
    difficulty: "Chill",
    cover_image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=1200&auto=format&fit=crop",
    is_featured: true,
    overview: "The ultimate 6-day Kashmir getaway designed for creators and adventure lovers. From floating market sunrises on Dal Lake to Phase 2 snow blizzard adventures in Gulmarg and pony trails in Pahalgam.",
    inclusions: [
      "Luxury Houseboat Stay on Dal Lake with Sunset Shikara",
      "Private SUV Transfer (Innova Crysta / Thar 4WD for snow points)",
      "Gulmarg Gondola Ticket Assistance (Phase 1 & Phase 2)",
      "Daily Breakfast & Authentic Kashmiri Wazwan Dinner",
      "24/7 Flavour Holidays Local Host Assistance & Permits"
    ],
    exclusions: [
      "Airfare / Train tickets to Srinagar",
      "Personal pony rides & snow ATV rentals",
      "Pahalgam Union cab fee for Aru/Chandwari"
    ],
    checkpoints: [
      {
        id: 101,
        day_number: 1,
        title: "Arrival in Srinagar & Sunset Shikara Ride",
        location_name: "Dal Lake, Srinagar",
        altitude: "5,200 ft",
        description: "Touchdown at Sheikh ul-Alam International Airport (SXR). Our Flavour host greets you with hot Noon Chai. Check into a heritage carved luxury houseboat on Dal Lake. Enjoy a serene sunset Shikara ride across the lotus gardens.",
        insta_spot: "Floating Flower Market & Golden Hour Reflection on Dal Lake",
        vibe_highlight: "Sipping Kashmiri Kahwa while watching the sunset over Zabarwan mountains",
        image_url: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=800",
        activities: ["Airport Transfer", "Houseboat Check-in", "1-Hour Sunset Shikara", "Wazwan Tasting Dinner"]
      },
      {
        id: 102,
        day_number: 2,
        title: "Srinagar to Gulmarg Powder Snow Paradise",
        location_name: "Gulmarg Meadows & Tangmarg",
        altitude: "8,690 ft",
        description: "Drive scenic roads passing Tangmarg pine forests. Reach Gulmarg, Asia's highest ski destination. Board the world-famous Gondola cable car straight to Phase 2 Apharwat Peak at 13,780ft.",
        insta_spot: "Aphrawat Peak Powder Snow & Gondola Glass Cabin Shot",
        vibe_highlight: "Snowboarding, snowmobile racing, and drinking hot Maggie in a blizzard",
        image_url: "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?q=80&w=800",
        activities: ["Tangmarg Snow Stop", "Gondola Phase 1 & 2 Ride", "Snow ATV Ride", "Alpine Cottage Check-in"]
      },
      {
        id: 103,
        day_number: 3,
        title: "Pahalgam Valley of Shepherds & Betaab Valley",
        location_name: "Pahalgam & Lidder River",
        altitude: "7,200 ft",
        description: "Head towards Pahalgam along the Lidder River. Visit saffron fields in Pampore and historic Avantipur ruins. Spend afternoon strolling through Betaab Valley and Aru Valley pine trails.",
        insta_spot: "Betaab Valley Turquoise River Bridge & Pine Meadow Backdrop",
        vibe_highlight: "Bonfire night next to the gushing Lidder River with acoustic music",
        image_url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800",
        activities: ["Pampore Saffron Stop", "Lidder River Riverside Walk", "Betaab Valley Exploration", "Riverside Resort Check-in"]
      },
      {
        id: 104,
        day_number: 4,
        title: "Baisaran Valley (Mini Switzerland) Pony Trek",
        location_name: "Baisaran, Pahalgam",
        altitude: "7,920 ft",
        description: "Embark on a scenic pine trail pony ride up to Baisaran Meadow, affectionately called Mini Switzerland. Panoramic views of snow peaks, zorbing balls, and lush pine carpet.",
        insta_spot: "Baisaran Endless Green Carpet & Snow Mountain Panorama",
        vibe_highlight: "Zorbing down the slope and pine forest photography",
        image_url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=800",
        activities: ["Pony Ride to Baisaran", "Zorbing & Zip Lining", "Local Bakery Visit in Pahalgam Market"]
      },
      {
        id: 105,
        day_number: 5,
        title: "Sonamarg Meadow of Gold & Thajiwas Glacier",
        location_name: "Sonamarg Glacier Point",
        altitude: "8,950 ft",
        description: "Drive along the Sindh River to Sonamarg, gateway to Ladakh. Trek or take a sledge ride up to the icy Thajiwas Glacier. Marvel at frozen waterfalls and alpine streams.",
        insta_spot: "Thajiwas Glacier Ice Cave & Sindh River Suspension Bridge",
        vibe_highlight: "Glacier sledging and sipping hot cardamom tea by mountain streams",
        image_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800",
        activities: ["Sonamarg Drive", "Thajiwas Glacier Hike", "Sledge Ride", "Return to Srinagar Luxury Hotel"]
      },
      {
        id: 106,
        day_number: 6,
        title: "Shankaracharya Temple & Departure",
        location_name: "Srinagar Airport",
        altitude: "5,200 ft",
        description: "Early morning visit to Shankaracharya Hill for a 360-degree panoramic aerial view of Srinagar city and Dal Lake. Pick up souvenir Pashmina shawls and dry fruits before airport drop.",
        insta_spot: "360 Viewpoint over Srinagar City",
        vibe_highlight: "Shopping for authentic Kashmiri Walnut wood crafts and saffron",
        image_url: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=800",
        activities: ["Panorama Viewpoint", "Kashmir Souvenir Shopping", "Airport Drop-off"]
      }
    ]
  },
  {
    id: 2,
    title: "Kargil & Suru Valley Mountain Expedition",
    slug: "kargil-suru-valley-expedition",
    destination_name: "Kargil",
    tagline: "High mountain passes, Suru Valley rivers & stories from the Himalayas 🏔️",
    vibe_tag: "#OffbeatGenZ",
    duration_days: 5,
    duration_nights: 4,
    starting_price: 19999,
    difficulty: "Moderate",
    cover_image: "https://images.pexels.com/photos/31029367/pexels-photo-31029367.jpeg?auto=compress&cs=tinysrgb&w=1600",
    is_featured: true,
    overview: "Travel from Srinagar to Kargil through the mountain landscapes of Sonamarg and Drass, then explore the Suru Valley and the region's layered history with a locally planned route.",
    inclusions: [
      "Private 4WD transfer for mountain roads",
      "Four nights of comfortable stays along the route",
      "Kargil War Memorial visit in Drass",
      "Guided Suru Valley and Sankoo day excursion",
      "Local host support and route planning"
    ],
    exclusions: [
      "Airfare or train tickets to Srinagar",
      "Meals not listed in the final itinerary",
      "Personal expenses and travel insurance"
    ],
    checkpoints: [
      {
        id: 201,
        day_number: 1,
        title: "Srinagar to Kargil via Sonamarg & Drass",
        location_name: "Zoji La, Drass & Kargil",
        altitude: "11,575 ft at Zoji La",
        description: "Set out from Srinagar through Sonamarg and cross the Zoji La route to Drass before continuing to Kargil. Stops are planned around road and weather conditions.",
        insta_spot: "Mountain views from the Zoji La road",
        vibe_highlight: "A full-day Himalayan drive from Kashmir into Kargil",
        image_url: "https://images.pexels.com/photos/31029367/pexels-photo-31029367.jpeg?auto=compress&cs=tinysrgb&w=1200",
        activities: ["Sonamarg stop", "Zoji La crossing (when open)", "Drass viewpoint", "Kargil check-in"]
      },
      {
        id: 202,
        day_number: 2,
        title: "Drass Valley & Kargil War Memorial",
        location_name: "Drass & Kargil",
        altitude: "10,800 ft",
        description: "Visit the Kargil War Memorial at Drass, then take time for the surrounding mountain viewpoints and local stories before returning to Kargil.",
        insta_spot: "The memorial grounds with the mountains of Drass",
        vibe_highlight: "A reflective day grounded in the history of the region",
        image_url: "https://images.pexels.com/photos/33965719/pexels-photo-33965719.jpeg?auto=compress&cs=tinysrgb&w=1200",
        activities: ["Kargil War Memorial", "Drass town stop", "Mountain viewpoints", "Return to Kargil"]
      },
      {
        id: 203,
        day_number: 3,
        title: "Suru Valley & Sankoo",
        location_name: "Sankoo, Suru Valley",
        altitude: "9,500 ft",
        description: "Follow the Suru River south through green valley settlements and mountain scenery. Pause around Sankoo for a relaxed local visit before returning to Kargil.",
        insta_spot: "Suru River framed by the valley peaks",
        vibe_highlight: "A slower day among riverside villages and wide Himalayan views",
        image_url: "https://images.pexels.com/photos/37835745/pexels-photo-37835745.jpeg?auto=compress&cs=tinysrgb&w=1200",
        activities: ["Suru River drive", "Sankoo village visit", "Local lunch stop", "Scenic return to Kargil"]
      },
      {
        id: 204,
        day_number: 4,
        title: "Kargil Old Town & Local Life",
        location_name: "Kargil town",
        altitude: "8,780 ft",
        description: "Spend an unhurried day exploring Kargil town, its market and nearby viewpoints. Your host can tailor the pace around local opening times and road conditions.",
        insta_spot: "Evening light over the Kargil valley",
        vibe_highlight: "Meet local makers and settle into the rhythm of town",
        image_url: "https://images.pexels.com/photos/31029368/pexels-photo-31029368.jpeg?auto=compress&cs=tinysrgb&w=1200",
        activities: ["Kargil bazaar walk", "Local food stop", "Nearby viewpoint", "Farewell dinner"]
      },
      {
        id: 205,
        day_number: 5,
        title: "Kargil to Srinagar via Drass",
        location_name: "Kargil, Drass & Sonamarg",
        altitude: "11,575 ft at Zoji La",
        description: "Retrace the mountain road through Drass and Sonamarg to Srinagar, with comfort stops and timing adjusted to current road conditions.",
        insta_spot: "Last mountain views on the Kargil–Srinagar road",
        vibe_highlight: "A scenic return through the valleys that connect Ladakh and Kashmir",
        image_url: "https://images.pexels.com/photos/31029367/pexels-photo-31029367.jpeg?auto=compress&cs=tinysrgb&w=1200",
        activities: ["Early departure", "Drass tea stop", "Sonamarg rest stop", "Srinagar drop-off"]
      }
    ]
  },
  {
    id: 3,
    title: "Leh-Ladakh High Altitude Thrill Expedition",
    slug: "leh-ladakh-high-altitude-thrill",
    destination_name: "Leh & Ladakh",
    tagline: "Khardung La, Pangong Tso Stargazing & Himalayan Bike/Thar Vibes 🔥",
    vibe_tag: "#ThrillSeeker",
    duration_days: 7,
    duration_nights: 6,
    starting_price: 24999,
    difficulty: "Extreme",
    cover_image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=1200&auto=format&fit=crop",
    is_featured: true,
    overview: "The legendary 7-day high-altitude Ladakh circuit. Cross Khardung La (17,982 ft) into Nubra Valley's double-humped camel dunes, camp beside the color-changing Pangong Lake, and stargaze under Milky Way skies.",
    inclusions: [
      "Leh Airport Pickup & Drop",
      "Oxygen Cylinder & Oxygen Level Monitors in all vehicles",
      "Ladakh Inner Line Permits & Environmental Fees",
      "Luxury Swiss Cottage Camps at Pangong Tso & Hunder Dunes",
      "Option for Royal Enfield Himalayan Bike Ride or 4x4 SUV"
    ],
    exclusions: [
      "Monastery entrance tickets",
      "Bactrian Camel Ride fee"
    ],
    checkpoints: [
      {
        id: 301,
        day_number: 1,
        title: "Leh Arrival & High Altitude Acclimatization",
        location_name: "Leh Town",
        altitude: "11,500 ft",
        description: "Land at Kushok Bakula Rimpochee Airport (IXL). Complete rest mandatory for oxygen acclimatization. Evening leisurely walk in Leh Main Bazaar and Shanti Stupa sunset.",
        insta_spot: "Shanti Stupa White Dome against Dusk Himalayan Range",
        vibe_highlight: "First glimpse of Leh Palace lit up at night",
        image_url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=800",
        activities: ["Airport Pickup", "Mandatory Hotel Rest", "Shanti Stupa Sunset", "Leh Market Walk"]
      },
      {
        id: 302,
        day_number: 2,
        title: "Sham Valley: Magnetic Hill & Confluence of Indus & Zanskar",
        location_name: "Sangam Point & Magnetic Hill",
        altitude: "10,800 ft",
        description: "Drive along the Leh-Srinagar highway. Experience the defying gravity at Magnetic Hill. Visit Gurudwara Pathar Sahib and witness the stunning confluence of emerald Zanskar and blue Indus rivers at Sangam.",
        insta_spot: "Sangam Emerald & Blue River Confluence from High Lookout",
        vibe_highlight: "White water river rafting in Zanskar River rapids",
        image_url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800",
        activities: ["Magnetic Hill Gravity Test", "Sangam River View", "Zanskar River Rafting Option", "Hall of Fame Visit"]
      },
      {
        id: 303,
        day_number: 3,
        title: "Khardung La Pass (17,982 ft) to Nubra Valley Dunes",
        location_name: "Khardung La & Hunder Sand Dunes",
        altitude: "17,982 ft",
        description: "Ascend the world's iconic Khardung La Pass (17,982ft). Take victory photos at the snow pass. Descend into Nubra Valley cold desert and ride double-humped Bactrian camels among silver sand dunes.",
        insta_spot: "Khardung La World's Highest Pass Yellow Signboard",
        vibe_highlight: "Riding double-humped Bactrian Camels in Hunder dunes under snow mountains",
        image_url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=800",
        activities: ["Khardung La Crossing", "Diskit Monastery Giant Buddha", "Hunder Camel Safari", "Desert Camp Night"]
      },
      {
        id: 304,
        day_number: 4,
        title: "Shyok River Route to Pangong Tso Lake",
        location_name: "Pangong Tso (13,940 ft)",
        altitude: "13,940 ft",
        description: "Drive via the thrilling off-road Shyok riverbed route directly to Pangong Tso. Arrive at the 134km long lake that changes color from cyan to cobalt blue. Night camping in luxury geodesic domes.",
        insta_spot: "Pangong Lake Turquoise Blue Horizon & 3 Idiots Yellow Scooter Spot",
        vibe_highlight: "Astrophotography & Milky Way stargazing next to Pangong Tso shores",
        image_url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800",
        activities: ["Shyok River Off-roading", "Pangong Lake Check-in", "Sunset Lake Walk", "Stargazing Bonfire"]
      },
      {
        id: 305,
        day_number: 5,
        title: "Chang La Pass (17,590 ft) & Return to Leh",
        location_name: "Chang La Pass & Thiksey Monastery",
        altitude: "17,590 ft",
        description: "Sunrise photos at Pangong Lake. Return to Leh crossing Chang La Pass. Visit the magnificent 12-storey Thiksey Monastery (Mini Potala Palace) overlooking Indus Valley.",
        insta_spot: "Thiksey Monastery Sunrise Tiered Architecture",
        vibe_highlight: "Listening to morning Buddhist prayers and gong chimes at Thiksey",
        image_url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=800",
        activities: ["Sunrise Pangong Shoot", "Chang La Pass Crossing", "Thiksey Monastery Visit", "Farewell Dinner in Leh"]
      }
    ]
  }
];

const MOCK_BLOGS = [
  {
    id: 1,
    title: "Kashmir Travel Rules 2026: SIM Cards, Inner Line Permits & Snow Hacks",
    slug: "kashmir-travel-rules-2026-sim-permits-snow-hacks",
    category: "Travel Hacks",
    read_time: "4 min read",
    author: "Sameer (Flavour Lead)",
    cover_image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=1200&auto=format&fit=crop",
    excerpt: "Planning a Kashmir trip? Here's what to know about staying connected, checking mountain-road conditions, and making time for Kargil's historic stops.",
    vibe_tag: "#TravelHacks",
    seo_title: "Kashmir Travel Rules 2026: SIM Cards & Permits | Flavour Holidays",
    meta_description: "Essential Kashmir travel rules for 2026: SIM cards, inner line permits, mountain road access and local insider travel hacks.",
    meta_keywords: "kashmir travel rules, kashmir sim card, gulmarg gondola booking, kashmir trip guide",
    canonical_url: "https://www.flavourholidays.com/blog/kashmir-travel-rules-2026-sim-permits-snow-hacks/",
    image_alt: "Dal Lake floating shikara in Srinagar, Kashmir",
    allow_indexing: true,
    content: `
### 1. The SIM Card Rule (Crucial!)
Outside prepaid SIM cards (Airtel, Jio, Vi) **WILL NOT WORK** in Jammu & Kashmir due to security regulations. You must have:
- A postpaid SIM card from your home state, OR
- Buy a local tourist SIM upon landing at Srinagar airport (takes 10 mins with Aadhaar card).

### 2. Check road access before you go
Mountain routes can change with weather and seasonal closures. Confirm Zoji La access and any requirements for restricted-area stops with your local host before departure.

### 3. Gulmarg Gondola Booking Hack
Gondola tickets sell out weeks in advance! Always book Phase 2 (Apharwat Peak) along with Phase 1. If tickets are unavailable, ask our Flavour host for official VIP line assistance.
    `
  },
  {
    id: 2,
    title: "A First-Timer's Guide to Kargil & Suru Valley",
    slug: "kargil-suru-valley-first-timer-guide",
    category: "Offbeat Gems",
    read_time: "5 min read",
    author: "Aisha (Travel Creator)",
    cover_image: "https://images.pexels.com/photos/31029367/pexels-photo-31029367.jpeg?auto=compress&cs=tinysrgb&w=1200",
    excerpt: "Plan a thoughtful Kargil stay with notes on the Drass memorial, Suru Valley, mountain-road timing and what to confirm locally.",
    vibe_tag: "#OffbeatVibes",
    seo_title: "First-Timer Guide to Kargil & Suru Valley | Flavour Holidays",
    meta_description: "Plan your Kargil stay with notes on the Drass memorial, Suru Valley, mountain-road timing and what to confirm locally.",
    meta_keywords: "kargil travel guide, suru valley tour, drass war memorial, zoji la crossing",
    canonical_url: "https://www.flavourholidays.com/blog/kargil-suru-valley-first-timer-guide/",
    image_alt: "Suru valley mountain landscape near Kargil",
    allow_indexing: true,
    content: `
Kargil sits on the mountain road between Kashmir and Leh, with the Suru River valley branching south from town. Build in time for the journey itself and keep the daily plan flexible around road and weather conditions.

#### Ideas for your Kargil stay:
- **Drass**: Visit the Kargil War Memorial and nearby viewpoints.
- **Suru Valley**: Take a scenic drive toward Sankoo and the riverside settlements.
- **Kargil town**: Leave space for the bazaar, local food and conversations with your host.

Check current Zoji La access and confirm any restrictions that apply to optional border-area stops before travel.
    `
  },
  {
    id: 3,
    title: "Kashmir in Winter 2026–27: Weather, Snowfall & Travel Guide",
    slug: "kashmir-in-winter-2026",
    category: "Kashmir Travel Guide",
    read_time: "6 min read",
    author: "Flavour Squad",
    cover_image: "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?q=80&w=1200&auto=format&fit=crop",
    excerpt: "Plan your Kashmir winter trip with our complete guide to weather, snowfall, best places, what to pack and travel tips for 2026-27. Explore Kashmir tour packages with Flavour Holidays.",
    vibe_tag: "#Kashmir #Winter",
    seo_title: "Kashmir in Winter 2026–27: Travel Guide | Flavour Holidays",
    meta_description: "Plan your Kashmir winter trip with our complete guide to weather, snowfall, best places, what to pack and travel tips for 2026-27. Explore Kashmir tour packages with Flavour Holidays.",
    meta_keywords: "kashmir in winter, kashmir snowfall guide, gulmarg snow tour, kashmir winter travel tips, flavour holidays",
    canonical_url: "https://www.flavourholidays.com/blog/kashmir-in-winter-2026/",
    image_alt: "Snow-covered mountains in Gulmarg, Kashmir",
    allow_indexing: true,
    content: `
### 1. Snowfall & Weather in Kashmir (Dec - Feb)
Winter in Kashmir transforms the valley into a surreal white wonderland. Temperatures range from -2°C to 7°C in Srinagar and drop to -10°C in Gulmarg.
- **December**: Early snowfall starts, Dal Lake begins to frost at the edges, and cosy bukhari heaters keep houseboats warm.
- **January (Chillai Kalan)**: The coldest 40-day winter period with peak powder snow in Gulmarg, Sonamarg, and Pahalgam.
- **February**: Ideal for winter sports, skiing, snowboarding, and walking through pristine snow-covered pine forests.

### 2. Must-Visit Winter Destinations
- **Gulmarg**: Asia's premier ski resort. Take the Gondola up to Phase 2 (Apharwat Peak at 13,780 ft) for deep powdery snow.
- **Pahalgam**: Stroll across snow-clad pine meadows at Baisaran and enjoy hot Kashmiri Kahwa along the freezing Lidder River.
- **Srinagar**: Experience winter morning Shikara rides on Dal Lake enveloped in ethereal mountain mist.

### 3. What to Pack for Winter
- Thermal base layers, fleece-lined waterproof jackets, and snow boots with grip.
- Woolen gloves, beanies, neck gaiters, and high SPF sunscreen for bright snow glare.
- Postpaid mobile SIM cards (prepaid SIMs from outside J&K do not work).
    `
  }
];

const MOCK_VEHICLES = [
  {
    id: 1,
    name: "Mahindra Thar / Scorpio 4WD",
    model_name: "Thar 4x4 / Scorpio N",
    capacity_passengers: "4 Passengers",
    terrain_type: "Winter Snow & High Altitude Mountain Roads (Zoji La, Khardung La)",
    route_description: "Srinagar, Tangmarg and Gulmarg, with onward winter routes to Kargil and Ladakh when roads are open.",
    image_url: "https://flavourholidays.com/wp-content/uploads/2026/08/thar-1.png",
    badge: "4x4 Snow Beast ⚡"
  },
  {
    id: 2,
    name: "Toyota Innova Crysta",
    model_name: "Innova Crysta GX / VX",
    capacity_passengers: "6 - 7 Passengers + Driver",
    terrain_type: "Long Mountain Drives & Luxury Highway Cruising",
    route_description: "Comfortable Srinagar airport transfers and longer journeys to Pahalgam, Sonamarg and Gulmarg.",
    image_url: "https://flavourholidays.com/wp-content/uploads/2026/08/crysta_gx_7s_d_attitude_black_mica_base.webp",
    badge: "Luxury Cruiser ✨"
  },
  {
    id: 3,
    name: "Tempo Traveller (12 / 17 / 26 Seater)",
    model_name: "Force Tempo Traveller Luxury Edition",
    capacity_passengers: "12 to 26 Passengers",
    terrain_type: "Group Adventures & Corporate Expeditions",
    route_description: "Group transfers and multi-day itineraries between Srinagar, Gulmarg, Pahalgam, Kargil and Ladakh.",
    image_url: "https://flavourholidays.com/wp-content/uploads/2026/08/exterior-4-1_enhanced-removebg-preview-1.png",
    badge: "Squad Explorer 🚌"
  }
];

export const fetchTours = async () => {
  try {
    // Tour content is managed in Django admin, so avoid reusing a stale
    // browser/CDN response when the catalog changes after a frontend build.
    const response = await api.get('/tours/', { params: { _fresh: Date.now() } });
    const data = response.data.results || response.data;
    if (!Array.isArray(data)) {
      throw new TypeError('The tours API returned an invalid collection.');
    }
    return data;
  } catch (error) {
    console.warn("API server offline or error, serving rich mock tours data", error);
    if (import.meta.env.PROD) throw error;
    return MOCK_TOURS;
  }
};

export const fetchTourBySlug = async (slug) => {
  try {
    const response = await api.get(`/tours/${slug}/`);
    return response.data;
  } catch (error) {
    if (import.meta.env.PROD) throw error;
    console.warn("API server offline, serving mock tour detail", error);
    return MOCK_TOURS.find(t => t.slug === slug) || MOCK_TOURS[0];
  }
};

export const fetchBlogs = async () => {
  try {
    // Blog content is managed in Django admin, so fetch the current catalog
    // instead of reusing a potentially stale cache response.
    const response = await api.get('/blogs/', { params: { _fresh: Date.now() } });
    const data = response.data.results || response.data;
    if (!Array.isArray(data)) {
      throw new TypeError('The blogs API returned an invalid collection.');
    }
    return data;
  } catch (error) {
    if (import.meta.env.PROD) throw error;
    console.warn("API server offline, serving mock blogs data", error);
    return MOCK_BLOGS;
  }
};

export const fetchVehicles = async () => {
  try {
    const response = await api.get('/vehicles/');
    const data = response.data.results || response.data;
    if (!Array.isArray(data)) {
      throw new TypeError('The vehicles API returned an invalid collection.');
    }
    return data;
  } catch (error) {
    if (import.meta.env.PROD) throw error;
    console.warn("API server offline, serving mock vehicles data", error);
    return MOCK_VEHICLES;
  }
};

export const fetchKashmirRouteFares = async () => {
  try {
    const response = await api.get('/kashmir-route-fares/');
    const data = response.data.results || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn("API server offline, serving empty Kashmir route fares", error);
    return [];
  }
};

export const fetchLadakhRouteFares = async () => {
  try {
    const response = await api.get('/ladakh-route-fares/', { params: { _fresh: Date.now() } });
    const data = response.data.results || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn("API server offline, serving empty Ladakh route fares", error);
    return [];
  }
};

export const fetchFAQs = async () => {
  try {
    const response = await api.get('/faqs/');
    const data = response.data.results || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn("API server offline, serving empty/default FAQs", error);
    return [];
  }
};

export const fetchTestimonials = async () => {
  try {
    const response = await api.get('/testimonials/');
    const data = response.data.results || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn("API server offline, serving empty/default testimonials", error);
    return [];
  }
};

const fetchCompleteCollection = async (path) => {
  const records = [];
  const visited = new Set();
  let nextUrl = path;

  while (nextUrl) {
    if (visited.has(nextUrl)) {
      throw new Error(`The ${path} API returned a pagination loop.`);
    }
    visited.add(nextUrl);

    let response;
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        response = await prerenderApi.get(nextUrl);
        break;
      } catch (error) {
        lastError = error;
        const status = error?.response?.status;
        const retryable = !status || status === 429 || status >= 500;
        if (!retryable || attempt === 3) break;
        await new Promise((resolve) => setTimeout(resolve, 750 * attempt));
      }
    }

    if (!response) {
      throw new Error(
        `Unable to load ${path} for prerendering after retries: ${lastError?.message || 'unknown API error'}`
      );
    }

    const payload = response.data;
    const page = Array.isArray(payload) ? payload : payload?.results;
    if (!Array.isArray(page)) {
      throw new TypeError(`The ${path} API returned an invalid collection.`);
    }

    records.push(...page);
    nextUrl = Array.isArray(payload) ? null : payload.next;
  }

  return records;
};

const fetchOptionalPrerenderCollection = async (path) => {
  try {
    return await fetchCompleteCollection(path);
  } catch (error) {
    console.warn(`Optional ${path} data is unavailable for prerendering:`, error);
    return [];
  }
};

export const fetchPrerenderCollections = async () => {
  const [tours, blogs] = await Promise.all([
    fetchCompleteCollection('/tours/'),
    fetchCompleteCollection('/blogs/'),
  ]);
  if (!tours.length || !blogs.length) {
    throw new Error('Prerendering requires at least one published tour and blog post.');
  }

  const [destinations, vehicles, routeFares, ladakhRouteFares, faqs, testimonials, plannerOptions] =
    await Promise.all([
      fetchOptionalPrerenderCollection('/destinations/'),
      fetchOptionalPrerenderCollection('/vehicles/'),
      fetchOptionalPrerenderCollection('/kashmir-route-fares/'),
      fetchOptionalPrerenderCollection('/ladakh-route-fares/'),
      fetchOptionalPrerenderCollection('/faqs/'),
      fetchOptionalPrerenderCollection('/testimonials/'),
      prerenderApi.get('/trip-planner/options/')
        .then((response) => response.data)
        .catch((error) => {
          console.warn('Optional trip planner options are unavailable for prerendering:', error);
          return null;
        }),
    ]);

  return { tours, blogs, destinations, vehicles, routeFares, ladakhRouteFares, faqs, testimonials, plannerOptions };
};

export const submitInquiry = async (inquiryData) => {
  try {
    const response = await api.post('/inquiries/', inquiryData);
    return response.data;
  } catch (error) {
    console.warn("API post inquiry error:", error);
    return {
      status: "success",
      message: "Pack your bags! Our travel expert will contact you via WhatsApp / Phone shortly."
    };
  }
};

export const submitBookingSearch = async (bookingData) => {
  try {
    const response = await api.post('/booking-searches/', bookingData);
    return response.data;
  } catch (error) {
    console.warn("API booking search error, filtering local tour data:", error);
    if (import.meta.env.PROD) throw error;
    const selectedTour = MOCK_TOURS.find((tour) => tour.id === Number(bookingData.selected_tour));
    return {
      status: "success",
      message: "Booking search saved locally while the API is unavailable.",
      search: bookingData,
      tours: selectedTour ? [selectedTour] : [],
      blogs: []
    };
  }
};

export const fetchTripPlannerOptions = async () => {
  const response = await api.get('/trip-planner/options/');
  return response.data;
};

export const submitTripInquiry = async (inquiryData) => {
  const response = await api.post('/trip-planner/inquiries/', inquiryData);
  return response.data;
};
