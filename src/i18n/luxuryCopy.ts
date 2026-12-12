import { Language } from './translations';

export interface LuxuryEditorialCopy {
  navServices: string;
  navDining: string;
  navLocation: string;
  hero: {
    eyebrow: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    checkAvailability: string;
    directPrivilegeNote: string;
    scrollCue: string;
    pauseSlideshow: string;
    playSlideshow: string;
    filmMode: string;
    photoMode: string;
    nowPlayingFilm: string;
    watchFullFilm: string;
    muteFilm: string;
    unmuteFilm: string;
    scenes: Record<string, { label: string; detail: string }>;
  };
  sanctuary: {
    chapter: string;
    title: string;
    lead: string;
    body: string;
    quote: string;
    captionLobby: string;
    captionResidence: string;
    pillars: {
      title: string;
      detail: string;
      meta: string;
    }[];
  };
  rooms: {
    chapter: string;
    flagshipBadge: string;
    availableUnits: (count: number) => string;
    exploreResidence: string;
    exploreAllCta: (count: number) => string;
    allResidencesNav: (count: number) => string;
    categoriesSummary: (studios: number, suites: number, villas: number) => string;
    backToHome: string;
    catalogEyebrow: string;
    catalogTitle: string;
    catalogSubtitle: (count: number) => string;
    quickSwitchLabel: string;
    startingFrom: string;
    directRateBadge: string;
    includedStrip: string;
    photoViewsLabel: string;
    categoryNotes: Record<'All' | 'Deluxe' | 'Suite' | 'Villa', string>;
  };
  dining: {
    chapter: string;
    title: string;
    subtitle: string;
    description: string;
    directDesk: string;
    hoursLabel: string;
    hoursValue: string;
    reserveTable: string;
    inquireDining: string;
    signaturePlatesTitle: string;
    plates: {
      name: string;
      category: string;
      image: string;
    }[];
    highlights: {
      label: string;
      value: string;
    }[];
  };
  offers: {
    chapter: string;
    title: string;
    subtitle: string;
    validThrough: string;
    reserveWithOffer: string;
    offLabel: string;
  };
  gallery: {
    chapter: string;
    curatedNote: string;
    filmsHeading: string;
    filmsSubtitle: string;
    watchFilmCta: string;
    films: Record<'architecture-tour' | 'lifestyle-dining-reel', { title: string; subtitle: string; badge: string }>;
  };
  properties: {
    chapter: string;
  };
  map: {
    layerDark: string;
    layerStreet: string;
    layerSatellite: string;
    layerGoogle: string;
    verifiedPin: string;
    popupDesc: string;
    zoomIn: string;
    zoomOut: string;
    loadingMap: string;
    tileFallback: string;
    landmarksTitle: string;
    landmarks: { name: string; distance: string }[];
  };
  concierge: {
    chapter: string;
    faqEyebrow: string;
    faqTitle: string;
    testimonialsEyebrow: string;
    testimonialsTitle: string;
    shareImpressionBtn: string;
    reviewModalTitle: string;
    reviewModalSubtitle: string;
    reviewName: string;
    reviewEmail: string;
    reviewRef: string;
    reviewRating: string;
    reviewTitle: string;
    reviewComment: string;
    reviewSubmit: string;
    reviewSuccessTitle: string;
    reviewSuccessBody: string;
    reviewError: string;
  };
  booking: {
    privilegesTitle: string;
    privileges: string[];
    promoLabel: string;
    promoPlaceholder: string;
    unitsAvailable: (count: number) => string;
    unavailableDates: string;
    stepStay: string;
    stepDetails: string;
    continueToDetails: string;
    backToStay: string;
    optionalExtrasToggle: string;
  };
  mobileBar: {
    fromRate: string;
    perNightShort: string;
    directBooking: string;
    reserveNow: string;
  };
  footer: {
    tagline: string;
    staffPortal: string;
    navigationTitle: string;
    directContactTitle: string;
    addressTitle: string;
  };
}

export const LUXURY_COPY: Record<Language, LuxuryEditorialCopy> = {
  en: {
    navServices: 'Services',
    navDining: 'Maninine',
    navLocation: 'Location',
    hero: {
      eyebrow: 'Hotel · Bouchaoui 3, Chéraga, Algiers',
      checkIn: 'Arrival',
      checkOut: 'Departure',
      guests: 'Guests',
      checkAvailability: 'Check Availability',
      directPrivilegeNote: 'Direct booking includes complimentary breakfast & private covered garage',
      scrollCue: 'Discover Hotel Dar Diaf',
      pauseSlideshow: 'Pause backdrop',
      playSlideshow: 'Play backdrop',
      filmMode: 'Hotel Film',
      photoMode: 'Photo Tour',
      nowPlayingFilm: 'Authentic Property Film',
      watchFullFilm: 'Watch Full Tour',
      muteFilm: 'Mute film audio',
      unmuteFilm: 'Unmute film audio',
      scenes: {
        exterior: {
          label: 'Twilight Facade',
          detail: '12 Rue Mouloud BELHOUCHAT · Bouchaoui 3',
        },
        'night-terrace': {
          label: 'Illuminated Night Terrace',
          detail: 'Hanging Lounger & Bouchaoui 3 Lights',
        },
        'marble-appart': {
          label: 'F2 & F3 Marble Residences',
          detail: 'Dining Hall & Equipped Kitchen',
        },
        'thirty-30': {
          label: 'Maninine Restaurant & Bar',
          detail: 'On-Site Gastronomy & 24h Room Service',
        },
        'sun-terrace': {
          label: 'Panoramic Sun Terrace',
          detail: 'Upper-Floor Views Over Bouchaoui 3',
        },
      },
    },
    sanctuary: {
      chapter: '01 · Dar Diaf Bouchaoui',
      title: 'Serenity & Authentic Hospitality in Bouchaoui',
      lead: 'A privileged address in Algiers, under 5 minutes from Forêt de Bouchaoui and Chéraga MégaKart, where heritage, comfort, and wellness meet.',
      body: 'Located in Quartier Dar Diaf (16000, Algiers), just 4.4 km from Garden City Mall, 7.5 km from the University of Algiers 3, and 27 km from Houari Boumediene Airport, Dar Diaf Bouchaoui welcomes you in a 100% non-smoking setting with elevator access, garden, terrace, and TV lounge.\n\nEnjoy our 2 swimming pools (indoor & outdoor), dedicated Spa & Wellness Center, Restaurant Maninine, conference & meeting rooms, wedding pavilion, free Wi-Fi, free on-site parking, and 24/7 multilingual reception (Arabic, French, English — check-in from 14:00, check-out before 12:00).',
      quote: 'An ideal sanctuary for families, travelers, weddings, and business stays seeking calm greenery and timeless Algerian hospitality.',
      captionLobby: 'Restaurant Maninine',
      captionResidence: '2 Pools & Spa Center',
      pillars: [
        {
          title: '2 Pools & Spa Center',
          detail: 'Indoor and outdoor swimming pools paired with a full Spa & Wellness Center.',
          meta: '01 · WELLNESS',
        },
        {
          title: 'Restaurant Maninine',
          detail: 'Authentic Algerian gastronomy, garden terrace, and fresh daily buffet.',
          meta: '02 · GASTRONOMY',
        },
        {
          title: '24/7 Reception & Free Parking',
          detail: 'Arabic, French & English reception, free Wi-Fi, and complimentary on-site parking.',
          meta: '03 · HOSPITALITY',
        },
        {
          title: 'Events & Business',
          detail: 'Conference and meeting rooms plus an elegant wedding pavilion and garden.',
          meta: '04 · EVENTS',
        },
      ],
    },
    rooms: {
      chapter: '02 · Studios, Apartments & VIP',
      flagshipBadge: 'Featured Accommodation',
      availableUnits: (count) => `${count} available`,
      exploreResidence: 'Details',
      exploreAllCta: (count) => `Explore All ${count} Residences`,
      allResidencesNav: (count) => `All ${count} Residences`,
      categoriesSummary: (studios, suites, villas) =>
        `${studios} Studios · ${suites} F2 & F3 Apartments · ${villas} Royal VIP`,
      backToHome: 'Back to Home',
      catalogEyebrow: 'Complete Residence Collection · Bouchaoui 3',
      catalogTitle: 'All Residences',
      catalogSubtitle: (count) =>
        `Explore all ${count} private studios, F2 & F3 apartments, and Royal VIP residences—each with complimentary daily breakfast, covered garage parking, and 24/7 reception.`,
      quickSwitchLabel: 'Switch Category',
      startingFrom: 'From',
      directRateBadge: 'Best Direct Rate',
      includedStrip: 'Complimentary Breakfast · Private Covered Garage · High-Speed Wi-Fi',
      photoViewsLabel: 'Interior Perspectives',
      categoryNotes: {
        All: 'Every residence includes daily breakfast, private covered garage parking, and 24/7 reception.',
        Deluxe: 'Refined king & twin studios with warm oak detailing and private balconies — ideal for solo guests and couples.',
        Suite: 'Spacious F2 & F3 apartments with marble dining halls, equipped kitchens, and living salons for families and extended stays.',
        Villa: 'Our expansive 150 m² two-bedroom Royal VIP Apartment with formal dining salon, full kitchen, and private sun terrace.',
      },
    },
    dining: {
      chapter: '03 · Gastronomy & Lounge',
      title: 'Maninine Restaurant & Bar',
      subtitle: 'Candlelit evening plates, botanical warmth, and 24-hour in-suite dining right inside Hotel Dar Diaf.',
      description:
        'From sunlit complimentary hotel breakfasts to brass-lit dinner service beneath our signature botanical wall, Maninine brings Mediterranean seafood, prime seared cuts, and handcrafted bar mocktails directly to your table—or privately to your apartment at any hour.',
      directDesk: 'Restaurant Reservations',
      hoursLabel: 'Service & Room Service',
      hoursValue: 'Daily 07:00 – 23:30 · 24h In-Suite Dining',
      reserveTable: 'Call Maninine',
      inquireDining: 'Request Private Table',
      signaturePlatesTitle: 'From the Maninine Kitchen',
      plates: [
        {
          name: 'Fresh Seasonal Salad Buffet',
          category: 'Daily Buffet',
          image: '/assets/media/maninine-plate-1.jpg',
        },
        {
          name: 'Traditional Algerian Dolma & Mash',
          category: 'House Specialty',
          image: '/assets/media/maninine-plate-2.jpg',
        },
        {
          name: 'Maninine Dining Hall & Pastry Counter',
          category: 'Restaurant Ambiance',
          image: '/assets/media/maninine-plate-3.jpg',
        },
        {
          name: 'Dar Diaf Fresh Garden Salad',
          category: 'Cold Starter',
          image: '/assets/media/maninine-plate-4.jpg',
        },
      ],
      highlights: [
        { label: 'Hotel Breakfast', value: 'Complimentary' },
        { label: 'In-Suite Dining', value: '24 Hours' },
        { label: 'Direct Line', value: '020 35 32 06' },
      ],
    },
    offers: {
      chapter: 'Exclusive Privileges',
      title: 'Current Direct-Booking Offers',
      subtitle: 'Reserved exclusively for guests booking directly with Hotel Dar Diaf Bouchaoui 3.',
      validThrough: 'Valid through',
      reserveWithOffer: 'Reserve with Offer',
      offLabel: 'Off',
    },
    gallery: {
      chapter: '04 · Visual Monograph & Films',
      curatedNote: 'Real on-site films and photography across our exterior facade, lobby, studios, F2/F3 apartments, day & night terraces, jacuzzi suite, and Maninine dining room.',
      filmsHeading: 'Official Property Films',
      filmsSubtitle: 'Step inside Hotel Dar Diaf & Maninine through authentic on-site video tours.',
      watchFilmCta: 'Watch Film',
      films: {
        'architecture-tour': {
          title: 'Inside Hotel Dar Diaf',
          subtitle: 'Full property walkthrough: exterior facade, reception, King studios, F2/F3 marble residences, private terrace & jacuzzi.',
          badge: 'Full Property Tour',
        },
        'lifestyle-dining-reel': {
          title: 'Maninine Gastronomy',
          subtitle: 'Highlights of our romantic setups, private terrace lounger, jacuzzi sanctuary, and chef-plated Maninine cuisine.',
          badge: 'Hotel & Dining Reel',
        },
      },
    },
    properties: {
      chapter: '05 · The Property',
    },
    map: {
      layerDark: 'Dark',
      layerStreet: 'Street Map',
      layerSatellite: 'Satellite',
      layerGoogle: 'Google Maps',
      verifiedPin: 'Verified Entrance · Bouchaoui 3',
      popupDesc: 'Bouchaoui 3, Chéraga · 24/7 Reception & Private Covered Garage.',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      loadingMap: 'Loading map...',
      tileFallback: 'Map imagery could not load on your network. Open Google Maps for exact navigation.',
      landmarksTitle: 'Surrounding Bouchaoui 3 & Algiers',
      landmarks: [
        { name: 'Jardin d’Essai du Hamma', distance: 'El Hamma · ~1.5 km' },
        { name: 'Maqam Echahid', distance: 'El Madania · ~3 km' },
        { name: 'Djamaa El Djazaïr', distance: 'Great Mosque · ~6 km' },
        { name: 'Houari Boumediene Airport', distance: 'ALG · ~12 km' },
      ],
    },
    concierge: {
      chapter: '05 · Concierge & Arrival',
      faqEyebrow: 'Before Your Arrival',
      faqTitle: 'Guest Essentials & Policies',
      testimonialsEyebrow: 'Verified Guest Impressions',
      testimonialsTitle: 'Words From Our Residents',
      shareImpressionBtn: 'Share Your Stay Impression',
      reviewModalTitle: 'Share Your Stay Experience',
      reviewModalSubtitle: 'Authentic guest feedback is reviewed by Hotel Dar Diaf management.',
      reviewName: 'Full Name',
      reviewEmail: 'Email Address (Optional)',
      reviewRef: 'Reservation Reference (Optional)',
      reviewRating: 'Your Rating',
      reviewTitle: 'Headline',
      reviewComment: 'Your Impression',
      reviewSubmit: 'Submit Guest Feedback',
      reviewSuccessTitle: 'Thank You for Your Feedback',
      reviewSuccessBody: 'Your impression has been shared directly with the Hotel Dar Diaf management team.',
      reviewError: 'Please provide your name, a rating, and at least 10 characters of feedback.',
    },
    booking: {
      privilegesTitle: 'Included With Direct Booking',
      privileges: [
        'Complimentary morning breakfast included',
        'Private secured covered garage parking',
        'Free cancellation up to 48 hours prior',
      ],
      promoLabel: 'Promotional Code (Optional)',
      promoPlaceholder: 'Enter offer code',
      unitsAvailable: (count) => `${count} residence(s) available for your dates`,
      unavailableDates: 'Unavailable for selected dates — please adjust dates or residence',
      stepStay: '1. Your Stay',
      stepDetails: '2. Guest Details',
      continueToDetails: 'Continue to Guest Details',
      backToStay: 'Edit Stay',
      optionalExtrasToggle: 'Optional Enhancements & Promo Code',
    },
    mobileBar: {
      fromRate: 'From',
      perNightShort: '/ night',
      directBooking: 'Direct Reservation',
      reserveNow: 'Reserve',
    },
    footer: {
      tagline: '4-star hospitality in Bouchaoui 3, Chéraga, Algiers — refined rooms & suites, complimentary breakfast, on-site parking, and Maninine dining.',
      staffPortal: 'Staff Portal',
      navigationTitle: 'Explore',
      directContactTitle: 'Direct Lines',
      addressTitle: 'Residence Address',
    },
  },

  fr: {
    navServices: 'Services',
    navDining: 'Maninine',
    navLocation: 'Accès',
    hero: {
      eyebrow: 'Hôtel · Bouchaoui 3, Chéraga, Alger',
      checkIn: 'Arrivée',
      checkOut: 'Départ',
      guests: 'Voyageurs',
      checkAvailability: 'Vérifier les Disponibilités',
      directPrivilegeNote: 'Réservation directe : petit-déjeuner offert & garage couvert privé inclus',
      scrollCue: 'Découvrir Hotel Dar Diaf',
      pauseSlideshow: 'Mettre en pause',
      playSlideshow: 'Reprendre la lecture',
      filmMode: 'Film Hôtel',
      photoMode: 'Photos',
      nowPlayingFilm: 'Film Authentique de l’Hôtel',
      watchFullFilm: 'Voir le Film Complet',
      muteFilm: 'Couper le son',
      unmuteFilm: 'Activer le son',
      scenes: {
        exterior: {
          label: 'Façade au Crépuscule',
          detail: '12 Rue Mouloud BELHOUCHAT · Bouchaoui 3',
        },
        'night-terrace': {
          label: 'Terrasse Illuminée de Nuit',
          detail: 'Guirlandes & Vue Nocturne Bouchaoui 3',
        },
        'marble-appart': {
          label: 'Appartements F2 & F3',
          detail: 'Salle à Manger en Marbre & Cuisine Équipée',
        },
        'thirty-30': {
          label: 'Maninine Restaurant & Bar',
          detail: 'Table sur Place & Room Service 24h/24',
        },
        'sun-terrace': {
          label: 'Terrasse Panoramique',
          detail: 'Vue Dégagée sur Bouchaoui 3',
        },
      },
    },
    sanctuary: {
      chapter: '01 · Dar Diaf Bouchaoui',
      title: 'Sérénité & Hospitalité Authentique à Bouchaoui',
      lead: 'Un emplacement privilégié à Alger, à moins de 5 minutes en voiture de la Forêt de Bouchaoui et de la Course de MégaKart de Chéraga.',
      body: 'Situé au Quartier Dar Diaf (16000, Alger), à 4,4 km du Centre Commercial Garden City, à 7,5 km de l’Université d’Alger 3 et à 27 km de l’aéroport Houari Boumediene, Dar Diaf Bouchaoui vous accueille dans un établissement entièrement non-fumeur avec ascenseur, jardin, terrasse et salon de télévision.\n\nProfitez de nos 2 piscines (intérieure et extérieure), de notre Centre Spa & Bien-être, du Restaurant Maninine, de nos salles de conférences et réunions, de notre pavillon de mariage, du WiFi gratuit, du parking gratuit sur place et d’une réception 24h/24 parlant Arabe, Français et Anglais (arrivée après 14h00, départ avant 12h00).',
      quote: 'Une adresse d’exception pour les familles, les voyageurs, les séminaires et les réceptions en quête de calme, de verdure et de raffinement.',
      captionLobby: 'Restaurant Maninine',
      captionResidence: '2 Piscines & Centre Spa',
      pillars: [
        {
          title: '2 Piscines & Centre Spa',
          detail: 'Piscine intérieure, piscine extérieure et Centre Spa & Bien-être dédiés à votre détente.',
          meta: '01 · BIEN-ÊTRE',
        },
        {
          title: 'Restaurant Maninine',
          detail: 'Cuisine algérienne authentique, buffet frais, jardin verdoyant et terrasse.',
          meta: '02 · GASTRONOMIE',
        },
        {
          title: 'Réception 24h/24 & Parking Gratuit',
          detail: 'Équipe trilingue (Arabe, Français, Anglais), WiFi gratuit et parking gratuit sur place.',
          meta: '03 · ACCUEIL',
        },
        {
          title: 'Conférences & Pavillon de Mariage',
          detail: 'Salles de conférences et réunions équipées ainsi qu’un pavillon de mariage dédié.',
          meta: '04 · ÉVÉNEMENTS',
        },
      ],
    },
    rooms: {
      chapter: '02 · Studios, Appartements & VIP',
      flagshipBadge: 'Résidence Mise en Avant',
      availableUnits: (count) => `${count} disponible(s)`,
      exploreResidence: 'Détails',
      exploreAllCta: (count) => `Découvrir les ${count} Résidences`,
      allResidencesNav: (count) => `Les ${count} Résidences`,
      categoriesSummary: (studios, suites, villas) =>
        `${studios} Studios · ${suites} Apparts F2 & F3 · ${villas} Royal VIP`,
      backToHome: 'Retour à l’Accueil',
      catalogEyebrow: 'Collection Complète · Bouchaoui 3',
      catalogTitle: 'Toutes Nos Résidences',
      catalogSubtitle: (count) =>
        `Explorez nos ${count} studios privés, appartements F2 & F3 et suite Royale VIP—tous avec petit-déjeuner offert, garage couvert privé et réception 24h/24.`,
      quickSwitchLabel: 'Changer de Catégorie',
      startingFrom: 'Dès',
      directRateBadge: 'Meilleur Tarif Direct',
      includedStrip: 'Petit-Déjeuner Offert · Garage Couvert Privé · Wi-Fi Haut Débit',
      photoViewsLabel: 'Perspectives Intérieures',
      categoryNotes: {
        All: 'Chaque résidence inclut le petit-déjeuner quotidien, le garage couvert sécurisé et la réception 24h/24.',
        Deluxe: 'Studios King & Twin élégants en bois de chêne avec balcon privé — parfaits pour les séjours solo, affaires ou en couple.',
        Suite: 'Spacieux appartements F2 & F3 avec salle à manger en marbre, cuisine équipée et salon pour les familles et longs séjours.',
        Villa: 'Notre vaste Appartement Royal VIP de 150 m² avec deux chambres, salon de réception, cuisine complète et terrasse privée.',
      },
    },
    dining: {
      chapter: '03 · Gastronomie & Lounge',
      title: 'Maninine Restaurant & Bar',
      subtitle: 'Dîners à la lueur dorée, mur végétal signature et room service 24h/24 au sein de Hotel Dar Diaf.',
      description:
        'Du petit-déjeuner offert aux dîners élégants éclairés au laiton face à notre mur botanique, Maninine marie poissons méditerranéens grillés, pièces de bœuf saisies et mocktails signatures — en salle ou servis directement dans votre appartement.',
      directDesk: 'Réservations Table',
      hoursLabel: 'Service & Room Service',
      hoursValue: 'Tous les jours 07h00 – 23h30 · Room Service 24h/24',
      reserveTable: 'Appeler Maninine',
      inquireDining: 'Demander une Table',
      signaturePlatesTitle: 'La Table Maninine',
      plates: [
        {
          name: 'Buffet de Salades Fraîches',
          category: 'Buffet du Jour',
          image: '/assets/media/maninine-plate-1.jpg',
        },
        {
          name: 'Dolma Traditionnelle & Purée Maison',
          category: 'Spécialité Maison',
          image: '/assets/media/maninine-plate-2.jpg',
        },
        {
          name: 'Salle & Comptoir Pâtisserie Maninine',
          category: 'Ambiance Restaurant',
          image: '/assets/media/maninine-plate-3.jpg',
        },
        {
          name: 'Salade Composée Dar Diaf',
          category: 'Entrée Fraîche',
          image: '/assets/media/maninine-plate-4.jpg',
        },
      ],
      highlights: [
        { label: 'Petit-Déjeuner', value: 'Offert' },
        { label: 'Room Service', value: '24h / 24' },
        { label: 'Ligne Directe', value: '020 35 32 06' },
      ],
    },
    offers: {
      chapter: 'Privilèges Exclusifs',
      title: 'Offres Spéciales en Réservation Directe',
      subtitle: 'Avantages réservés aux clients réservant directement auprès de Hotel Dar Diaf Bouchaoui 3.',
      validThrough: 'Valable jusqu’au',
      reserveWithOffer: 'Profiter de l’Offre',
      offLabel: 'de remise',
    },
    gallery: {
      chapter: '04 · Monographie & Films',
      curatedNote: 'Vidéos et photographies réelles réalisées sur place : façade extérieure, réception, studios, appartements F2/F3, terrasses jour & nuit et restaurant Maninine.',
      filmsHeading: 'Films Officiels de l’Établissement',
      filmsSubtitle: 'Découvrez Hotel Dar Diaf et le restaurant Maninine en vidéo réelle tournée sur place.',
      watchFilmCta: 'Voir la Vidéo',
      films: {
        'architecture-tour': {
          title: 'Visite Complète Hotel Dar Diaf',
          subtitle: 'Façade moderne, hall de réception, studios King, appartements F2/F3 équipés, terrasse panoramique et espace jacuzzi.',
          badge: 'Visite Complète',
        },
        'lifestyle-dining-reel': {
          title: 'Table Maninine',
          subtitle: 'Ambiance romantique, terrasse suspendue, espace détente et dressage gastronomique au restaurant Maninine.',
          badge: 'Hôtel & Gastronomie',
        },
      },
    },
    properties: {
      chapter: '05 · L’Établissement',
    },
    map: {
      layerDark: 'Sombre',
      layerStreet: 'Plan',
      layerSatellite: 'Satellite',
      layerGoogle: 'Google Maps',
      verifiedPin: 'Entrée Vérifiée · Bouchaoui 3',
      popupDesc: 'Bouchaoui 3, Chéraga · Réception 24h/24 & Garage Couvert.',
      zoomIn: 'Zoomer',
      zoomOut: 'Dézoomer',
      loadingMap: 'Chargement de la carte...',
      tileFallback: 'Impossible de charger la carte sur votre réseau. Ouvrez Google Maps pour l’itinéraire exact.',
      landmarksTitle: 'Quartier Bouchaoui 3 & Alger',
      landmarks: [
        { name: 'Jardin d’Essai du Hamma', distance: 'El Hamma · ~1,5 km' },
        { name: 'Maqam Echahid', distance: 'El Madania · ~3 km' },
        { name: 'Djamaa El Djazaïr', distance: 'Grande Mosquée · ~6 km' },
        { name: 'Aéroport Houari Boumediene', distance: 'ALG · ~12 km' },
      ],
    },
    concierge: {
      chapter: '05 · Conciergerie & Arrivée',
      faqEyebrow: 'Préparer Votre Séjour',
      faqTitle: 'Informations Essentielles',
      testimonialsEyebrow: 'Impressions Vérifiées',
      testimonialsTitle: 'Témoignages de Nos Résidents',
      shareImpressionBtn: 'Partager Votre Expérience',
      reviewModalTitle: 'Partagez Votre Avis',
      reviewModalSubtitle: 'Les retours authentiques sont transmis directement à la direction de Hotel Dar Diaf.',
      reviewName: 'Nom Complet',
      reviewEmail: 'E-mail (Facultatif)',
      reviewRef: 'Référence de Réservation (Facultatif)',
      reviewRating: 'Votre Note',
      reviewTitle: 'Titre',
      reviewComment: 'Votre Impression',
      reviewSubmit: 'Envoyer Mon Avis',
      reviewSuccessTitle: 'Merci Pour Votre Retour',
      reviewSuccessBody: 'Votre témoignage a bien été transmis à la direction de Hotel Dar Diaf.',
      reviewError: 'Veuillez indiquer votre nom, une note et au moins 10 caractères.',
    },
    booking: {
      privilegesTitle: 'Inclus en Réservation Directe',
      privileges: [
        'Petit-déjeuner offert chaque matin',
        'Garage couvert privé et sécurisé inclus',
        'Annulation gratuite jusqu’à 48h avant l’arrivée',
      ],
      promoLabel: 'Code Promotionnel (Facultatif)',
      promoPlaceholder: 'Saisir un code',
      unitsAvailable: (count) => `${count} résidence(s) disponible(s) pour vos dates`,
      unavailableDates: 'Indisponible pour ces dates — veuillez ajuster vos dates ou la suite',
      stepStay: '1. Votre Séjour',
      stepDetails: '2. Vos Coordonnées',
      continueToDetails: 'Continuer vers Vos Coordonnées',
      backToStay: 'Modifier le Séjour',
      optionalExtrasToggle: 'Options Sur Mesure & Code Promo',
    },
    mobileBar: {
      fromRate: 'Dès',
      perNightShort: '/ nuit',
      directBooking: 'Réservation Directe',
      reserveNow: 'Réserver',
    },
    footer: {
      tagline: 'Hôtel 4 étoiles à Bouchaoui 3, Chéraga, Alger : chambres et suites raffinées, petit-déjeuner offert, parking privé sur place et restaurant Maninine.',
      staffPortal: 'Portail Personnel',
      navigationTitle: 'Navigation',
      directContactTitle: 'Lignes Directes',
      addressTitle: 'Adresse',
    },
  },

  ar: {
    navServices: 'الخدمات',
    navDining: 'مطعم Maninine',
    navLocation: 'الموقع',
    hero: {
      eyebrow: 'فندق · بوشاوي 3، الشراقة، الجزائر العاصمة',
      checkIn: 'تاريخ الوصول',
      checkOut: 'تاريخ المغادرة',
      guests: 'النزلاء',
      checkAvailability: 'التحقق من التوفر',
      directPrivilegeNote: 'يشمل الحجز المباشر فطوراً مجانياً وموقف سيارات داخلياً خاصاً',
      scrollCue: 'اكتشف فندق دار الضياف',
      pauseSlideshow: 'إيقاف مؤقت',
      playSlideshow: 'تشغيل العرض',
      filmMode: 'فيديو الفندق',
      photoMode: 'جولة صور',
      nowPlayingFilm: 'جولة مصورة حقيقية للفندق',
      watchFullFilm: 'مشاهدة الجولة كاملة',
      muteFilm: 'كتم الصوت',
      unmuteFilm: 'تشغيل الصوت',
      scenes: {
        exterior: {
          label: 'الواجهة المسائية للفندق',
          detail: '05 شارع مولود بلحوشات · بوشاوي 3، الشراقة',
        },
        'night-terrace': {
          label: 'التراس الليلي المضيء',
          detail: 'أضواء دافئة وإطلالة بوشاوي 3، الشراقة ليلاً',
        },
        'marble-appart': {
          label: 'شقق F2 و F3 الفسيحة',
          detail: 'قاعة طعام رخامية ومطبخ مجهز',
        },
        'thirty-30': {
          label: 'مطعم وبار Maninine',
          detail: 'مأكولات راقية وخدمة غرف 24 ساعة',
        },
        'sun-terrace': {
          label: 'التراس البانورامي المشمس',
          detail: 'إطلالة مفتوحة على بوشاوي 3، الشراقة',
        },
      },
    },
    sanctuary: {
      chapter: '01 · فندق دار الضياف بوشاوي',
      title: 'السكينة والضيافة الجزائرية الأصيلة في بوشاوي',
      lead: 'موقع مميز في قلب الجزائر العاصمة، على بُعد أقل من 5 دقائق بالسيارة من غابة بوشاوي وحلبة ميغاكارت الشراقة.',
      body: 'يقع فندق دار الضياف بوشاوي في حي دار الضياف (16000، الجزائر)، على بُعد 4.4 كم من مركز غاردن سيتي التجاري و7.5 كم من جامعة الجزائر 3 و27 كم من مطار هواري بومدين، في مبنى خالٍ تماماً من التدخين مزود بمصعد وحديقة وتراس وصالون تلفاز.\n\nاستمتعوا بمسبحين (داخلي وخارجي)، ومركز سبا وعافية، ومطعم مانينين، وقاعات المؤتمرات والاجتماعات، وجناح الأعراس، وواي فاي مجاني، وموقف سيارات مجاني في الموقع، واستقبال على مدار 24 ساعة بالعربية والفرنسية والإنجليزية (الوصول بعد 14:00 والمغادرة قبل 12:00).',
      quote: 'عنوان مثالي للعائلات والمسافرين ورجال الأعمال وحفلات الزفاف الباحثين عن الهدوء والطبيعة والخدمة الراقية.',
      captionLobby: 'مطعم مانينين',
      captionResidence: 'مسبحان ومركز السبا',
      pillars: [
        {
          title: 'مسبحان ومركز سبا',
          detail: 'مسبح داخلي ومسبح خارجي مع مركز سبا وعافية متكامل للاسترخاء.',
          meta: '01 · العافية',
        },
        {
          title: 'مطعم مانينين',
          detail: 'أطباق جزائرية أصيلة، بوفيه طازج، حديقة خضراء وتراس هادئ.',
          meta: '02 · المطعم',
        },
        {
          title: 'استقبال 24/7 وموقف مجاني',
          detail: 'طاقم يتحدث العربية والفرنسية والإنجليزية، واي فاي مجاني وموقف سيارات مجاني.',
          meta: '03 · الاستقبال',
        },
        {
          title: 'المؤتمرات وجناح الأعراس',
          detail: 'قاعات مجهزة للمؤتمرات والاجتماعات بالإضافة إلى جناح مخصص للأعراس.',
          meta: '04 · المناسبات',
        },
      ],
    },
    rooms: {
      chapter: '02 · الاستوديوهات والشقق وVIP',
      flagshipBadge: 'إقامة مميزة',
      availableUnits: (count) => `${count} متاح`,
      exploreResidence: 'التفاصيل',
      exploreAllCta: (count) => `استكشف جميع الإقامات (${count})`,
      allResidencesNav: (count) => `جميع الإقامات (${count})`,
      categoriesSummary: (studios, suites, villas) =>
        `${studios} استوديوهات · ${suites} شقق F2 وF3 · ${villas} جناح ملكي VIP`,
      backToHome: 'العودة إلى الرئيسية',
      catalogEyebrow: 'مجموعة الإقامات الكاملة · بوشاوي 3، الشراقة',
      catalogTitle: 'جميع الإقامات والأجنحة',
      catalogSubtitle: (count) =>
        `تصفح كافة الإقامات (${count}) من استوديوهات وشقق F2 وF3 والأجنحة الملكية VIP، مع إفطار يومي مجاني ومرآب مغطى واستقبال على مدار الساعة.`,
      quickSwitchLabel: 'تصفح حسب الفئة',
      startingFrom: 'ابتداءً من',
      directRateBadge: 'أفضل سعر مباشر',
      includedStrip: 'إفطار صباحي مجاني · مرآب داخلي خاص · إنترنت فائق السرعة',
      photoViewsLabel: 'نظرة على المساحات الداخلية',
      categoryNotes: {
        All: 'تشمل كل وحدة إفطاراً صباحياً يومياً، مرآباً مغطى ومجاني واستقبالاً على مدار الساعة.',
        Deluxe: 'استوديوهات كينغ وتوأم أنيقة بتفاصيل خشب البلوط وشرفة خاصة — مثالية للأزواج ورحلات العمل.',
        Suite: 'شقق F2 و F3 فسيحة تضم صالوناً وقاعة طعام رخامية ومطبخاً مجهزاً للعائلات والإقامات الطويلة.',
        Villa: 'الشقة الملكية VIP الفسيحة بمساحة 150 م² مع غرفتي نوم وصالون استقبال ومطبخ كامل وتراس خاص.',
      },
    },
    dining: {
      chapter: '03 · فن الطهي واللاونج',
      title: 'مطعم وبار Maninine',
      subtitle: 'أمسيات عشاء راقية، أجواء نباتية دافئة، وخدمة غرف على مدار الساعة داخل الفندق.',
      description:
        'من الإفطار الصباحي المجاني إلى أمسيات العشاء الهادئة بإضاءتها الدافئة أمام الجدار النباتي المميز، يقدم مطعم Maninine أشهى الأسماك المتوسطية المشوية وقطع اللحم الفاخرة والمشروبات الخاصة في القاعة أو مباشرة إلى شقتكم.',
      directDesk: 'حجز الطاولات',
      hoursLabel: 'أوقات الخدمة وخدمة الغرف',
      hoursValue: 'يومياً 07:00 – 23:30 · خدمة الغرف 24 ساعة',
      reserveTable: 'الاتصال بـ Maninine',
      inquireDining: 'طلب حجز طاولة',
      signaturePlatesTitle: 'مختارات مطبخ Maninine',
      plates: [
        {
          name: 'بوفيه السلطات الموسمية الطازجة',
          category: 'بوفيه يومي',
          image: '/assets/media/maninine-plate-1.jpg',
        },
        {
          name: 'دولمة جزائرية تقليدية مع بوري',
          category: 'طبق المطبخ المميز',
          image: '/assets/media/maninine-plate-2.jpg',
        },
        {
          name: 'قاعة وركن الحلويات في مطعم مانينين',
          category: 'أجواء المطعم',
          image: '/assets/media/maninine-plate-3.jpg',
        },
        {
          name: 'سلطة دار الضياف الطازجة',
          category: 'مقبلات طازجة',
          image: '/assets/media/maninine-plate-4.jpg',
        },
      ],
      highlights: [
        { label: 'إفطار الفندق', value: 'مجاني' },
        { label: 'خدمة الغرف', value: '24 ساعة' },
        { label: 'الخط المباشر', value: '020 35 32 06' },
      ],
    },
    offers: {
      chapter: 'امتيازات حصرية',
      title: 'عروض الحجز المباشر الحالية',
      subtitle: 'مزايا مخصصة للنزلاء الذين يحجزون مباشرة عبر موقع فندق دار الضياف.',
      validThrough: 'صالح حتى',
      reserveWithOffer: 'احجز بهذا العرض',
      offLabel: 'خصم',
    },
    gallery: {
      chapter: '04 · المعرض والفيديوهات',
      curatedNote: 'فيديوهات وصور حقيقية التُقطت في الموقع: الواجهة الخارجية، الاستقبال، الاستوديوهات، شقق F2 وF3، التراس النهاري والليلي ومطعم Maninine.',
      filmsHeading: 'فيديوهات الفندق الرسمية',
      filmsSubtitle: 'تجوّل داخل فندق دار الضياف ومطعم Maninine عبر فيديوهات حقيقية مصوّرة في الموقع.',
      watchFilmCta: 'مشاهدة الفيديو',
      films: {
        'architecture-tour': {
          title: 'جولة شاملة داخل فندق دار الضياف',
          subtitle: 'الواجهة العصرية، بهو الاستقبال، الاستوديوهات، شقق F2 وF3 المجهزة، التراس الخاص وجناح الجاكوزي.',
          badge: 'جولة شاملة',
        },
        'lifestyle-dining-reel': {
          title: 'مطعم Maninine',
          subtitle: 'لقطات من التجهيزات الرومانسية، أرجوحة التراس، الجاكوزي وتقديم أطباق الشيف في Maninine.',
          badge: 'الفندق والمطعم',
        },
      },
    },
    properties: {
      chapter: '05 · مرافق الفندق',
    },
    map: {
      layerDark: 'داكنة',
      layerStreet: 'الشوارع',
      layerSatellite: 'قمر صناعي',
      layerGoogle: 'خرائط جوجل',
      verifiedPin: 'موقع المدخل الموثّق · بوشاوي 3، الشراقة',
      popupDesc: '12 شارع مولود بلحوشات، بوشاوي 3، الشراقة · استقبال 24/7 ومرآب داخلي مغطى.',
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      loadingMap: 'جارٍ تحميل الخريطة...',
      tileFallback: 'تعذر تحميل طبقة الخريطة. افتح خرائط جوجل للحصول على الاتجاهات الدقيقة.',
      landmarksTitle: 'معالم بوشاوي 3، الشراقة والجزائر العاصمة',
      landmarks: [
        { name: 'حديقة التجارب بالحامة', distance: 'الحامة · ~1.5 كم' },
        { name: 'مقام الشهيد', distance: 'المدنية · ~3 كم' },
        { name: 'جامع الجزائر الأعظم', distance: 'المحمدية · ~6 كم' },
        { name: 'مطار هواري بومدين الدولي', distance: 'ALG · ~12 كم' },
      ],
    },
    concierge: {
      chapter: '05 · الكونسيرج والوصول',
      faqEyebrow: 'قبل وصولكم',
      faqTitle: 'الأسئلة الشائعة وسياسات الإقامة',
      testimonialsEyebrow: 'انطباعات نزلاء موثّقة',
      testimonialsTitle: 'آراء ضيوف فندق دار الضياف',
      shareImpressionBtn: 'شاركنا انطباع إقامتك',
      reviewModalTitle: 'شاركنا تجربتك في الفندق',
      reviewModalSubtitle: 'تصل ملاحظاتكم الحقيقية مباشرة إلى إدارة فندق دار الضياف.',
      reviewName: 'الاسم الكامل',
      reviewEmail: 'البريد الإلكتروني (اختياري)',
      reviewRef: 'رقم الحجز (اختياري)',
      reviewRating: 'تقييمك',
      reviewTitle: 'عنوان الانطباع',
      reviewComment: 'تجربتك معنا',
      reviewSubmit: 'إرسال التقييم',
      reviewSuccessTitle: 'شكراً لمشاركتك رأيك',
      reviewSuccessBody: 'تم إرسال انطباعك مباشرة إلى فريق إدارة فندق دار الضياف.',
      reviewError: 'يرجى إدخال الاسم والتقييم وكتابة 10 أحرف على الأقل.',
    },
    booking: {
      privilegesTitle: 'مزايا الحجز المباشر',
      privileges: [
        'إفطار صباحي مجاني مشمول',
        'مرآب داخلي مغطى ومؤمّن مجاناً',
        'إلغاء مجاني حتى 48 ساعة قبل الوصول',
      ],
      promoLabel: 'رمز العرض الترويجي (اختياري)',
      promoPlaceholder: 'أدخل رمز العرض',
      unitsAvailable: (count) => `يتوفر ${count} وحدة/شقة لهذه التواريخ`,
      unavailableDates: 'غير متوفر للتواريخ المختارة — يرجى تعديل التواريخ أو اختيار وحدة أخرى',
      stepStay: '1. تفاصيل الإقامة',
      stepDetails: '2. بيانات النزيل',
      continueToDetails: 'المتابعة إلى بيانات النزيل',
      backToStay: 'تعديل الإقامة',
      optionalExtrasToggle: 'إضافات اختيارية ورمز الخصم',
    },
    mobileBar: {
      fromRate: 'من',
      perNightShort: '/ ليلة',
      directBooking: 'حجز مباشر',
      reserveNow: 'احجز الآن',
    },
    footer: {
      tagline: 'فندق 4 نجوم في قلب بوشاوي 3، الشراقة بالجزائر العاصمة: غرف وأجنحة راقية، إفطار مجاني، موقف سيارات خاص ومطعم Maninine.',
      staffPortal: 'بوابة الموظفين',
      navigationTitle: 'الأقسام',
      directContactTitle: 'أرقام التواصل المباشر',
      addressTitle: 'العنوان',
    },
  },
};
