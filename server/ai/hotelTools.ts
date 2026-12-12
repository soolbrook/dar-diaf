import { getDb } from '../db.ts';
import {
  calculateStayQuote,
  getAlgiersToday,
  getHotelSettings,
} from '../helpers.ts';
import {
  isValidIsoDate,
  submitBookingRequest,
  submitReceptionHandover,
  verifyAndGetBookingStatus,
} from '../bookingService.ts';
import { HOTEL_INFO } from '../../src/data/hotelData.ts';

export interface AiAccommodationCard {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  viewType: string;
  shortDescription: string;
  maxGuests: number;
  beds: string;
  sizeSqm: number;
  amenities: string[];
  image: string;
  pricePerNight: number;
  currency: string;
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  totalAmount?: number;
  availableCount?: number;
  fitReason?: string;
}

export interface AiRichArtifacts {
  accommodations: AiAccommodationCard[];
  bookingSummary?: {
    roomId: string;
    roomName: string;
    categoryLabel: string;
    image: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    children: number;
    roomSubtotal: number;
    addonsSubtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    currency: string;
    availableCount: number;
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
    specialRequests?: string;
  };
  bookingConfirmation?: {
    reference: string;
    status: string;
    requiresAdminApproval: boolean;
    roomId: string;
    roomName: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    children: number;
    totalAmount: number;
    currency: string;
    guestName: string;
  };
  bookingStatus?: {
    reference: string;
    status: string;
    normalizedStatus: string;
    roomName: string;
    categoryLabel: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    children: number;
    totalAmount: number;
    currency: string;
    guestFirstName: string;
  };
  locationCard?: {
    hotelName: string;
    address: string;
    lat: number;
    lng: number;
    directionsUrl: string;
    googleMapsUrl: string;
    receptionPhone: string;
    restaurantPhone: string;
  };
  handoverCard?: {
    submitted: boolean;
    inquiryId?: number;
    receptionPhone: string;
    restaurantPhone: string;
    email: string;
  };
}

export interface ToolExecutionContext {
  ip?: string;
  artifacts: AiRichArtifacts;
}

const SUITE_PHOTO_SETS: Record<string, string[]> = {
  'ocean-horizon-king': ['/assets/aistudio/35ca0da9_0324bff4.jpg', '/assets/aistudio/b89f69a8_f5792e8f.jpg'],
  'panoramic-terrace-suite': ['/assets/aistudio/w2048h1146x0y6-01613483_91569a5c.jpg', '/assets/media/romantic-candlelit-suite.jpg'],
  'grand-diplomat-suite': ['/assets/aistudio/89b8d726_6109cc90.jpg', '/assets/aistudio/217f7897_4c599870.jpg'],
  'cliffside-spa-suite': ['/assets/media/terrace-panorama-day.jpg', '/assets/media/terrace-lounge-night.jpg'],
  'sunset-garden-deluxe': ['/assets/aistudio/5bbafb9c_8bfccd93.jpg', '/assets/aistudio/252ee65a_b91afb29.jpg'],
  'royal-horizon-penthouse': ['/assets/aistudio/07b9f2ae_873b820f.jpg', '/assets/aistudio/309689ad_338aaedf.jpg'],
  'oceanfront-pool-villa': ['/assets/aistudio/c788b4d1_90fcca10.jpg', '/assets/media/warm-oak-twin-detail.jpg'],
  'sovereign-sanctuary-villa': ['/assets/aistudio/9df8fa17_7176cce6.jpg', '/assets/media/terrace-lounge-night.jpg'],
};

function getAllActiveRooms() {
  const db = getDb();
  const settings = getHotelSettings();
  const currency = settings.currency || 'DZD';
  const rows = db
    .prepare(
      `SELECT rt.*,
        (SELECT COUNT(*) FROM rooms r WHERE r.room_type_id = rt.id AND r.is_blocked = 0 AND r.status NOT IN ('Out of Service', 'Maintenance')) as operational_rooms,
        (SELECT COUNT(*) FROM rooms r WHERE r.room_type_id = rt.id AND r.is_blocked = 0 AND r.status = 'Available') as available_now
       FROM room_types rt
       WHERE rt.is_active = 1
       ORDER BY rt.sort_order ASC, rt.base_price ASC`
    )
    .all() as any[];

  return rows.map((rt) => ({
    id: String(rt.id),
    name: String(rt.name),
    category: String(rt.category),
    categoryLabel: String(rt.category_label),
    pricePerNight: Number(rt.base_price),
    weekendPrice: rt.weekend_price ? Number(rt.weekend_price) : null,
    minStay: Number(rt.min_stay || 1),
    maxStay: Number(rt.max_stay || 30),
    shortDescription: String(rt.short_description || ''),
    fullDescription: String(rt.full_description || ''),
    maxGuests: Number(rt.max_guests),
    beds: String(rt.beds || ''),
    sizeSqm: Number(rt.size_sqm || 0),
    highlights: JSON.parse(rt.highlights_json || '[]') as string[],
    amenities: JSON.parse(rt.amenities_json || '[]') as string[],
    image: String(rt.image || ''),
    photos: SUITE_PHOTO_SETS[String(rt.id)] ?? [String(rt.image || '')],
    viewType: String(rt.view_type || ''),
    operationalRooms: Number(rt.operational_rooms || 0),
    availableNow: Number(rt.available_now || 0),
    currency,
  }));
}

function resolveRoomByIdentifier(query: string) {
  const rooms = getAllActiveRooms();
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;
  return (
    rooms.find((r) => r.id.toLowerCase() === q) ||
    rooms.find((r) => r.name.toLowerCase() === q) ||
    rooms.find((r) => r.name.toLowerCase().includes(q) || r.categoryLabel.toLowerCase().includes(q)) ||
    null
  );
}

function matchesCategoryFilter(room: ReturnType<typeof getAllActiveRooms>[number], category?: string): boolean {
  const c = String(category || '').trim().toLowerCase();
  if (!c || c === 'all') return true;
  if (c === 'deluxe' || c.includes('studio') || c.includes('twin') || c.includes('room')) {
    return room.category === 'Deluxe';
  }
  if (c === 'f2') {
    return room.categoryLabel.toLowerCase().includes('f2') || room.name.toLowerCase().includes('f2');
  }
  if (c === 'f3') {
    return room.categoryLabel.toLowerCase().includes('f3') || room.name.toLowerCase().includes('f3');
  }
  if (c === 'suite' || c.includes('appart') || c.includes('apart') || c.includes('family') || c.includes('terrace')) {
    return room.category === 'Suite' || room.category === 'Villa';
  }
  if (c === 'villa' || c.includes('royal')) {
    return room.category === 'Villa' || room.name.toLowerCase().includes('royal');
  }
  if (c.includes('vip')) {
    return room.name.toLowerCase().includes('vip') || room.categoryLabel.toLowerCase().includes('vip');
  }
  return room.category.toLowerCase() === c || room.categoryLabel.toLowerCase().includes(c);
}

export const DEEPSEEK_TOOL_DEFINITIONS = [
  {
    type: 'function' as const,
    function: {
      name: 'get_hotel_information',
      description:
        'Retrieve verified authoritative information about Hotel Dar Diaf: identity, official address, check-in/out times, contact lines, offered services (and which facilities are NOT offered), Maninine Restaurant & Bar details, and official FAQs.',
      parameters: {
        type: 'object',
        properties: {
          topic: {
            type: 'string',
            description: 'Optional focus topic such as general, services, dining, parking, breakfast, wifi, contact, or faqs.',
          },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_accommodations',
      description:
        'Search and recommend from the 8 real accommodations at Hotel Dar Diaf (Studios, F2 apartments, F3 apartment, VIP studios, Royal VIP apartment). When checkIn and checkOut are provided, checks real availability and exact live pricing via the booking engine. Returns structured accommodation cards to show the guest.',
      parameters: {
        type: 'object',
        properties: {
          adults: { type: 'integer', minimum: 1, maximum: 10, description: 'Number of adults' },
          children: { type: 'integer', minimum: 0, maximum: 10, description: 'Number of children' },
          category: {
            type: 'string',
            description: 'Optional category filter: all, studio, f2, f3, apartment, vip, royal',
          },
          maxBudgetPerNight: {
            type: 'number',
            description: 'Optional maximum nightly budget in hotel currency (DZD)',
          },
          checkIn: { type: 'string', description: 'Optional check-in date in YYYY-MM-DD format' },
          checkOut: { type: 'string', description: 'Optional check-out date in YYYY-MM-DD format' },
          limit: { type: 'integer', minimum: 1, maximum: 8, description: 'Maximum cards to return (default 3)' },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_accommodation_details',
      description:
        'Get complete verified details, specifications, amenities, photographs, and nightly rates for one or two specific accommodations (useful for details or comparisons such as F2 vs F3).',
      parameters: {
        type: 'object',
        properties: {
          roomQuery: {
            type: 'string',
            description: 'Room ID or name (e.g., "ocean-horizon-king", "Family F2 Appart Suite", "Grand F3 Living Appart", "Kingdom Royal VIP Appart").',
          },
          compareWith: {
            type: 'string',
            description: 'Optional second room ID or name to compare side-by-side.',
          },
        },
        required: ['roomQuery'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'check_availability',
      description:
        'Check real inventory availability in the hotel booking system for exact check-in and check-out dates (YYYY-MM-DD), optionally for a specific residence and guest count.',
      parameters: {
        type: 'object',
        properties: {
          checkIn: { type: 'string', description: 'Arrival date YYYY-MM-DD' },
          checkOut: { type: 'string', description: 'Departure date YYYY-MM-DD' },
          roomId: { type: 'string', description: 'Optional specific residence ID or name' },
          adults: { type: 'integer', minimum: 1, maximum: 10 },
          children: { type: 'integer', minimum: 0, maximum: 10 },
        },
        required: ['checkIn', 'checkOut'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_live_pricing',
      description:
        'Calculate exact live stay pricing from the hotel booking engine (including night-by-night weekday/weekend rates, active promotions, optional add-on services, and taxes) for a residence and date range.',
      parameters: {
        type: 'object',
        properties: {
          roomId: { type: 'string', description: 'Residence ID or name' },
          checkIn: { type: 'string', description: 'Arrival date YYYY-MM-DD' },
          checkOut: { type: 'string', description: 'Departure date YYYY-MM-DD' },
          addons: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional service codes (airport_transfer, celebration_setup, late_checkout, restaurant)',
          },
          promoCode: { type: 'string', description: 'Optional promotional code' },
        },
        required: ['roomId', 'checkIn', 'checkOut'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'create_booking_request',
      description:
        'Prepare a booking summary or submit a real booking request into the hotel booking system (always Pending Administrative Approval). NEVER set explicitGuestConfirmation=true until after displaying the complete booking summary to the guest and receiving their explicit final confirmation.',
      parameters: {
        type: 'object',
        properties: {
          roomId: { type: 'string', description: 'Selected residence ID or exact name' },
          checkIn: { type: 'string', description: 'Arrival date YYYY-MM-DD' },
          checkOut: { type: 'string', description: 'Departure date YYYY-MM-DD' },
          adults: { type: 'integer', minimum: 1, maximum: 10 },
          children: { type: 'integer', minimum: 0, maximum: 10 },
          guestName: { type: 'string', description: 'Guest full name' },
          guestEmail: { type: 'string', description: 'Guest email address' },
          guestPhone: { type: 'string', description: 'Guest phone number' },
          specialRequests: { type: 'string', description: 'Optional special requests or notes' },
          addons: { type: 'array', items: { type: 'string' } },
          promoCode: { type: 'string' },
          explicitGuestConfirmation: {
            type: 'boolean',
            description:
              'Must be false to preview the verified summary first; set to true ONLY after the guest explicitly confirms they want to submit this exact request.',
          },
        },
        required: ['roomId', 'checkIn', 'checkOut', 'adults', 'guestName', 'guestEmail', 'guestPhone'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_booking_request_status',
      description:
        'Securely look up the real current administrative status (Pending, Confirmed, Rejected, Cancelled, Checked In, Checked Out) of a guest booking request. Requires BOTH the booking reference (KL-XXXXXX) AND the guest email or phone number for verification.',
      parameters: {
        type: 'object',
        properties: {
          reference: { type: 'string', description: 'Booking reference such as KL-123456' },
          verificationContact: {
            type: 'string',
            description: 'The guest email address or phone number used when making the request',
          },
        },
        required: ['reference', 'verificationContact'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_booking_policies',
      description:
        'Retrieve verified reservation, cancellation, check-in/out, stay duration, and payment policies.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_hotel_location',
      description:
        'Retrieve verified hotel address, exact entrance coordinates, Google Maps link, and direct directions link, plus render a location card.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_nearby_places',
      description:
        'Retrieve verified surrounding landmarks in Bouchaoui 3 & West Algiers and notable places to visit in Algiers (without invented driving durations or unverified opening hours).',
      parameters: {
        type: 'object',
        properties: {
          interest: {
            type: 'string',
            description: 'Optional interest: shopping, dining, parks, culture, universities, airport, general',
          },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'request_human_assistance',
      description:
        'Provide verified reception contact details and, ONLY when guestConsent=true with valid name & email, submit a real handover note into the hotel reception inbox.',
      parameters: {
        type: 'object',
        properties: {
          guestConsent: {
            type: 'boolean',
            description: 'True only if the guest explicitly asked or consented to forward their inquiry summary to hotel reception.',
          },
          fullName: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          subject: { type: 'string' },
          summary: { type: 'string', description: 'Concise factual summary of what the guest needs assistance with.' },
        },
      },
    },
  },
];

export function executeHotelTool(
  toolName: string,
  rawArgs: Record<string, unknown>,
  ctx: ToolExecutionContext
): Record<string, unknown> {
  const db = getDb();
  const settings = getHotelSettings();
  const currency = settings.currency || 'DZD';
  const today = getAlgiersToday();

  switch (toolName) {
    case 'get_hotel_information': {
      const services = db
        .prepare(
          `SELECT code, name, category, description, price, billing, is_offered, is_enabled, schedule, contact_ext
           FROM hotel_services ORDER BY is_offered DESC, id ASC`
        )
        .all() as any[];

      const offeredServices = services
        .filter((s) => Number(s.is_offered) === 1 && Number(s.is_enabled) === 1)
        .map((s) => ({
          code: s.code,
          name: s.name,
          description: s.description,
          price: Number(s.price),
          billing: s.billing,
          schedule: s.schedule,
        }));

      const notOfferedFacilities = services
        .filter((s) => Number(s.is_offered) === 0 || Number(s.is_enabled) === 0)
        .map((s) => s.name);

      const cmsRows = db
        .prepare(`SELECT section_key, published_json FROM cms_content WHERE section_key IN ('restaurant', 'faqs', 'contact')`)
        .all() as { section_key: string; published_json: string }[];
      const cmsMap: Record<string, any> = {};
      for (const r of cmsRows) {
        try {
          cmsMap[r.section_key] = JSON.parse(r.published_json);
        } catch {
          cmsMap[r.section_key] = {};
        }
      }

      return {
        todayInAlgiers: today,
        hotelName: HOTEL_INFO.fullName,
        address: HOTEL_INFO.address,
        postalCode: HOTEL_INFO.postalCode,
        coordinates: HOTEL_INFO.coordinates,
        checkInTime: settings.checkInTime || '14:00',
        checkOutTime: settings.checkOutTime || '12:00',
        currency,
        receptionPhone: cmsMap.contact?.receptionPhone || HOTEL_INFO.receptionPhone,
        restaurantPhone: cmsMap.contact?.restaurantPhone || HOTEL_INFO.restaurantPhone,
        email: cmsMap.contact?.email || HOTEL_INFO.email,
        breakfast: 'Complimentary morning breakfast is included with every studio, apartment, and VIP stay.',
        parking: 'Complimentary 24/7 private secured covered underground garage parking on site.',
        reception: '24/7 multilingual reception and concierge desk.',
        wifi: 'Complimentary high-speed Wi-Fi across all residences and common areas.',
        restaurant: {
          name: cmsMap.restaurant?.name || 'Maninine Restaurant & Bar',
          hours: cmsMap.restaurant?.hours || '07:00 – 23:30 (24h Room Service)',
          phone: cmsMap.restaurant?.phone || HOTEL_INFO.restaurantPhone,
          description: cmsMap.restaurant?.description || 'Contemporary Mediterranean and international dining room plus 24-hour in-suite room service.',
        },
        offeredServices,
        facilitiesNotCurrentlyOffered: notOfferedFacilities,
        faqs: Array.isArray(cmsMap.faqs) ? cmsMap.faqs : [],
      };
    }

    case 'search_accommodations': {
      const adults = Math.max(1, Math.floor(Number(rawArgs.adults || 1)));
      const children = Math.max(0, Math.floor(Number(rawArgs.children || 0)));
      const totalGuests = adults + children;
      const category = rawArgs.category ? String(rawArgs.category) : undefined;
      const maxBudget = rawArgs.maxBudgetPerNight ? Number(rawArgs.maxBudgetPerNight) : null;
      const checkIn = rawArgs.checkIn ? String(rawArgs.checkIn).trim() : '';
      const checkOut = rawArgs.checkOut ? String(rawArgs.checkOut).trim() : '';
      const limit = Math.min(8, Math.max(1, Math.floor(Number(rawArgs.limit || 3))));

      const hasDates = Boolean(checkIn && checkOut);
      if (hasDates) {
        if (!isValidIsoDate(checkIn) || !isValidIsoDate(checkOut)) {
          return { error: 'Dates must be in YYYY-MM-DD format.', todayInAlgiers: today };
        }
        if (checkIn < today) {
          return { error: `Check-in date ${checkIn} is in the past. Today in Algiers is ${today}.`, todayInAlgiers: today };
        }
        if (checkOut <= checkIn) {
          return { error: 'Check-out date must be after check-in date.' };
        }
      }

      const allRooms = getAllActiveRooms();
      let candidates = allRooms.filter((r) => r.maxGuests >= totalGuests);
      if (category) {
        const catFiltered = candidates.filter((r) => matchesCategoryFilter(r, category));
        if (catFiltered.length > 0) candidates = catFiltered;
      }
      if (maxBudget && maxBudget > 0) {
        const budgetFiltered = candidates.filter((r) => r.pricePerNight <= maxBudget);
        if (budgetFiltered.length > 0) candidates = budgetFiltered;
      }

      // Rank by closest appropriate capacity fit, then price ascending
      candidates.sort((a, b) => {
        const fitA = a.maxGuests - totalGuests;
        const fitB = b.maxGuests - totalGuests;
        if (fitA !== fitB) return fitA - fitB;
        return a.pricePerNight - b.pricePerNight;
      });

      const enriched = candidates.map((room) => {
        if (hasDates) {
          const quote = calculateStayQuote({ roomTypeId: room.id, checkIn, checkOut });
          return {
            room,
            quote,
            availableCount: quote.validationError ? 0 : quote.availableCount,
          };
        }
        return {
          room,
          quote: null,
          availableCount: room.availableNow,
        };
      });

      // If dates were specified, prioritize actually available units first
      if (hasDates) {
        enriched.sort((a, b) => {
          const availA = a.availableCount > 0 ? 1 : 0;
          const availB = b.availableCount > 0 ? 1 : 0;
          if (availA !== availB) return availB - availA;
          const fitA = a.room.maxGuests - totalGuests;
          const fitB = b.room.maxGuests - totalGuests;
          if (fitA !== fitB) return fitA - fitB;
          return a.room.pricePerNight - b.room.pricePerNight;
        });
      }

      const selected = enriched.slice(0, limit);
      const cards: AiAccommodationCard[] = selected.map(({ room, quote, availableCount }) => ({
        id: room.id,
        name: room.name,
        category: room.category,
        categoryLabel: room.categoryLabel,
        viewType: room.viewType,
        shortDescription: room.shortDescription,
        maxGuests: room.maxGuests,
        beds: room.beds,
        sizeSqm: room.sizeSqm,
        amenities: room.amenities.slice(0, 4),
        image: room.image,
        pricePerNight: room.pricePerNight,
        currency: room.currency,
        ...(hasDates && quote && !quote.validationError
          ? {
              checkIn,
              checkOut,
              nights: quote.nights,
              totalAmount: quote.totalAmount,
              availableCount,
            }
          : { availableCount: room.availableNow }),
      }));

      ctx.artifacts.accommodations = cards;

      return {
        todayInAlgiers: today,
        totalCatalogCount: allRooms.length,
        requestedGuests: { adults, children, totalGuests },
        datesChecked: hasDates ? { checkIn, checkOut } : null,
        maxCapacityAcrossHotel: Math.max(...allRooms.map((r) => r.maxGuests)),
        matchesFound: candidates.length,
        recommendations: cards.map((c) => ({
          id: c.id,
          name: c.name,
          categoryLabel: c.categoryLabel,
          maxGuests: c.maxGuests,
          beds: c.beds,
          sizeSqm: c.sizeSqm,
          pricePerNight: c.pricePerNight,
          currency: c.currency,
          nights: c.nights,
          totalAmountWithTax: c.totalAmount,
          availableCount: c.availableCount,
          keyAmenities: c.amenities,
        })),
      };
    }

    case 'get_accommodation_details': {
      const first = resolveRoomByIdentifier(String(rawArgs.roomQuery || ''));
      const second = rawArgs.compareWith ? resolveRoomByIdentifier(String(rawArgs.compareWith)) : null;

      if (!first) {
        const names = getAllActiveRooms().map((r) => `${r.name} (${r.categoryLabel})`);
        return {
          error: 'Requested accommodation was not found.',
          availableAccommodations: names,
        };
      }

      const list = second && second.id !== first.id ? [first, second] : [first];
      ctx.artifacts.accommodations = list.map((room) => ({
        id: room.id,
        name: room.name,
        category: room.category,
        categoryLabel: room.categoryLabel,
        viewType: room.viewType,
        shortDescription: room.shortDescription,
        maxGuests: room.maxGuests,
        beds: room.beds,
        sizeSqm: room.sizeSqm,
        amenities: room.amenities.slice(0, 4),
        image: room.image,
        pricePerNight: room.pricePerNight,
        currency: room.currency,
        availableCount: room.availableNow,
      }));

      return {
        currency,
        accommodations: list.map((r) => ({
          id: r.id,
          name: r.name,
          category: r.category,
          categoryLabel: r.categoryLabel,
          viewType: r.viewType,
          shortDescription: r.shortDescription,
          fullDescription: r.fullDescription,
          maxGuests: r.maxGuests,
          beds: r.beds,
          sizeSqm: r.sizeSqm,
          pricePerNight: r.pricePerNight,
          weekendPrice: r.weekendPrice,
          minStay: r.minStay,
          maxStay: r.maxStay,
          highlights: r.highlights,
          amenities: r.amenities,
          operationalUnits: r.operationalRooms,
          availableNow: r.availableNow,
        })),
      };
    }

    case 'check_availability': {
      const checkIn = String(rawArgs.checkIn || '').trim();
      const checkOut = String(rawArgs.checkOut || '').trim();
      const adults = Math.max(1, Math.floor(Number(rawArgs.adults || 2)));
      const children = Math.max(0, Math.floor(Number(rawArgs.children || 0)));
      const totalGuests = adults + children;

      if (!isValidIsoDate(checkIn) || !isValidIsoDate(checkOut)) {
        return { error: 'Please provide valid check-in and check-out dates in YYYY-MM-DD format.', todayInAlgiers: today };
      }
      if (checkIn < today) {
        return { error: `Check-in date ${checkIn} cannot be in the past. Today in Algiers is ${today}.`, todayInAlgiers: today };
      }
      if (checkOut <= checkIn) {
        return { error: 'Check-out date must be after the check-in date.' };
      }

      const specificRoom = rawArgs.roomId ? resolveRoomByIdentifier(String(rawArgs.roomId)) : null;
      const roomsToCheck = specificRoom
        ? [specificRoom]
        : getAllActiveRooms().filter((r) => r.maxGuests >= totalGuests);

      if (roomsToCheck.length === 0) {
        return {
          available: false,
          error: `No single residence accommodates ${totalGuests} guests (our largest residence, Kingdom Royal VIP Appart, accommodates up to 6 guests). Multiple residences can be booked with reception assistance.`,
        };
      }

      const results = roomsToCheck.map((room) => {
        const quote = calculateStayQuote({ roomTypeId: room.id, checkIn, checkOut });
        return {
          id: room.id,
          name: room.name,
          category: room.category,
          categoryLabel: room.categoryLabel,
          viewType: room.viewType,
          shortDescription: room.shortDescription,
          maxGuests: room.maxGuests,
          beds: room.beds,
          sizeSqm: room.sizeSqm,
          amenities: room.amenities.slice(0, 4),
          image: room.image,
          pricePerNight: room.pricePerNight,
          currency,
          checkIn,
          checkOut,
          nights: quote.nights,
          totalAmount: quote.totalAmount,
          availableCount: quote.validationError ? 0 : quote.availableCount,
          validationError: quote.validationError,
        };
      });

      const availableCards = results.filter((r) => r.availableCount > 0 && !r.validationError).slice(0, 4);
      if (availableCards.length > 0) {
        ctx.artifacts.accommodations = availableCards;
      }

      return {
        checkIn,
        checkOut,
        guests: { adults, children, totalGuests },
        currency,
        results: results.map((r) => ({
          id: r.id,
          name: r.name,
          categoryLabel: r.categoryLabel,
          maxGuests: r.maxGuests,
          availableCount: r.availableCount,
          nights: r.nights,
          totalAmountWithTax: r.totalAmount,
          pricePerNightBase: r.pricePerNight,
          validationError: r.validationError,
        })),
      };
    }

    case 'get_live_pricing': {
      const room = resolveRoomByIdentifier(String(rawArgs.roomId || ''));
      const checkIn = String(rawArgs.checkIn || '').trim();
      const checkOut = String(rawArgs.checkOut || '').trim();
      const addons = Array.isArray(rawArgs.addons) ? rawArgs.addons.map(String) : [];
      const promoCode = rawArgs.promoCode ? String(rawArgs.promoCode) : '';

      if (!room) return { error: 'Residence not found.' };
      if (!isValidIsoDate(checkIn) || !isValidIsoDate(checkOut) || checkOut <= checkIn) {
        return { error: 'Valid check-in and check-out dates (YYYY-MM-DD) are required.', todayInAlgiers: today };
      }

      const quote = calculateStayQuote({
        roomTypeId: room.id,
        checkIn,
        checkOut,
        addonCodes: addons,
        promoCode,
      });

      return {
        roomId: room.id,
        roomName: room.name,
        categoryLabel: room.categoryLabel,
        checkIn,
        checkOut,
        currency,
        ...quote,
      };
    }

    case 'create_booking_request': {
      const room = resolveRoomByIdentifier(String(rawArgs.roomId || ''));
      const checkIn = String(rawArgs.checkIn || '').trim();
      const checkOut = String(rawArgs.checkOut || '').trim();
      const adults = Math.floor(Number(rawArgs.adults ?? 2));
      const children = Math.floor(Number(rawArgs.children ?? 0));
      const guestName = String(rawArgs.guestName || '').trim();
      const guestEmail = String(rawArgs.guestEmail || '').trim();
      const guestPhone = String(rawArgs.guestPhone || '').trim();
      const specialRequests = String(rawArgs.specialRequests || '').trim();
      const addons = Array.isArray(rawArgs.addons) ? rawArgs.addons.map(String) : [];
      const promoCode = rawArgs.promoCode ? String(rawArgs.promoCode) : '';
      const explicitGuestConfirmation = rawArgs.explicitGuestConfirmation === true;

      if (!room) {
        return { ok: false, error: 'Selected residence not found.' };
      }
      if (!isValidIsoDate(checkIn) || !isValidIsoDate(checkOut) || checkIn < today || checkOut <= checkIn) {
        return {
          ok: false,
          error: `Please verify stay dates (YYYY-MM-DD, check-in on or after ${today}, check-out after check-in).`,
        };
      }
      if (adults + children > room.maxGuests) {
        return {
          ok: false,
          error: `${room.name} accommodates up to ${room.maxGuests} guests total.`,
        };
      }

      const quote = calculateStayQuote({
        roomTypeId: room.id,
        checkIn,
        checkOut,
        addonCodes: addons,
        promoCode,
      });

      if (quote.validationError) {
        return { ok: false, error: quote.validationError };
      }
      if (quote.availableCount <= 0) {
        return {
          ok: false,
          error: `${room.name} has no available units from ${checkIn} to ${checkOut}.`,
        };
      }

      // Guardrail: ALWAYS require explicit guest confirmation before writing to SQLite
      if (!explicitGuestConfirmation) {
        ctx.artifacts.bookingSummary = {
          roomId: room.id,
          roomName: room.name,
          categoryLabel: room.categoryLabel,
          image: room.image,
          checkIn,
          checkOut,
          nights: quote.nights,
          adults,
          children,
          roomSubtotal: quote.roomSubtotal,
          addonsSubtotal: quote.addonsSubtotal,
          discountAmount: quote.discountAmount,
          taxAmount: quote.taxAmount,
          totalAmount: quote.totalAmount,
          currency,
          availableCount: quote.availableCount,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
        };
        return {
          ok: true,
          awaitingConfirmation: true,
          message:
            'Booking summary prepared. Present the complete summary clearly to the guest and ask for explicit final confirmation before submitting. Note that submission enters Pending Administrative Approval.',
          summary: ctx.artifacts.bookingSummary,
        };
      }

      const result = submitBookingRequest({
        roomId: room.id,
        checkIn,
        checkOut,
        adults,
        children,
        addons,
        promoCode,
        guestName,
        guestEmail,
        guestPhone,
        specialRequests,
        source: 'Hotel Dar Diaf AI',
        forcePendingApproval: true,
        ip: ctx.ip,
      });

      if (!result.ok || !result.reservation) {
        return { ok: false, error: result.error || 'Could not submit booking request.' };
      }

      ctx.artifacts.bookingConfirmation = {
        reference: result.reservation.reference,
        status: result.reservation.status,
        requiresAdminApproval: true,
        roomId: result.reservation.roomId,
        roomName: result.reservation.roomName,
        checkIn: result.reservation.checkIn,
        checkOut: result.reservation.checkOut,
        nights: result.reservation.nights,
        adults: result.reservation.adults,
        children: result.reservation.children,
        totalAmount: result.reservation.totalAmount,
        currency: result.reservation.currency,
        guestName: result.reservation.guestName,
      };

      return {
        ok: true,
        submitted: true,
        bookingStatusNote:
          'IMPORTANT: This request is PENDING ADMINISTRATIVE APPROVAL and is NOT confirmed yet. Hotel Dar Diaf administration will review and approve or respond to the request.',
        reservation: ctx.artifacts.bookingConfirmation,
      };
    }

    case 'get_booking_request_status': {
      const lookup = verifyAndGetBookingStatus({
        reference: String(rawArgs.reference || ''),
        verificationContact: String(rawArgs.verificationContact || ''),
      });
      if (!lookup.ok || !lookup.booking) {
        return { ok: false, error: lookup.error };
      }
      ctx.artifacts.bookingStatus = lookup.booking;
      return {
        ok: true,
        booking: lookup.booking,
      };
    }

    case 'get_booking_policies': {
      return {
        checkInTime: settings.checkInTime || '14:00',
        checkOutTime: settings.checkOutTime || '12:00',
        currency,
        taxRatePercent: Number(settings.taxRatePercent ?? 9),
        reservationPolicy:
          settings.reservationPolicy ||
          'Complimentary morning breakfast and private covered garage parking included. Valid photo ID or passport is required at check-in.',
        cancellationPolicy:
          settings.cancellationPolicy ||
          'Free cancellation up to 48 hours before scheduled arrival. Late cancellations or no-shows may incur the first night charge.',
        approvalWorkflow:
          'All booking requests submitted through the website or Hotel Dar Diaf AI enter Pending Administrative Approval. Hotel administration reviews each request before confirming.',
        paymentPolicy:
          'Online card payment is not currently processed on the website. Payment details and arrangements are finalized directly with hotel reception upon approval or arrival.',
      };
    }

    case 'get_hotel_location': {
      ctx.artifacts.locationCard = {
        hotelName: HOTEL_INFO.fullName,
        address: HOTEL_INFO.address,
        lat: HOTEL_INFO.coordinates.lat,
        lng: HOTEL_INFO.coordinates.lng,
        directionsUrl: HOTEL_INFO.googleMapsDirectionsUrl,
        googleMapsUrl: HOTEL_INFO.googleMapsUrl,
        receptionPhone: HOTEL_INFO.receptionPhone,
        restaurantPhone: HOTEL_INFO.restaurantPhone,
      };
      return {
        ...ctx.artifacts.locationCard,
        parking: 'Complimentary 24/7 private secured covered underground garage on site.',
      };
    }

    case 'get_nearby_places': {
      ctx.artifacts.locationCard = {
        hotelName: HOTEL_INFO.fullName,
        address: HOTEL_INFO.address,
        lat: HOTEL_INFO.coordinates.lat,
        lng: HOTEL_INFO.coordinates.lng,
        directionsUrl: HOTEL_INFO.googleMapsDirectionsUrl,
        googleMapsUrl: HOTEL_INFO.googleMapsUrl,
        receptionPhone: HOTEL_INFO.receptionPhone,
        restaurantPhone: HOTEL_INFO.restaurantPhone,
      };
      return {
        hotelAddress: HOTEL_INFO.address,
        googleMapsDirectionsUrl: HOTEL_INFO.googleMapsDirectionsUrl,
        importantGuidance:
          'Do NOT fabricate driving durations, exact distances, or opening hours for external venues. Present these verified geographical landmarks accurately as general area guidance.',
        nearbyHusseinDeyAndAlgiers: [
          { name: 'Maninine Restaurant & Bar', area: 'On-site inside Hotel Dar Diaf', category: 'Dining & Lounge (verified on-site)' },
          { name: 'Tripoli–Thâalibia Metro Station', area: 'Bouchaoui 3 (~300 m)', category: 'Algiers Metro Access' },
          { name: 'Jardin d’Essai du Hamma', area: 'El Hamma (~1.5 km)', category: 'Botanical Garden & Park' },
          { name: 'National Museum of Fine Arts & Maqam Echahid', area: 'El Hamma / El Madania (~3 km)', category: 'Culture & Monument' },
          { name: 'Djamaa El Djazaïr (Great Mosque of Algiers)', area: 'Mohammadia (~6 km)', category: 'Landmark Mosque & Cultural Complex' },
        ],
        notableAlgiersDestinations: [
          { name: 'Casbah of Algiers', area: 'Historic Algiers', category: 'UNESCO Heritage & Culture' },
          { name: 'Jardin d’Essai du Hamma', area: 'El Hamma, Algiers', category: 'Botanical Garden' },
          { name: 'Maqam Echahid (Martyrs’ Memorial)', area: 'El Madania, Algiers', category: 'Monument & Panoramic View' },
          { name: 'Basilica of Notre-Dame d’Afrique', area: 'Bologhine, Algiers', category: 'Historic Landmark' },
          { name: 'Houari Boumediene International Airport (ALG)', area: 'Dar El Beïda, Algiers', category: 'International Airport — private airport transfer available on request via reception' },
        ],
      };
    }

    case 'request_human_assistance': {
      const consent = rawArgs.guestConsent === true;
      if (consent && rawArgs.fullName && rawArgs.email && rawArgs.summary) {
        const saved = submitReceptionHandover({
          fullName: String(rawArgs.fullName),
          email: String(rawArgs.email),
          phone: rawArgs.phone ? String(rawArgs.phone) : undefined,
          subject: rawArgs.subject ? String(rawArgs.subject) : undefined,
          summary: String(rawArgs.summary),
          ip: ctx.ip,
        });
        if (!saved.ok) {
          return {
            ok: false,
            error: saved.error,
            directContact: {
              receptionPhone: HOTEL_INFO.receptionPhone,
              restaurantPhone: HOTEL_INFO.restaurantPhone,
              email: HOTEL_INFO.email,
            },
          };
        }
        ctx.artifacts.handoverCard = {
          submitted: true,
          inquiryId: saved.inquiryId,
          receptionPhone: HOTEL_INFO.receptionPhone,
          restaurantPhone: HOTEL_INFO.restaurantPhone,
          email: HOTEL_INFO.email,
        };
        return {
          ok: true,
          forwardedToReception: true,
          inquiryId: saved.inquiryId,
          directContact: {
            receptionPhone: HOTEL_INFO.receptionPhone,
            restaurantPhone: HOTEL_INFO.restaurantPhone,
            email: HOTEL_INFO.email,
          },
        };
      }

      ctx.artifacts.handoverCard = {
        submitted: false,
        receptionPhone: HOTEL_INFO.receptionPhone,
        restaurantPhone: HOTEL_INFO.restaurantPhone,
        email: HOTEL_INFO.email,
      };
      return {
        ok: true,
        forwardedToReception: false,
        message:
          'Direct hotel reception contact details provided. If the guest would like to forward a conversation summary directly to reception, ask for their consent along with their full name and email address.',
        directContact: {
          receptionPhone: HOTEL_INFO.receptionPhone,
          restaurantPhone: HOTEL_INFO.restaurantPhone,
          email: HOTEL_INFO.email,
          address: HOTEL_INFO.address,
        },
      };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}
