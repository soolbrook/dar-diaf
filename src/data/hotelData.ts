export type RoomCategory = 'Deluxe' | 'Suite' | 'Villa';

export interface Room {
  id: string;
  name: string;
  categoryLabel: string;
  category: RoomCategory;
  pricePerNight: number;
  shortDescription: string;
  fullDescription: string;
  maxGuests: number;
  beds: string;
  sizeSqm: number;
  highlights: string[];
  amenities: string[];
  image: string;
  featured: boolean;
  viewType: string;
}

export interface PropertyHighlight {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  hours: string;
  description: string;
  metrics: { label: string; value: string }[];
  image: string;
  imagePosition?: string;
}

export interface BookingAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  billing: 'per_stay' | 'per_night';
}

export interface Reservation {
  reference: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  addons: string[];
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  totalAmount: number;
  createdAt: string;
}

export const HOTEL_INFO = {
  name: 'Dar Diaf Bouchaoui',
  fullName: 'Hotel Dar Diaf Bouchaoui',
  address: 'Quartier Dar Diaf, Bouchaoui 3, 16000, Alger, Algérie',
  shortAddress: 'Quartier Dar Diaf, Bouchaoui 3',
  postalCode: '16000',
  coordinates: {
    lat: 36.76,
    lng: 2.919,
  },
  email: 'reservation@hoteldardiaf.dz',
  receptionPhone: '020 35 32 06',
  receptionPhoneHref: 'tel:+21320353206',
  restaurantPhone: '020 35 32 06',
  restaurantPhoneHref: 'tel:+21320353206',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Hotel+Dar+Diaf+Bouchaoui+3+Cheraga+Algiers',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=36.76,2.919',
  facebookUrl: 'https://www.facebook.com/',
  instagramUrl: 'https://www.instagram.com/',
  instagramHandle: '@hoteldardiaf.bouchaoui',
} as const;

export interface NearbyLandmark {
  id: string;
  distance: string;
  driveTime: string;
  names: { fr: string; en: string; ar: string };
  descriptions: { fr: string; en: string; ar: string };
  category: 'nature' | 'shopping' | 'beach' | 'culture' | 'transport';
}

export const NEARBY_LANDMARKS: NearbyLandmark[] = [
  {
    id: 'foret-bouchaoui',
    distance: '800 m',
    driveTime: '< 5 min',
    names: {
      fr: 'Forêt de Bouchaoui',
      en: 'Bouchaoui Forest (Forêt de Bouchaoui)',
      ar: 'غابة بوشاوي',
    },
    descriptions: {
      fr: 'À moins de 5 minutes en voiture : poumon vert de l’ouest algérois, idéal pour les promenades et la détente au grand air.',
      en: 'Under 5 minutes by car: lush pine and eucalyptus reserve perfect for morning walks and fresh air.',
      ar: 'على بُعد أقل من 5 دقائق بالسيارة: محمية طبيعية خضراء مثالية للمشي الصباحي والاستجمام.',
    },
    category: 'nature',
  },
  {
    id: 'megakart-cheraga',
    distance: '2,5 km',
    driveTime: '< 5 min',
    names: {
      fr: 'Course de MégaKart de Chéraga',
      en: 'Chéraga MégaKart Racing Track',
      ar: 'حلبة ميغاكارت الشراقة (MégaKart)',
    },
    descriptions: {
      fr: 'À moins de 5 minutes en voiture : circuit de karting et espace de loisirs prisé pour les sorties en famille ou entre amis.',
      en: 'Less than a 5-minute drive away: popular go-karting track and leisure attraction in Chéraga.',
      ar: 'على بُعد أقل من 5 دقائق بالسيارة: حلبة كارتينغ ومرفق ترفيهي شهير للعائلات والأصدقاء.',
    },
    category: 'culture',
  },
  {
    id: 'garden-city',
    distance: '4,4 km',
    driveTime: '6 min',
    names: {
      fr: 'Centre Commercial Garden City',
      en: 'Garden City Mall (Chéraga)',
      ar: 'مركز غاردن سيتي التجاري (الشراقة)',
    },
    descriptions: {
      fr: 'À 4,4 km de l’établissement : complexe moderne à ciel ouvert réunissant boutiques, cafés, restaurants et loisirs.',
      en: '4.4 km away: modern open-air shopping, dining, and lifestyle complex in neighboring Chéraga.',
      ar: 'على بُعد 4.4 كم من الفندق: مجمع تجاري عصري في الهواء الطلق يضم متاجر ومقاهي ومطاعم.',
    },
    category: 'shopping',
  },
  {
    id: 'universite-alger-3',
    distance: '7,5 km',
    driveTime: '10 min',
    names: {
      fr: 'Université d’Alger 3',
      en: 'University of Algiers 3',
      ar: 'جامعة الجزائر 3',
    },
    descriptions: {
      fr: 'À 7,5 km : pôle universitaire majeur facilement accessible pour les séjours académiques, conférences et délégations.',
      en: '7.5 km away: major university campus conveniently reachable for academic visits and delegations.',
      ar: 'على بُعد 7.5 كم: قطب جامعي رئيسي يسهل الوصول إليه للزيارات الأكاديمية والندوات.',
    },
    category: 'culture',
  },
  {
    id: 'club-des-pins',
    distance: '4 km',
    driveTime: '7 min',
    names: {
      fr: 'Club des Pins & Côte de Staoueli',
      en: 'Club des Pins & Staoueli Coast',
      ar: 'نادي الصنوبر وساحل سطاوالي',
    },
    descriptions: {
      fr: 'Accès rapide au littoral méditerranéen, aux plages de Staoueli et au complexe balnéaire du Club des Pins.',
      en: 'Quick drive down to the Mediterranean beaches, Staoueli coastline, and Club des Pins resort zone.',
      ar: 'وصول سريع إلى شواطئ البحر الأبيض المتوسط ومنطقة نادي الصنوبر وساحل سطاوالي.',
    },
    category: 'beach',
  },
  {
    id: 'aeroport-alger',
    distance: '27 km',
    driveTime: '30 min',
    names: {
      fr: 'Aéroport Houari Boumediene, Alger (ALG)',
      en: 'Houari Boumediene Airport, Algiers (ALG)',
      ar: 'مطار هواري بومدين الدولي (ALG)',
    },
    descriptions: {
      fr: 'Aéroport le plus proche à 27 km, avec service de transfert privé disponible sur demande auprès de la réception 24h/24.',
      en: 'Closest international airport at 27 km, with private transfer options available via our 24/7 reception.',
      ar: 'أقرب مطار دولي على بُعد 27 كم، مع خيارات النقل الخاص عند الطلب عبر الاستقبال على مدار الساعة.',
    },
    category: 'transport',
  },
];

export const LOGO_IMAGE = '/assets/media/dar-diaf-crest.png';
export const OFFICIAL_INTRO_LOGO = '/assets/media/dar-diaf-logo.png';
export const HERO_IMAGE = '/assets/media/soltane-facade.webp';
export const HERO_IMAGE_WEBP = '/assets/media/soltane-facade.webp';
export const HERO_IMAGE_AVIF = '/assets/media/soltane-facade.webp';
export const HERO_IMAGE_WIDTH = 762;
export const HERO_IMAGE_HEIGHT = 1024;
export const HERO_FILM_VIDEO = '/assets/media/soltane-hero-v2.mp4';
export const HERO_FILM_POSTER = '/assets/media/soltane-sanctuary-1.webp';
export const LIFESTYLE_REEL_VIDEO = '/assets/media/maninine-reel.mp4';
export const LIFESTYLE_REEL_POSTER = '/assets/media/maninine-space-2.jpg';
export const SPA_DINING_IMAGE = '/assets/aistudio/7b6da4e0_e90e5a4f.jpg';
export const RECEPTION_LOBBY_IMAGE = '/assets/media/soltane-sanctuary-1.webp';

export interface HotelFilmItem {
  id: 'architecture-tour' | 'lifestyle-dining-reel';
  src: string;
  poster: string;
  duration: string;
  aspect: 'landscape' | 'portrait';
}

export const HOTEL_FILMS: HotelFilmItem[] = [
  {
    id: 'architecture-tour',
    src: HERO_FILM_VIDEO,
    poster: HERO_FILM_POSTER,
    duration: '0:48',
    aspect: 'landscape',
  },
  {
    id: 'lifestyle-dining-reel',
    src: LIFESTYLE_REEL_VIDEO,
    poster: LIFESTYLE_REEL_POSTER,
    duration: '0:13',
    aspect: 'portrait',
  },
];

export interface HeroShowcaseSlide {
  id: string;
  src: string;
  objectPosition: string;
  kenBurnsVariant: 'zoom-in-right' | 'zoom-out-left' | 'zoom-in-center' | 'pan-right' | 'zoom-out-center';
}

export const HERO_SHOWCASE_SLIDES: HeroShowcaseSlide[] = [
  {
    id: 'exterior',
    src: HERO_IMAGE,
    objectPosition: 'object-[50%_54%]',
    kenBurnsVariant: 'zoom-in-center',
  },
  {
    id: 'night-terrace',
    src: '/assets/media/terrace-lounge-night.jpg',
    objectPosition: 'object-center',
    kenBurnsVariant: 'zoom-in-right',
  },
  {
    id: 'marble-appart',
    src: '/assets/aistudio/9df8fa17_7176cce6.jpg',
    objectPosition: 'object-[55%_center] md:object-center',
    kenBurnsVariant: 'zoom-out-left',
  },
  {
    id: 'thirty-30',
    src: '/assets/aistudio/7db2b39b_2934294c.jpg',
    objectPosition: 'object-center',
    kenBurnsVariant: 'pan-right',
  },
  {
    id: 'sun-terrace',
    src: '/assets/media/terrace-panorama-day.jpg',
    objectPosition: 'object-center',
    kenBurnsVariant: 'zoom-out-center',
  },
];

export type GalleryCategory =
  | 'Exterior'
  | 'Hotel Interior'
  | 'Reception'
  | 'Bedrooms'
  | 'Living & Dining'
  | 'Bathrooms'
  | 'Restaurant'
  | 'Terrace'
  | 'Hammam'
  | 'Conference'
  | 'Gym';

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  category: GalleryCategory;
  objectPosition?: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'dd-exterior-main',
    src: '/assets/media/dardiaf-hero-1.jpg',
    title: 'Façade Hotel Dar Diaf Bouchaoui',
    category: 'Exterior',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-exterior-tower',
    src: '/assets/media/dardiaf-gal-facade-tower.jpg',
    title: 'Architecture & Façade Dar Diaf',
    category: 'Exterior',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-pool-indoor-mosaic',
    src: '/assets/media/dardiaf-gal-pool-indoor.jpg',
    title: 'Piscine Intérieure & Vitraux',
    category: 'Hotel Interior',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-pool-covered-garden',
    src: '/assets/media/dardiaf-hero-3.jpg',
    title: 'Piscine Couverte & Jardin Intérieur',
    category: 'Hotel Interior',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-pool-garden-terrace',
    src: '/assets/media/dardiaf-gal-pool-garden.jpg',
    title: 'Piscine Extérieure Couverte & Plantes',
    category: 'Terrace',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-classic-salon',
    src: '/assets/media/dardiaf-hero-5.jpg',
    title: 'Salon Classique & Espace Accueil',
    category: 'Reception',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-single-1',
    src: '/assets/media/dardiaf-single-1.jpg',
    title: 'Single Bedroom — Lumière Naturelle',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-single-2',
    src: '/assets/media/dardiaf-single-2.jpg',
    title: 'Single Bedroom — Plafond Orné & Douche',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-single-3',
    src: '/assets/media/dardiaf-single-3.jpg',
    title: 'Single Bedroom — Vue Principale',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-single-4',
    src: '/assets/media/dardiaf-single-4.jpg',
    title: 'Single Bedroom — Détail Literie',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-double-1',
    src: '/assets/media/dardiaf-double-1.jpg',
    title: 'Double Bedroom — Bois Massif & Confort',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-double-2',
    src: '/assets/media/dardiaf-double-2.jpg',
    title: 'Double Bedroom — Fenêtre Mauresque',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-double-3',
    src: '/assets/media/dardiaf-double-3.jpg',
    title: 'Double Bedroom — Ambiance Chaleureuse',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-double-4',
    src: '/assets/media/dardiaf-double-4.jpg',
    title: 'Double Bedroom — Configuration Lits',
    category: 'Bedrooms',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-hall',
    src: '/assets/media/dardiaf-hero-4.jpg',
    title: 'Salle Principale Restaurant Maninine',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-tajines',
    src: '/assets/media/maninine-space-2.jpg',
    title: 'Tajines & Cuisine Traditionnelle Dar Diaf',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-coffee',
    src: '/assets/media/maninine-space-1.jpg',
    title: 'Pâtisseries & Café Maninine 1937',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-loubia',
    src: '/assets/media/dardiaf-gal-loubia.jpg',
    title: 'Spécialité Traditionnelle en Terre Cuite',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-dessert',
    src: '/assets/media/dardiaf-gal-dessert.jpg',
    title: 'Coupe Glacée Pistache & Fraises',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-buffet',
    src: '/assets/media/dardiaf-gal-buffet.jpg',
    title: 'Buffet de Salades Fraîches Maninine',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-dolma',
    src: '/assets/media/maninine-plate-2.jpg',
    title: 'Dolma Traditionnelle & Purée Maison',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-counter',
    src: '/assets/media/maninine-plate-3.jpg',
    title: 'Comptoir & Salle Maninine',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
  {
    id: 'dd-rest-salad',
    src: '/assets/media/maninine-plate-4.jpg',
    title: 'Salade Composée Dar Diaf',
    category: 'Restaurant',
    objectPosition: 'object-center',
  },
];

export const HOTEL_ROOMS: Room[] = [
  {
    id: 'deluxe-garden-view',
    name: 'Single Bedroom',
    categoryLabel: 'Single Bedroom',
    category: 'Deluxe',
    pricePerNight: 130,
    shortDescription:
      'Chambre individuelle lumineuse et raffinée à Dar Diaf Bouchaoui, idéale pour les séjours en solo et voyages d’affaires.',
    fullDescription:
      'Pensée pour un confort optimal à Dar Diaf Bouchaoui, la Single Bedroom associe literie soignée, plafond orné de motifs traditionnels, climatisation silencieuse, salle de bain privative avec douche à l’italienne, Wi-Fi gratuit et petit-déjeuner au Restaurant Maninine.',
    maxGuests: 1,
    beds: '1 Single / Queen Bed',
    sizeSqm: 26,
    highlights: ['Wi-Fi', 'Petit-Déjeuner', 'Climatisation'],
    amenities: [
      'Literie confortable avec linge de maison haut de gamme',
      'Salle de bain privative avec douche moderne',
      'Petit-déjeuner matinal inclus au Restaurant Maninine',
      'Wi-Fi gratuit haut débit & climatisation',
      'Accès aux 2 piscines (intérieure & extérieure) et Centre Spa',
      'Parking gratuit sur place & réception 24h/24',
    ],
    image: '/assets/media/dardiaf-single-1.jpg',
    featured: true,
    viewType: 'Dar Diaf · Bouchaoui 3',
  },
  {
    id: 'courtyard-premier-king',
    name: 'Double Bedroom',
    categoryLabel: 'Double Bedroom',
    category: 'Deluxe',
    pricePerNight: 165,
    shortDescription:
      'Chambre double élégante et spacieuse à Dar Diaf Bouchaoui, offrant calme absolu, grand lit double et petit-déjeuner inclus.',
    fullDescription:
      'Conçue pour les couples et séjours à deux à Dar Diaf Bouchaoui, la Double Bedroom propose un grand lit double en bois massif, un espace bureau avec miroir, Wi-Fi gratuit, accès aux 2 piscines et au Centre Spa ainsi qu’au Restaurant Maninine.',
    maxGuests: 2,
    beds: '1 Grand Lit Double',
    sizeSqm: 34,
    highlights: ['Wi-Fi', 'Petit-Déjeuner', 'Lit Double'],
    amenities: [
      'Grand lit double confortable avec linge de maison soigné',
      'Petit-déjeuner matinal inclus au Restaurant Maninine',
      'Wi-Fi gratuit haut débit & espace bureau',
      'Climatisation & établissement 100% non-fumeur',
      'Accès aux 2 piscines (intérieure & extérieure) et Centre Spa',
      'Parking gratuit sur place & réception 24h/24',
    ],
    image: '/assets/media/dardiaf-double-1.jpg',
    featured: true,
    viewType: 'Vue Forêt & Quartier Dar Diaf',
  },
];

export const PROPERTIES: PropertyHighlight[] = [
  {
    id: 'cheraga-flagship',
    title: 'Hotel Dar Diaf — Bouchaoui 3',
    subtitle: 'Hospitalité Algérienne & Sérénité à Chéraga',
    location: 'Bouchaoui 3, Chéraga, Alger',
    hours: 'Réception 24h/24 (020 35 32 06) · Parking Privé',
    description:
      'Situé à Bouchaoui 3 à deux pas de la Forêt de Bouchaoui, l’Hotel Dar Diaf conjugue calme verdoyant, chambres et suites élégantes, parking privé et accueil attentif 24h/24.',
    metrics: [
      { label: 'Réception', value: '24h/24' },
      { label: 'Forêt de Bouchaoui', value: '800 m' },
      { label: 'Localisation', value: 'Bouchaoui 3' },
    ],
    image: RECEPTION_LOBBY_IMAGE,
    imagePosition: 'object-[center_58%]',
  },
  {
    id: 'thirty-30-dining',
    title: 'Restaurant Maninine',
    subtitle: 'Gastronomie, Petit-Déjeuner & Room Service',
    location: 'Hotel Dar Diaf · Bouchaoui 3, Chéraga',
    hours: 'Ligne directe : 020 35 32 06 · Petit-Déjeuner & Dîner',
    description:
      'Découvrez la table chaleureuse du Restaurant Maninine au sein de l’Hotel Dar Diaf : cuisine algérienne authentique et inspirations méditerranéennes, petit-déjeuner généreux et service d’étage attentionné.',
    metrics: [
      { label: 'Ligne Directe', value: '020 35 32 06' },
      { label: 'Petit-Déjeuner', value: 'Inclus' },
      { label: 'Room Service', value: '24h/24' },
    ],
    image: SPA_DINING_IMAGE,
  },
  {
    id: 'apparts-celebrations',
    title: 'Forêt de Bouchaoui & Environs',
    subtitle: 'Nature, Littoral & Culture à l’Ouest d’Alger',
    location: 'Chéraga · Staoueli · Club des Pins · Ouled Fayet',
    hours: 'Conciergerie & Réservations : 020 35 32 06',
    description:
      'Profitez d’un emplacement privilégié entre la Forêt de Bouchaoui, Garden City Mall, les plages du Club des Pins et de Staoueli, ainsi que l’Opéra d’Alger à moins de 10 minutes.',
    metrics: [
      { label: 'Chambres', value: '3 Catégories' },
      { label: 'Club des Pins', value: '7 min' },
      { label: 'Garden City', value: '6 min' },
    ],
    image: '/assets/aistudio/07b9f2ae_873b820f.jpg',
  },
];

export const BOOKING_ADDONS: BookingAddon[] = [
  {
    id: 'chauffeur',
    name: 'Algiers Airport Private Transfer',
    description: 'Chauffeured pickup and drop-off at Houari Boumediene Airport',
    price: 75,
    billing: 'per_stay',
  },
  {
    id: 'celebration',
    name: 'Romantic Celebration Room Setup',
    description: 'Bespoke floral styling, balloons, and welcome patisserie upon arrival',
    price: 90,
    billing: 'per_stay',
  },
  {
    id: 'thirty30-dinner',
    name: 'Gourmet Dinner for Two at Maninine',
    description: 'Three-course chef tasting menu with signature bar mocktails',
    price: 110,
    billing: 'per_stay',
  },
  {
    id: 'late-checkout',
    name: 'Guaranteed Late Checkout (4:00 PM)',
    description: 'Unhurried afternoon departure with full garage access',
    price: 55,
    billing: 'per_stay',
  },
];
