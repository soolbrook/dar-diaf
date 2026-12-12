import type { GalleryCategory, RoomCategory } from '../data/hotelData';

export type Language = 'en' | 'fr' | 'ar';

export interface LanguageMeta {
  code: Language;
  shortLabel: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'ar', shortLabel: 'عر', nativeName: 'العربية', dir: 'rtl' },
];

export interface TranslationDictionary {
  brand: {
    subtitle: string;
    fullName: string;
    address: string;
    shortAddress: string;
  };
  nav: {
    home: string;
    rooms: string;
    gallery: string;
    properties: string;
    contact: string;
    bookNow: string;
    bookYourStay: string;
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
    backToTop: string;
    backToTopShort: string;
  };
  hero: {
    line1: string;
    line2: string;
    line3: string;
    subtitle: string;
    bookStay: string;
    viewRooms: string;
    checkInOutLabel: string;
    checkInOutValue: string;
    locationLabel: string;
    receptionLabel: string;
  };
  rooms: {
    title: string;
    subtitle: string;
    showFeatured: string;
    viewAll: (count: number) => string;
    allResidences: string;
    categories: Record<RoomCategory, string>;
    perNight: string;
    guests: (count: number) => string;
    upToGuests: (count: number) => string;
    bookThisRoom: string;
    viewDetailsAria: (name: string) => string;
    residenceInclusions: string;
    freeCancellation: string;
    close: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    all: string;
    categories: Record<GalleryCategory, string>;
    showFewer: string;
    viewAllPhotos: (count: number, categoryLabel: string | null) => string;
    closeViewer: string;
    prevPhoto: string;
    nextPhoto: string;
  };
  properties: {
    title: string;
    subtitle: string;
    overview: string;
    reserveStay: string;
    inquire: string;
    inquiryPrefix: string;
  };
  contact: {
    confirmedEyebrow: string;
    upcomingTitle: string;
    activeBookings: (count: number) => string;
    refLabel: string;
    to: string;
    nights: (count: number) => string;
    adults: (count: number) => string;
    children: (count: number) => string;
    taxesIncluded: string;
    cancel: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    addressLabel: string;
    openInMaps: string;
    receptionLabel: string;
    restaurantLabel: string;
    emailLabel: string;
    messageReceivedTitle: string;
    messageReceivedBody: (name: string, email: string) => string;
    sendAnother: string;
    formTitle: string;
    formSubtitle: string;
    fullName: string;
    emailAddress: string;
    subject: string;
    subjectPlaceholder: string;
    message: string;
    messagePlaceholder: string;
    sendMessage: string;
    errName: string;
    errEmail: string;
    errMessage: string;
  };
  map: {
    eyebrow: string;
    title: string;
    satelliteView: string;
    mapView: string;
    directions: string;
    centerOnHotel: string;
    getDirections: string;
    openInGoogleMaps: string;
    receptionPrefix: string;
    coordinatesPrefix: string;
    garageNote: string;
    termsPrefix: string;
    termsLink: string;
  };
  booking: {
    eyebrow: string;
    titleConfirm: string;
    titleReserve: string;
    confirmationNumber: string;
    welcomeMessage: (name: string) => string;
    receiptPrepared: string;
    residence: string;
    stayDates: string;
    guestsLabel: string;
    totalReserved: string;
    returnButton: string;
    selectResidence: string;
    perNightShort: string;
    upToShort: (count: number) => string;
    checkInDate: string;
    checkOutDate: string;
    adultsLabel: string;
    childrenLabel: string;
    addonsTitle: string;
    guestDetailsTitle: string;
    fullName: string;
    emailAddress: string;
    telephone: string;
    requestsLabel: string;
    requestsPlaceholder: string;
    staySummary: string;
    enhancementsSummary: (count: number) => string;
    taxesFee: string;
    estimatedTotal: string;
    confirmButton: string;
    policyNote: string;
    errNights: string;
    errCapacity: (max: number) => string;
    errGuestName: string;
    errGuestEmail: string;
    errGuestPhone: string;
  };
  footer: {
    googleMaps: string;
    instagram: string;
    facebook: string;
    reserveStay: string;
    rightsReserved: (year: number) => string;
    receptionShort: string;
    restaurantShort: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    brand: {
      subtitle: 'Hôtel · Bouchaoui 3',
      fullName: 'Hotel Dar Diaf',
      address: 'Bouchaoui 3, Chéraga, Alger',
      shortAddress: 'Bouchaoui 3, Chéraga, Alger',
    },
    nav: {
      home: 'Home',
      rooms: 'Rooms',
      gallery: 'Gallery',
      properties: 'Properties',
      contact: 'Contact',
      bookNow: 'Book Now',
      bookYourStay: 'Book Your Stay',
      languageLabel: 'Select language',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      backToTop: 'Back to top',
      backToTopShort: 'Top',
    },
    hero: {
      line1: 'A Stay',
      line2: 'Beyond',
      line3: 'Expectations.',
      subtitle:
        'Discover the perfect harmony of refined hospitality, exceptional dining, and ultimate relaxation at Soltane.',
      bookStay: 'Book Your Stay',
      viewRooms: 'View Accommodations',
      checkInOutLabel: 'Check-in / Out',
      checkInOutValue: '14:00 / 12:00 · 24/7 Reception',
      locationLabel: 'Location',
      receptionLabel: 'Reception Desk',
    },
    rooms: {
      title: 'Studios, Apartments & VIP Suites',
      subtitle:
        'Each Hotel Dar Diaf studio and apartment combines residential independence with complimentary morning breakfast, private covered parking, and 24/7 reception.',
      showFeatured: 'Show Selected Units',
      viewAll: (count) => `View All ${count} Residences`,
      allResidences: 'All Residences',
      categories: {
        Deluxe: 'Studios',
        Suite: 'F2 & F3 Apparts',
        Villa: 'VIP & Royal',
      },
      perNight: 'Per Night',
      guests: (count) => `${count} ${count === 1 ? 'Guest' : 'Guests'}`,
      upToGuests: (count) => `Up to ${count} Guests`,
      bookThisRoom: 'Book This Room',
      viewDetailsAria: (name) => `View full details for ${name}`,
      residenceInclusions: 'Room Amenities',
      freeCancellation: 'Complimentary cancellation up to 48 hours before check-in.',
      close: 'Close',
    },
    gallery: {
      eyebrow: 'Inside Hotel Dar Diaf',
      title: 'Hotel Gallery',
      subtitle:
        'Step inside our Bouchaoui 3 bedrooms, marble dining suites, modern bathrooms, Maninine Restaurant & Bar, and sun terrace.',
      all: 'All',
      categories: {
        Exterior: 'Exterior',
        'Hotel Interior': 'Hotel Interior',
        Reception: 'Reception',
        Bedrooms: 'Bedrooms',
        'Living & Dining': 'Living & Dining',
        Bathrooms: 'Bathrooms',
        Restaurant: 'Restaurant',
        Terrace: 'Terrace',
        Hammam: 'Hammam',
        Conference: 'Conference',
        Gym: 'Gym',
      },
      showFewer: 'Show Fewer Photos',
      viewAllPhotos: (count, cat) =>
        cat ? `View All ${count} ${cat} Photos` : `View All ${count} Photos`,
      closeViewer: 'Close photo viewer',
      prevPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
    },
    properties: {
      title: 'Hôtel, Dining & Experiences',
      subtitle:
        'Discover our Bouchaoui 3 appart-hôtel residences, on-site Maninine Restaurant & Bar, and tailored 24/7 hospitality.',
      overview: 'Property Overview',
      reserveStay: 'Reserve Stay',
      inquire: 'Inquire',
      inquiryPrefix: 'Private inquiry',
    },
    contact: {
      confirmedEyebrow: 'Confirmed Reservations',
      upcomingTitle: 'Your Upcoming Hotel Dar Diaf Stay',
      activeBookings: (count) => `${count} active ${count === 1 ? 'booking' : 'bookings'}`,
      refLabel: 'Ref',
      to: 'to',
      nights: (count) => `${count} ${count === 1 ? 'night' : 'nights'}`,
      adults: (count) => `${count} ${count === 1 ? 'Adult' : 'Adults'}`,
      children: (count) => `${count} ${count === 1 ? 'Child' : 'Children'}`,
      taxesIncluded: 'Taxes & fees included',
      cancel: 'Cancel',
      eyebrow: 'Reception & Dining Desk',
      title: 'Plan Your Stay in Bouchaoui 3',
      subtitle:
        'Reach our reception desk for apartment bookings, airport transfers, or bespoke celebration setups, or call Maninine directly for table reservations.',
      addressLabel: 'Hotel Address',
      openInMaps: 'Open in Google Maps',
      receptionLabel: 'Reception (24/7)',
      restaurantLabel: 'Restaurant (Maninine)',
      emailLabel: 'Email',
      messageReceivedTitle: 'Concierge Message Received',
      messageReceivedBody: (name, email) =>
        `Thank you, ${name}. A Hotel Dar Diaf guest relations specialist will reply to ${email} shortly.`,
      sendAnother: 'Send Another Inquiry',
      formTitle: 'Send a Direct Inquiry',
      formSubtitle: 'Share dates, group preferences, or special occasion requests.',
      fullName: 'Full Name',
      emailAddress: 'Email Address',
      subject: 'Subject',
      subjectPlaceholder: 'Appart Stay, Maninine Table Reservation, or Celebration Setup',
      message: 'Message',
      messagePlaceholder: 'Tell our concierge how we may tailor your stay...',
      sendMessage: 'Send Message',
      errName: 'Please enter your full name.',
      errEmail: 'Please provide a valid email address.',
      errMessage: 'Please include at least a brief message (10+ characters) for our reception desk.',
    },
    map: {
      eyebrow: 'Hotel Location',
      title: 'Find Us in Bouchaoui 3, Chéraga, Algiers',
      satelliteView: 'Satellite View',
      mapView: 'Map View',
      directions: 'Directions',
      centerOnHotel: 'Center on Hotel',
      getDirections: 'Get Directions',
      openInGoogleMaps: 'Open in Google Maps',
      receptionPrefix: 'Reception',
      coordinatesPrefix: 'Coordinates',
      garageNote: 'Free on-site private parking · Metro & train access nearby',
      termsPrefix: 'Map features subject to',
      termsLink: 'Google Maps Terms',
    },
    booking: {
      eyebrow: 'Hotel Dar Diaf Reservations',
      titleConfirm: 'Reservation Confirmed',
      titleReserve: 'Reserve Your Stay',
      confirmationNumber: 'Confirmation Number',
      welcomeMessage: (name) => `We look forward to welcoming you, ${name}.`,
      receiptPrepared: 'An itinerary receipt has been prepared for',
      residence: 'Residence',
      stayDates: 'Stay Dates',
      guestsLabel: 'Guests',
      totalReserved: 'Total Reserved',
      returnButton: 'Return to Hotel Dar Diaf',
      selectResidence: 'Select a Room',
      perNightShort: 'night',
      upToShort: (count) => `up to ${count} guests`,
      checkInDate: 'Check-in Date',
      checkOutDate: 'Check-out Date',
      adultsLabel: 'Adults',
      childrenLabel: 'Children',
      addonsTitle: 'Curated Enhancements (Optional)',
      guestDetailsTitle: 'Primary Guest Details',
      fullName: 'Full Name',
      emailAddress: 'Email Address',
      telephone: 'Telephone',
      requestsLabel: 'Arrival Notes or Special Requests (Optional)',
      requestsPlaceholder: 'Feather-free pillows, evening arrival, anniversary setup...',
      staySummary: 'Stay Summary',
      enhancementsSummary: (count) => `Curated enhancements (${count})`,
      taxesFee: 'Resort taxes & hospitality fee (12%)',
      estimatedTotal: 'Estimated Total',
      confirmButton: 'Confirm Reservation',
      policyNote:
        'No immediate charge. Complimentary breakfast for all registered guests and free cancellation up to 48 hours prior to arrival.',
      errNights: 'Check-out date must be at least one night after check-in.',
      errCapacity: (max) => `This residence accommodates up to ${max} guests.`,
      errGuestName: 'Please enter the primary guest name.',
      errGuestEmail: 'Please enter a valid email address for confirmation.',
      errGuestPhone: 'Please provide a contact telephone number.',
    },
    footer: {
      googleMaps: 'Google Maps',
      instagram: 'Instagram',
      facebook: 'Facebook',
      reserveStay: 'Reserve Stay',
      rightsReserved: (year) => `© ${year} Hotel Dar Diaf. All rights reserved.`,
      receptionShort: 'Reception',
      restaurantShort: 'Restaurant',
    },
  },

  fr: {
    brand: {
      subtitle: 'Hôtel · Bouchaoui 3',
      fullName: 'Hotel Dar Diaf',
      address: 'Bouchaoui 3, Chéraga, Alger',
      shortAddress: 'Bouchaoui 3, Chéraga, Alger',
    },
    nav: {
      home: 'Accueil',
      rooms: 'Chambres',
      gallery: 'Galerie',
      properties: 'Espaces',
      contact: 'Contact',
      bookNow: 'Réserver',
      bookYourStay: 'Réserver Votre Séjour',
      languageLabel: 'Choisir la langue',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      backToTop: 'Retour en haut',
      backToTopShort: 'Haut',
    },
    hero: {
      line1: 'Un Séjour',
      line2: 'Au-Delà',
      line3: 'de Vos Attentes.',
      subtitle:
        'Découvrez l’harmonie parfaite entre hospitalité raffinée, gastronomie d’exception et détente absolue au Soltane.',
      bookStay: 'Réserver Votre Séjour',
      viewRooms: 'Voir les Hébergements',
      checkInOutLabel: 'Arrivée / Départ',
      checkInOutValue: '14h00 / 12h00 · Réception 24h/24',
      locationLabel: 'Adresse',
      receptionLabel: 'Réception',
    },
    rooms: {
      title: 'Studios, Appartements & Suites VIP',
      subtitle:
        'Chaque studio et appartement Hotel Dar Diaf associe indépendance résidentielle, petit-déjeuner offert, garage couvert privé et accueil 24h/24.',
      showFeatured: 'Voir la Sélection',
      viewAll: (count) => `Voir les ${count} Résidences`,
      allResidences: 'Toutes les Résidences',
      categories: {
        Deluxe: 'Studios',
        Suite: 'Apparts F2 & F3',
        Villa: 'VIP & Royal',
      },
      perNight: 'Par Nuit',
      guests: (count) => `${count} ${count === 1 ? 'Personne' : 'Personnes'}`,
      upToGuests: (count) => `Jusqu'à ${count} Personnes`,
      bookThisRoom: 'Réserver cette Chambre',
      viewDetailsAria: (name) => `Voir les détails de ${name}`,
      residenceInclusions: 'Équipements de la Chambre',
      freeCancellation: "Annulation gratuite jusqu'à 48 heures avant l'arrivée.",
      close: 'Fermer',
    },
    gallery: {
      eyebrow: 'Au Cœur de Hotel Dar Diaf',
      title: "Galerie de l'Hôtel",
      subtitle:
        'Découvrez nos chambres à Bouchaoui 3, nos salons et salles à manger en marbre, nos salles de bain modernes, le restaurant Maninine et la terrasse.',
      all: 'Tout',
      categories: {
        Exterior: 'Façade',
        'Hotel Interior': 'Intérieur de l’Hôtel',
        Reception: 'Réception',
        Bedrooms: 'Chambres',
        'Living & Dining': 'Salon & Cuisine',
        Bathrooms: 'Salles de Bain',
        Restaurant: 'Restaurant',
        Terrace: 'Terrasse',
        Hammam: 'Hammam',
        Conference: 'Conférence',
        Gym: 'Salle de Sport',
      },
      showFewer: 'Afficher Moins',
      viewAllPhotos: (count, cat) =>
        cat ? `Voir les ${count} Photos (${cat})` : `Voir les ${count} Photos`,
      closeViewer: "Fermer l'aperçu",
      prevPhoto: 'Photo précédente',
      nextPhoto: 'Photo suivante',
    },
    properties: {
      title: 'Hôtel, Gastronomie & Expériences',
      subtitle:
        'Découvrez nos appartements hôteliers à Bouchaoui 3, le restaurant & bar Maninine sur place et notre accueil disponible 24h/24.',
      overview: 'Présentation',
      reserveStay: 'Réserver un Séjour',
      inquire: 'Nous Écrire',
      inquiryPrefix: 'Demande privée',
    },
    contact: {
      confirmedEyebrow: 'Réservations Confirmées',
      upcomingTitle: 'Votre Prochain Séjour au Hotel Dar Diaf',
      activeBookings: (count) =>
        `${count} ${count === 1 ? 'réservation active' : 'réservations actives'}`,
      refLabel: 'Réf',
      to: 'au',
      nights: (count) => `${count} ${count === 1 ? 'nuit' : 'nuits'}`,
      adults: (count) => `${count} ${count === 1 ? 'Adulte' : 'Adultes'}`,
      children: (count) => `${count} ${count === 1 ? 'Enfant' : 'Enfants'}`,
      taxesIncluded: 'Taxes et frais inclus',
      cancel: 'Annuler',
      eyebrow: 'Réception & Restaurant',
      title: 'Organisez Votre Séjour à Bouchaoui 3',
      subtitle:
        'Contactez notre réception pour vos réservations d’appartements, transferts aéroport ou décorations romantiques, ou appelez Maninine pour réserver votre table.',
      addressLabel: "Adresse de l'Hôtel",
      openInMaps: 'Ouvrir dans Google Maps',
      receptionLabel: 'Réception (24h/24)',
      restaurantLabel: 'Restaurant (Maninine)',
      emailLabel: 'E-mail',
      messageReceivedTitle: 'Message Bien Reçu',
      messageReceivedBody: (name, email) =>
        `Merci, ${name}. Un conseiller Hotel Dar Diaf vous répondra très prochainement à l'adresse ${email}.`,
      sendAnother: 'Envoyer un Autre Message',
      formTitle: 'Envoyer une Demande Directe',
      formSubtitle: 'Indiquez vos dates, vos préférences ou toute demande particulière.',
      fullName: 'Nom Complet',
      emailAddress: 'Adresse E-mail',
      subject: 'Objet',
      subjectPlaceholder: 'Séjour Appart, Table au Maninine ou Décoration Romantique',
      message: 'Message',
      messagePlaceholder: 'Dites-nous comment personnaliser votre séjour...',
      sendMessage: 'Envoyer le Message',
      errName: 'Veuillez saisir votre nom complet.',
      errEmail: 'Veuillez saisir une adresse e-mail valide.',
      errMessage: 'Veuillez écrire un bref message (10 caractères minimum) pour notre réception.',
    },
    map: {
      eyebrow: "Localisation de l'Hôtel",
      title: 'Nous Trouver à Bouchaoui 3, Chéraga, Alger',
      satelliteView: 'Vue Satellite',
      mapView: 'Vue Plan',
      directions: 'Itinéraire',
      centerOnHotel: "Centrer sur l'Hôtel",
      getDirections: "Obtenir l'Itinéraire",
      openInGoogleMaps: 'Ouvrir dans Google Maps',
      receptionPrefix: 'Réception',
      coordinatesPrefix: 'Coordonnées',
      garageNote: 'Parking privé gratuit sur place · Métro & gare à proximité',
      termsPrefix: 'Carte soumise aux',
      termsLink: 'Conditions Google Maps',
    },
    booking: {
      eyebrow: 'Réservations Hotel Dar Diaf',
      titleConfirm: 'Réservation Confirmée',
      titleReserve: 'Réserver Votre Séjour',
      confirmationNumber: 'Numéro de Confirmation',
      welcomeMessage: (name) => `Nous avons hâte de vous accueillir, ${name}.`,
      receiptPrepared: 'Un récapitulatif de séjour a été préparé pour',
      residence: 'Résidence',
      stayDates: 'Dates du Séjour',
      guestsLabel: 'Voyageurs',
      totalReserved: 'Total Estimé',
      returnButton: 'Retour à Hotel Dar Diaf',
      selectResidence: 'Choisir une Chambre',
      perNightShort: 'nuit',
      upToShort: (count) => `jusqu'à ${count} pers.`,
      checkInDate: "Date d'Arrivée",
      checkOutDate: 'Date de Départ',
      adultsLabel: 'Adultes',
      childrenLabel: 'Enfants',
      addonsTitle: 'Options Sur Mesure (Facultatif)',
      guestDetailsTitle: 'Coordonnées du Voyageur Principal',
      fullName: 'Nom Complet',
      emailAddress: 'Adresse E-mail',
      telephone: 'Téléphone',
      requestsLabel: 'Heure d’arrivée ou demandes spéciales (Facultatif)',
      requestsPlaceholder: 'Arrivée tardive, décoration anniversaire, oreillers supplémentaires...',
      staySummary: 'Résumé du Séjour',
      enhancementsSummary: (count) => `Options sélectionnées (${count})`,
      taxesFee: 'Taxes de séjour et frais hôteliers (12%)',
      estimatedTotal: 'Total Estimé',
      confirmButton: 'Confirmer la Réservation',
      policyNote:
        'Aucun paiement immédiat. Petit-déjeuner offert pour tous les clients et annulation gratuite jusqu’à 48h avant l’arrivée.',
      errNights: 'La date de départ doit être au moins une nuit après l’arrivée.',
      errCapacity: (max) => `Cette résidence peut accueillir jusqu'à ${max} personnes.`,
      errGuestName: 'Veuillez saisir le nom du client principal.',
      errGuestEmail: 'Veuillez saisir une adresse e-mail valide pour la confirmation.',
      errGuestPhone: 'Veuillez indiquer un numéro de téléphone de contact.',
    },
    footer: {
      googleMaps: 'Google Maps',
      instagram: 'Instagram',
      facebook: 'Facebook',
      reserveStay: 'Réserver',
      rightsReserved: (year) => `© ${year} Hotel Dar Diaf. Tous droits réservés.`,
      receptionShort: 'Réception',
      restaurantShort: 'Restaurant',
    },
  },

  ar: {
    brand: {
      subtitle: 'فندق · بوشاوي 3، الشراقة',
      fullName: 'فندق دار الضياف',
      address: '12 شارع مولود بلحوشات، بوشاوي 3، الشراقة، الجزائر العاصمة',
      shortAddress: '12 شارع مولود بلحوشات، بوشاوي 3، الشراقة، الجزائر',
    },
    nav: {
      home: 'الرئيسية',
      rooms: 'الغرف',
      gallery: 'المعرض',
      properties: 'المرافق',
      contact: 'اتصل بنا',
      bookNow: 'احجز الآن',
      bookYourStay: 'احجز إقامتك',
      languageLabel: 'اختر اللغة',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      backToTop: 'العودة إلى الأعلى',
      backToTopShort: 'الأعلى',
    },
    hero: {
      line1: 'إقامة تفوق',
      line2: 'كل',
      line3: 'التوقعات.',
      subtitle:
        'اكتشف التناغم المثالي بين الضيافة الراقية، المطبخ الاستثنائي، والراحة المطلقة في فندق دار الضياف.',
      bookStay: 'احجز إقامتك',
      viewRooms: 'استعرض الإقامات',
      checkInOutLabel: 'الوصول / المغادرة',
      checkInOutValue: '14:00 / 12:00 · استقبال 24/7',
      locationLabel: 'الموقع',
      receptionLabel: 'مكتب الاستقبال',
    },
    rooms: {
      title: 'الاستوديوهات والشقق والأجنحة',
      subtitle:
        'تجمع كل وحدة في فندق دار الضياف بين خصوصية الشقق السكنية والخدمات الفندقية الراقية مع إفطار مجاني ومرآب مغطى واستقبال 24/7.',
      showFeatured: 'عرض المختارات',
      viewAll: (count) => `عرض جميع الوحدات (${count})`,
      allResidences: 'جميع الوحدات',
      categories: {
        Deluxe: 'استوديوهات',
        Suite: 'شقق F2 و F3',
        Villa: 'أجنحة VIP وملكية',
      },
      perNight: 'لليلة الواحدة',
      guests: (count) => `${count} ${count === 1 ? 'نزيل' : 'نزلاء'}`,
      upToGuests: (count) => `حتى ${count} نزلاء`,
      bookThisRoom: 'احجز هذه الغرفة',
      viewDetailsAria: (name) => `عرض تفاصيل ${name}`,
      residenceInclusions: 'تجهيزات الغرفة',
      freeCancellation: 'إلغاء مجاني حتى 48 ساعة قبل موعد تسجيل الوصول.',
      close: 'إغلاق',
    },
    gallery: {
      eyebrow: 'داخل فندق دار الضياف',
      title: 'معرض صور الفندق',
      subtitle:
        'تجول داخل غرفنا في بوشاوي 3، الشراقة، الصالونات الفسيحة، الحمامات العصرية، مطعم وبار Maninine والتراس المشمس.',
      all: 'الكل',
      categories: {
        Exterior: 'الواجهة الخارجية',
        'Hotel Interior': 'داخل الفندق',
        Reception: 'الاستقبال',
        Bedrooms: 'غرف النوم',
        'Living & Dining': 'الصالون والمطبخ',
        Bathrooms: 'الحمامات',
        Restaurant: 'المطعم',
        Terrace: 'التراس',
        Hammam: 'الحمّام',
        Conference: 'المؤتمرات',
        Gym: 'قاعة الرياضة',
      },
      showFewer: 'عرض صور أقل',
      viewAllPhotos: (count, cat) =>
        cat ? `عرض جميع صور ${cat} (${count})` : `عرض جميع الصور (${count})`,
      closeViewer: 'إغلاق عارض الصور',
      prevPhoto: 'الصورة السابقة',
      nextPhoto: 'الصورة التالية',
    },
    properties: {
      title: 'الفندق، المطعم والتجارب',
      subtitle:
        'اكتشف شققنا الفندقية الراقية في بوشاوي 3، الشراقة، مطعم وبار Maninine وخدمات الضيافة المتوفرة على مدار الساعة.',
      overview: 'نظرة عامة',
      reserveStay: 'احجز إقامتك',
      inquire: 'استفسار',
      inquiryPrefix: 'استفسار خاص',
    },
    contact: {
      confirmedEyebrow: 'الحجوزات المؤكدة',
      upcomingTitle: 'إقامتك القادمة في فندق دار الضياف',
      activeBookings: (count) => `${count} ${count === 1 ? 'حجز نشط' : 'حجوزات نشطة'}`,
      refLabel: 'رقم المرجع',
      to: 'إلى',
      nights: (count) => `${count} ${count === 1 ? 'ليلة' : 'ليالٍ'}`,
      adults: (count) => `${count} ${count === 1 ? 'بالغ' : 'بالغين'}`,
      children: (count) => `${count} ${count === 1 ? 'طفل' : 'أطفال'}`,
      taxesIncluded: 'شامل الضرائب والرسوم',
      cancel: 'إلغاء',
      eyebrow: 'الاستقبال والمطعم',
      title: 'خطط لإقامتك في بوشاوي 3، الشراقة',
      subtitle:
        'تواصل مع مكتب الاستقبال لحجز الشقق، النقل من المطار، أو تجهيزات المناسبات الخاصة، أو اتصل بمطعم Maninine مباشرة لحجز طاولتك.',
      addressLabel: 'عنوان الفندق',
      openInMaps: 'فتح في خرائط جوجل',
      receptionLabel: 'الاستقبال (24/7)',
      restaurantLabel: 'مطعم Maninine',
      emailLabel: 'البريد الإلكتروني',
      messageReceivedTitle: 'تم استلام رسالتك بنجاح',
      messageReceivedBody: (name, email) =>
        `شكراً لك يا ${name}. سيتواصل معك فريق علاقات النزلاء في فندق دار الضياف عبر ${email} قريباً.`,
      sendAnother: 'إرسال استفسار آخر',
      formTitle: 'أرسل استفساراً مباشراً',
      formSubtitle: 'شاركنا تواريخ إقامتك أو طلباتك الخاصة وسنكون في خدمتك.',
      fullName: 'الاسم الكامل',
      emailAddress: 'البريد الإلكتروني',
      subject: 'الموضوع',
      subjectPlaceholder: 'حجز شقة فندقية، طاولة في Maninine أو تجهيز مناسبة خاصة',
      message: 'الرسالة',
      messagePlaceholder: 'أخبرنا كيف يمكننا جعل إقامتك مثالية...',
      sendMessage: 'إرسال الرسالة',
      errName: 'يرجى إدخال اسمك الكامل.',
      errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      errMessage: 'يرجى كتابة رسالة مختصرة (10 أحرف على الأقل) لمكتب الاستقبال.',
    },
    map: {
      eyebrow: 'موقع الفندق',
      title: 'موقعنا في بوشاوي 3، الشراقة، الجزائر العاصمة',
      satelliteView: 'عرض القمر الصناعي',
      mapView: 'عرض الخريطة',
      directions: 'الاتجاهات',
      centerOnHotel: 'توسيط على الفندق',
      getDirections: 'الحصول على الاتجاهات',
      openInGoogleMaps: 'فتح في خرائط جوجل',
      receptionPrefix: 'الاستقبال',
      coordinatesPrefix: 'الإحداثيات',
      garageNote: 'موقف سيارات خاص مجاني بالموقع · قرب المترو ومحطة القطار',
      termsPrefix: 'تخضع الخريطة لـ',
      termsLink: 'شروط خرائط جوجل',
    },
    booking: {
      eyebrow: 'حجوزات فندق دار الضياف',
      titleConfirm: 'تم تأكيد الحجز',
      titleReserve: 'احجز إقامتك',
      confirmationNumber: 'رقم التأكيد',
      welcomeMessage: (name) => `يسعدنا الترحيب بك قريباً، ${name}.`,
      receiptPrepared: 'تم تجهيز ملخص الحجز وإرساله إلى',
      residence: 'الوحدة المختارة',
      stayDates: 'تواريخ الإقامة',
      guestsLabel: 'النزلاء',
      totalReserved: 'الإجمالي المقدر',
      returnButton: 'العودة إلى فندق دار الضياف',
      selectResidence: 'اختر الغرفة أو الشقة',
      perNightShort: 'ليلة',
      upToShort: (count) => `حتى ${count} نزلاء`,
      checkInDate: 'تاريخ الوصول',
      checkOutDate: 'تاريخ المغادرة',
      adultsLabel: 'البالغون',
      childrenLabel: 'الأطفال',
      addonsTitle: 'إضافات مميزة (اختياري)',
      guestDetailsTitle: 'بيانات النزيل الرئيسي',
      fullName: 'الاسم الكامل',
      emailAddress: 'البريد الإلكتروني',
      telephone: 'رقم الهاتف',
      requestsLabel: 'ملاحظات الوصول أو طلبات خاصة (اختياري)',
      requestsPlaceholder: 'وصول مسائي، تجهيز رومانسي، وسائد إضافية...',
      staySummary: 'ملخص الإقامة',
      enhancementsSummary: (count) => `الإضافات المختارة (${count})`,
      taxesFee: 'ضرائب الإقامة ورسوم الضيافة (12%)',
      estimatedTotal: 'الإجمالي المقدر',
      confirmButton: 'تأكيد الحجز',
      policyNote:
        'لا يوجد خصم فوري. إفطار مجاني لجميع النزلاء وإلغاء مجاني حتى 48 ساعة قبل موعد الوصول.',
      errNights: 'يجب أن يكون تاريخ المغادرة بعد ليلة واحدة على الأقل من الوصول.',
      errCapacity: (max) => `تستوعب هذه الوحدة حتى ${max} نزلاء كحد أقصى.`,
      errGuestName: 'يرجى إدخال اسم النزيل الرئيسي.',
      errGuestEmail: 'يرجى إدخال بريد إلكتروني صحيح للتأكيد.',
      errGuestPhone: 'يرجى إدخال رقم هاتف للتواصل.',
    },
    footer: {
      googleMaps: 'خرائط جوجل',
      instagram: 'إنستغرام',
      facebook: 'فيسبوك',
      reserveStay: 'احجز إقامتك',
      rightsReserved: (year) => `© ${year} فندق دار الضياف. جميع الحقوق محفوظة.`,
      receptionShort: 'الاستقبال',
      restaurantShort: 'المطعم',
    },
  },
};

export interface LocalizedRoomCopy {
  name: string;
  categoryLabel: string;
  shortDescription: string;
  fullDescription: string;
  beds: string;
  highlights: string[];
  amenities: string[];
  viewType: string;
}

export const ROOM_TRANSLATIONS: Record<Exclude<Language, 'en'>, Record<string, LocalizedRoomCopy>> = {
  fr: {
    'deluxe-garden-view': {
      name: 'Single Bedroom',
      categoryLabel: 'Single Bedroom',
      shortDescription:
        'Une chambre élégante et fonctionnelle, idéale pour les voyageurs en solo à Bouchaoui 3.',
      fullDescription:
        'Pensée pour les voyageurs en solo et déplacements professionnels à Bouchaoui 3, Chéraga, la Chambre Simple Standard de l’Hotel Dar Diaf dispose d’un lit simple confortable, d’un bureau de travail, du Wi-Fi haut débit, d’une salle de bain privative et du petit-déjeuner offert au Restaurant Maninine.',
      beds: '1 Lit Simple Confort',
      highlights: ['Bureau', 'Wi-Fi', 'Petit-Déjeuner'],
      amenities: [
        'Bureau de travail & Wi-Fi haut débit',
        'Armoire / Penderie',
        'Salle de bain & toilettes privatives',
        'Petit-déjeuner inclus au Restaurant Maninine',
        'Articles de toilette offerts',
        'Télévision à écran plat & climatisation',
      ],
      viewType: 'Cour Calme · Bouchaoui 3',
    },
    'deluxe-ocean-view': {
      name: 'Studio VIP Royal Carmin',
      categoryLabel: 'Studio VIP',
      shortDescription:
        'Studio VIP romantique signature habillé de rideaux velours carmin, belle lumière naturelle et mise en scène sur mesure.',
      fullDescription:
        'Idéal pour les couples et séjours d’exception à Bouchaoui 3, le Studio VIP Royal Carmin allie voilages lumineux, tentures rubis, literie King haut de gamme et décorations romantiques personnalisées sur demande.',
      beds: '1 Lit King',
      highlights: ['Wi-Fi', 'Petit-Déjeuner', 'Séjour Romantique'],
      amenities: [
        'Grandes baies drapées avec accès balcon',
        'Petit-déjeuner gourmand offert chaque matin',
        'Peignoirs moelleux & produits d’accueil raffinés',
        'Décoration romantique personnalisée sur demande',
        'Wi-Fi fibre haut débit & isolation acoustique',
        'Room service dédié 24h/24',
      ],
      viewType: 'Avenue de Bouchaoui 3',
    },
    'family-loft': {
      name: 'Appartement F2 Familial',
      categoryLabel: 'Appartement F2',
      shortDescription:
        'Spacieux appartement F2 avec grand salon, table à manger ovale en marbre et cuisine équipée.',
      fullDescription:
        'Pensé pour les familles et longs séjours à Alger, l’Appartement F2 Familial allie indépendance résidentielle et confort hôtelier : salle à manger en marbre, salon spacieux, cuisine équipée et chambres séparées.',
      beds: '1 King + 2 Simples',
      highlights: ['Wi-Fi', 'Cuisine Équipée', 'Famille'],
      amenities: [
        'Vaste salon et salle à manger ovale en marbre',
        'Cuisine équipée avec réfrigérateur, micro-ondes et plaques',
        'Petit-déjeuner offert pour les 4 personnes',
        'Chambres séparées & TV connectée murale',
        'Place de parking privé couvert incluse',
        'Réception 24h/24 & room service en appartement',
      ],
      viewType: 'Ville & Grand Salon',
    },
    'sunset-terrace-suite': {
      name: 'Suite',
      categoryLabel: 'Suite',
      shortDescription:
        'Une suite spacieuse avec salon privé pour profiter d’un séjour d’exception près de la Forêt de Bouchaoui.',
      fullDescription:
        'Spacieuse et distinguée, la Suite de l’Hotel Dar Diaf associe une chambre King généreuse et un salon privé à des équipements complets : coffre-fort, bureau, salle de bain privative, accès prioritaire au Restaurant Maninine et vue apaisante sur Bouchaoui 3.',
      beds: '1 Lit King + Salon Privé',
      highlights: ['Salon Privé', 'Coffre-Fort', 'Prestige'],
      amenities: [
        'Salon privé indépendant & lit King',
        'Coffre-fort & bureau de travail',
        'Table prioritaire au Restaurant Maninine',
        'Salle de bain privative & sèche-cheveux',
        'Petit-déjeuner inclus & room service 24h/24',
        'Télévision à écran plat & Wi-Fi haut débit',
      ],
      viewType: 'Panorama Bouchaoui & Forêt',
    },
    'courtyard-premier-king': {
      name: 'Double Bedroom',
      categoryLabel: 'Double Bedroom',
      shortDescription:
        'Un espace raffiné offrant confort et sérénité pour un séjour à deux à Bouchaoui 3.',
      fullDescription:
        'Un espace raffiné pensé pour un séjour à deux à l’Hotel Dar Diaf à Bouchaoui 3, Chéraga, Alger. La Chambre Double Standard offre un grand lit double confortable, un bureau, une salle de bain privative, le Wi-Fi haut débit et le petit-déjeuner offert au Restaurant Maninine.',
      beds: '1 Grand Lit Double',
      highlights: ['Lit Double', 'Petit-Déjeuner', 'Wi-Fi'],
      amenities: [
        'Grand lit double confortable',
        'Petit-déjeuner inclus au Restaurant Maninine',
        'Bureau de travail & Wi-Fi haut débit',
        'Salle de bain & toilettes privatives',
        'Serviettes & articles de toilette offerts',
        'Télévision à écran plat & climatisation',
      ],
      viewType: 'Vue Forêt & Bouchaoui 3',
    },
    'royal-horizon-penthouse': {
      name: 'Grand Appartement F3 Salon',
      categoryLabel: 'Appartement F3',
      shortDescription:
        'Résidence F3 multi-pièces avec double salon, mur bleu pétrole, cuisine complète et salle à manger en velours rubis.',
      fullDescription:
        'Notre résidence F3 phare à Hotel Dar Diaf Bouchaoui 3 réunit un lumineux double salon, une salle à manger en marbre pour 6 convives, une cuisine complète et deux chambres paisibles — idéale pour familles et diplomates.',
      beds: '2 Lits King / Twin',
      highlights: ['Cuisine Complète', 'Salle à Manger', 'Service VIP'],
      amenities: [
        'Salon à double canapé avec écran plat',
        'Salle à manger en marbre 6 places & miroir Kingdom',
        'Cuisine complète avec réfrigérateur, four et plateau courtoisie',
        'Petit-déjeuner en suite ou au restaurant Maninine',
        'Accueil VIP dédié & transfert aéroport sur demande',
        'Place réservée dans le garage couvert',
      ],
      viewType: 'Horizon Bouchaoui 3',
    },
    'oceanfront-pool-villa': {
      name: 'Appart Twin Classique',
      categoryLabel: 'Deluxe Twin',
      shortDescription:
        'Résidence lumineuse à deux lits simples avec boiseries chaleureuses, canapé, bureau et petit-déjeuner inclus.',
      fullDescription:
        'Parfait pour collègues, amis ou membres d’une même famille, l’Appart Twin Classique propose deux lits confortables, un coin bureau et un accès complet à nos services 24h/24.',
      beds: '2 Lits Simples',
      highlights: ['2 Lits', 'Petit-Déjeuner', 'Room Service'],
      amenities: [
        'Deux lits simples confortables avec liseuses individuelles',
        'Bureau de travail & porte-bagages',
        'Petit-déjeuner offert pour les deux clients',
        'Room service 24h/24 par le restaurant Maninine',
        'Wi-Fi haut débit & climatisation',
        'Parking privé couvert offert',
      ],
      viewType: 'Avenue Dely Brahim',
    },
    'sovereign-sanctuary-villa': {
      name: 'Appartement Royal VIP Kingdom',
      categoryLabel: 'Appartement Royal',
      shortDescription:
        'Grand appartement Royal 2 chambres de 150 m² avec salle à manger en marbre, cuisine complète, salon privé et terrasse.',
      fullDescription:
        'Le summum du Hotel Dar Diaf à Bouchaoui 3 : 150 m² comprenant deux grandes chambres, un salon de réception, une salle à manger ovale en marbre, une cuisine complète et une assistance dédiée 24h/24.',
      beds: '2 King + 2 Simples',
      highlights: ['2 Chambres', 'Cuisine Complète', 'Petit-Déjeuner'],
      amenities: [
        'Deux chambres séparées & grand salon double canapé',
        'Salle à manger ovale en marbre & cuisine complète',
        'Transfert privé aéroport d’Alger offert (dès 3 nuits)',
        'Dîner gastronomique en suite signé Maninine',
        'Préparation personnalisée de votre séjour avant arrivée',
        'Garage privé couvert & sécurité 24h/24',
      ],
      viewType: 'Panorama Alger',
    },
  },

  ar: {
    'deluxe-garden-view': {
      name: 'Chambre Simple Standard',
      categoryLabel: 'غرفة فردية قياسية',
      shortDescription:
        'غرفة فردية قياسية أنيقة وعملية مثالية للمسافرين بمفردهم في بوشاوي 3.',
      fullDescription:
        'صُممت الغرفة الفردية القياسية للمسافرين بمفردهم ورحلات العمل في فندق دار الضياف ببوشاوي 3، الشراقة، وتضم سريراً مفرداً مريحاً ومكتباً للعمل وواي فاي سريع وحماماً خاصاً وإفطاراً مجانياً في مطعم مانينين.',
      beds: 'سرير مفرد مريح',
      highlights: ['مكتب عمل', 'واي فاي', 'إفطار مجاني'],
      amenities: [
        'مكتب للعمل وواي فاي عالي السرعة',
        'خزانة ملابس',
        'حمام ومرحاض خاص',
        'إفطار صباحي مشمول في مطعم مانينين',
        'لوازم استحمام مجانية',
        'تلفاز بشاشة مسطحة وتكييف',
      ],
      viewType: 'هدوء بوشاوي 3',
    },
    'deluxe-ocean-view': {
      name: 'استوديو VIP الملكي القرمزي',
      categoryLabel: 'استوديو VIP',
      shortDescription:
        'استوديو VIP رومانسي فاخر بستائر مخملية قرمزية وإضاءة طبيعية رحبة وتجهيزات احتفالية خاصة.',
      fullDescription:
        'مثالي للأزواج والمناسبات الخاصة في بوشاوي 3، الشراقة، يتميز استوديو VIP الملكي القرمزي بستائر فاخرة وسرير كينغ مريح مع إمكانية تجهيز احتفالي ورومانسي حسب الطلب.',
      beds: '1 سرير كينغ',
      highlights: ['واي فاي', 'إفطار مجاني', 'تجهيز رومانسي'],
      amenities: [
        'نوافذ ممتدة مع ستائر فاخرة ومنفذ للشرفة',
        'إفطار صباحي فاخر مشمول يومياً',
        'أرواب استحمام قطنية فاخرة ولوازم عناية راقية',
        'إمكانية التجهيز الرومانسي للمناسبات الخاصة',
        'واي فاي سريع وعزل صوتي مريح',
        'خدمة غرف مخصصة 24 ساعة',
      ],
      viewType: 'شارع بوشاوي 3، الشراقة',
    },
    'family-loft': {
      name: 'شقة عائلية F2',
      categoryLabel: 'شقة F2',
      shortDescription:
        'شقة فندقية F2 واسعة تضم صالوناً فخماً، طاولة طعام رخامية بيضاوية ومطبخاً مجهزاً بالكامل.',
      fullDescription:
        'مصممة بعناية للعائلات والإقامات الطويلة في الجزائر العاصمة، تجمع الشقة العائلية F2 بين خصوصية المنزل وخدمات الفندق الفاخرة مع قاعة طعام رخامية وغرف نوم منفصلة.',
      beds: '1 كينغ + 2 مفرد',
      highlights: ['واي فاي', 'مطبخ مجهز', 'عائلي'],
      amenities: [
        'صالون واسع وقاعة طعام رخامية أنيقة',
        'مطبخ مجهز بثلاجة، ميكروويف وموقد',
        'إفطار صباحي مجاني لجميع النزلاء الأربعة',
        'غرف نوم منفصلة وتلفاز ذكي',
        'موقف سيارة خاص في المرآب المغطى',
        'استقبال 24/7 وخدمة غرف داخل الشقة',
      ],
      viewType: 'إطلالة المدينة والصالون',
    },
    'sunset-terrace-suite': {
      name: 'Suite',
      categoryLabel: 'جناح',
      shortDescription:
        'جناح فسيح مع صالون خاص للاستمتاع بإقامة استثنائية قرب غابة بوشاوي.',
      fullDescription:
        'جناح فندق دار الضياف الفسيح والمميز يجمع بين غرفة نوم كينغ وصالون خاص ومزايا متكاملة تشمل صندوق أمانات، مكتب عمل، حمام خاص، أولوية الحجز في مطعم مانينين وإطلالة هادئة على بوشاوي 3.',
      beds: 'سرير كينغ + صالون خاص',
      highlights: ['صالون خاص', 'صندوق أمانات', 'تجربة فاخرة'],
      amenities: [
        'صالون خاص منفصل وسرير كينغ',
        'صندوق أمانات ومكتب للعمل',
        'أولوية الحجز في مطعم مانينين',
        'حمام خاص ومجفف شعر',
        'إفطار مجاني وخدمة غرف 24/7',
        'تلفاز بشاشة مسطحة وواي فاي سريع',
      ],
      viewType: 'إطلالة بوشاوي والغابة',
    },
    'courtyard-premier-king': {
      name: 'Chambre Double Standard',
      categoryLabel: 'غرفة مزدوجة قياسية',
      shortDescription:
        'غرفة مزدوجة قياسية راقية توفر الراحة والسكينة لإقامة مثالية لشخصين في بوشاوي 3.',
      fullDescription:
        'مساحة راقية ومريحة لشخصين في فندق دار الضياف ببوشاوي 3، الشراقة، الجزائر العاصمة. تضم الغرفة المزدوجة القياسية سريراً مزدوجاً مريحاً ومكتباً للعمل وحماماً خاصاً وواي فاي سريع وإفطاراً مجانياً في مطعم مانينين.',
      beds: 'سرير مزدوج كبير',
      highlights: ['سرير مزدوج', 'إفطار مجاني', 'واي فاي'],
      amenities: [
        'سرير مزدوج كبير ومريح',
        'إفطار مجاني في مطعم مانينين',
        'مكتب للعمل وواي فاي سريع',
        'حمام ومرحاض خاص',
        'مناشف ولوازم استحمام مجانية',
        'تلفاز بشاشة مسطحة وتكييف',
      ],
      viewType: 'إطلالة الغابة وبوشاوي 3',
    },
    'royal-horizon-penthouse': {
      name: 'الشقة الكبرى F3 الفاخرة',
      categoryLabel: 'شقة F3',
      shortDescription:
        'شقة F3 متعددة الغرف تضم صالوناً مزدوجاً، مطبخاً متكاملاً وقاعة طعام مخملية فاخرة.',
      fullDescription:
        'شقتنا F3 الأبرز في فندق دار الضياف بوشاوي 3، الشراقة، تجمع بين صالون مشرق بأريكتين، قاعة طعام رخامية لستة ضيوف، مطبخ كامل وغرفتي نوم هادئتين للعائلات وكبار الشخصيات.',
      beds: '2 سرير كينغ / توأم',
      highlights: ['مطبخ كامل', 'قاعة طعام', 'خدمة VIP'],
      amenities: [
        'غرفة معيشة بأريكتين وتلفاز بشاشة مسطحة',
        'قاعة طعام رخامية لـ 6 أشخاص ومرآة Kingdom',
        'مطبخ كامل بثلاجة، فرن وركن شاي وقهوة',
        'إفطار مجاني في الجناح أو في مطعم Maninine',
        'استقبال VIP مخصص وإمكانية النقل من المطار',
        'موقف محجوز في المرآب المغطى',
      ],
      viewType: 'أفق بوشاوي 3، الشراقة',
    },
    'oceanfront-pool-villa': {
      name: 'شقة توأم كلاسيكية',
      categoryLabel: 'ديلوكس توأم',
      shortDescription:
        'وحدة مشرقة بسريرين مفردين وألواح خشبية دافئة مع أريكة ومكتب عمل وإفطار مجاني.',
      fullDescription:
        'مصممة للزملاء والأصدقاء والعائلات، توفر الشقة التوأم الكلاسيكية سريرين مريحين ومكتباً للعمل مع استفادة كاملة من خدمات الاستقبال والمطعم على مدار الساعة.',
      beds: '2 سرير مفرد',
      highlights: ['سريران', 'إفطار مجاني', 'خدمة الغرف'],
      amenities: [
        'سريران مفردان مريحان مع إضاءة قراءة مستقلة',
        'مكتب عمل وحامل أمتعة مخصص',
        'إفطار يومي مجاني لكلا النزيلين',
        'خدمة غرف 24 ساعة من مطعم Maninine',
        'واي فاي عالي السرعة وتكييف هواء',
        'مرآب سيارات خاص ومغطى مجاناً',
      ],
      viewType: 'شارع مولود بلحوشات',
    },
    'sovereign-sanctuary-villa': {
      name: 'الشقة الملكية VIP كينغدوم',
      categoryLabel: 'شقة ملكية',
      shortDescription:
        'شقة ملكية VIP بغرفتي نوم بمساحة 150 م² تضم قاعة طعام رخامية، مطبخاً كاملاً، صالوناً خاصاً وتراساً.',
      fullDescription:
        'قمة الفخامة في فندق دار الضياف ببوشاوي 3، الشراقة على مساحة 150 متراً مربعاً، تضم غرفتي نوم رئيسيتين وصالون استقبال وقاعة طعام رخامية ومطبخاً مجهزاً مع رعاية متواصلة 24/7.',
      beds: '2 كينغ + 2 مفرد',
      highlights: ['غرفتا نوم', 'مطبخ كامل', 'إفطار مجاني'],
      amenities: [
        'غرفتا نوم منفصلتان وصالون واسع بأريكتين',
        'قاعة طعام رخامية بيضاوية ومطبخ متكامل',
        'نقل خاص مجاني من مطار الجزائر (لإقامة 3 ليالٍ فأكثر)',
        'خدمة عشاء فاخر داخل الجناح من مطعم Maninine',
        'تجهيز مخصص للجناح والمناسبات قبل الوصول',
        'مرآب خاص مغطى وحراسة 24 ساعة',
      ],
      viewType: 'بانوراما الجزائر',
    },
  },
};

export interface LocalizedPropertyCopy {
  tabLabel: string;
  title: string;
  subtitle: string;
  location: string;
  hours: string;
  description: string;
  metrics: { label: string; value: string }[];
}

export const PROPERTY_TRANSLATIONS: Record<
  Exclude<Language, 'en'>,
  Record<string, LocalizedPropertyCopy>
> = {
  fr: {
    'cheraga-flagship': {
      tabLabel: 'Bouchaoui 3',
      title: 'Hotel Dar Diaf Bouchaoui 3',
      subtitle: 'Appart-Hôtel & Résidences Privées',
      location: 'Bouchaoui 3, Chéraga, Alger',
      hours: 'Réception 24h/24 (020 35 32 06) · Parking Privé Couvert',
      description:
        'Situé au 12 Rue Mouloud BELHOUCHAT au cœur de Bouchaoui 3, Hotel Dar Diaf allie architecture moderne illuminée, appartements spacieux avec balcons, parking couvert sécurisé, petit-déjeuner offert et hospitalité 24h/24.',
      metrics: [
        { label: 'Réception', value: '24h/24' },
        { label: 'Garage Privé', value: 'Inclus' },
        { label: 'Quartier', value: 'Bouchaoui 3' },
      ],
    },
    'thirty-30-dining': {
      tabLabel: 'Restaurant Maninine',
      title: 'Maninine Restaurant & Bar',
      subtitle: 'Gastronomie Sur Place, Lounge & Room Service',
      location: 'Rez-de-Chaussée · Bouchaoui 3, Chéraga',
      hours: 'Restaurant : 020 35 32 06 · Petit-Déjeuner, Dîner & Bar',
      description:
        'Savourez une cuisine méditerranéenne et internationale raffinée dans le cadre chaleureux du Maninine au sein même du Hotel Dar Diaf : petits-déjeuners gourmands, dîners aux chandelles et mocktails signature.',
      metrics: [
        { label: 'Ligne Directe', value: '020 35 32 06' },
        { label: 'Petit-Déjeuner', value: 'Inclus' },
        { label: 'Room Service', value: '24 Heures' },
      ],
    },
    'apparts-celebrations': {
      tabLabel: 'Apparts & Offres',
      title: 'Apparts Privés & Offres Spéciales',
      subtitle: 'Longs Séjours & Célébrations Sur Mesure',
      location: 'Étages Supérieurs · Hotel Dar Diaf Bouchaoui 3',
      hours: 'Réservations : reservation@hoteldardiaf.dz',
      description:
        'Pour un séjour professionnel à Alger, une escapade en famille ou un anniversaire, nos grands appartements offrent tout le confort résidentiel avec décorations romantiques et offres saisonnières exclusives.',
      metrics: [
        { label: 'Catégories', value: '8 Types' },
        { label: 'Capacité', value: "Jusqu'à 6" },
        { label: 'Assistance', value: '020 35 32 06' },
      ],
    },
  },

  ar: {
    'cheraga-flagship': {
      tabLabel: 'بوشاوي 3، الشراقة',
      title: 'فندق دار الضياف بوشاوي 3، الشراقة',
      subtitle: 'شقق فندقية وإقامات خاصة',
      location: '12 شارع مولود بلحوشات، بوشاوي 3، الشراقة، الجزائر العاصمة',
      hours: 'استقبال 24/7 (020 35 32 06) · مرآب خاص ومغطى',
      description:
        'يقع فندق دار الضياف في قلب بوشاوي 3، الشراقة بشارع مولود بلحوشات، ويجمع بين الهندسة العصرية المضيئة والشقق الفسيحة ذات الشرفات الخاصة مع مرآب آمن ومغطى وإفطار مجاني وضيافة على مدار الساعة.',
      metrics: [
        { label: 'مكتب الاستقبال', value: '24/7' },
        { label: 'مرآب خاص', value: 'مشمول' },
        { label: 'الموقع', value: 'بوشاوي 3، الشراقة' },
      ],
    },
    'thirty-30-dining': {
      tabLabel: 'مطعم Maninine',
      title: 'مطعم وبار Maninine',
      subtitle: 'مطبخ راقٍ، لاونج وخدمة غرف',
      location: 'الطابق الأرضي · 12 شارع مولود بلحوشات، بوشاوي 3، الشراقة',
      hours: 'المطعم: 020 35 32 06 · إفطار، عشاء وموكتيلات',
      description:
        'تذوق أشهى الأطباق المتوسطية والعالمية في أجواء مطعم Maninine الدافئة داخل فندق دار الضياف، من بوفيه الإفطار الصباحي المجاني إلى أمسيات العشاء الراقية والموكتيلات المبتكرة.',
      metrics: [
        { label: 'الخط المباشر', value: '020 35 32 06' },
        { label: 'الإفطار', value: 'مشمول' },
        { label: 'خدمة الغرف', value: '24 ساعة' },
      ],
    },
    'apparts-celebrations': {
      tabLabel: 'الشقق والعروض',
      title: 'شقق خاصة وعروض مميزة',
      subtitle: 'إقامات طويلة واحتفالات مصممة خصيصاً',
      location: 'الطوابق العليا · فندق دار الضياف بوشاوي 3، الشراقة',
      hours: 'الحجوزات: reservation@hoteldardiaf.dz',
      description:
        'سواء كنت تزور الجزائر للعمل أو لقضاء عطلة عائلية أو الاحتفال بمناسبة خاصة، توفر شققنا الواسعة راحة متكاملة مع تجهيزات رومانسية مخصصة وعروض موسمية حصرية.',
      metrics: [
        { label: 'خيارات الإقامة', value: '8 فئات' },
        { label: 'السعة', value: 'حتى 6' },
        { label: 'الدعم المباشر', value: '020 35 32 06' },
      ],
    },
  },
};

export const ADDON_TRANSLATIONS: Record<
  Exclude<Language, 'en'>,
  Record<string, { name: string; description: string }>
> = {
  fr: {
    chauffeur: {
      name: "Transfert Privé Aéroport d'Alger",
      description: "Accueil et trajet avec chauffeur depuis l'aéroport Houari Boumediene",
    },
    celebration: {
      name: 'Décoration Romantique en Chambre',
      description: 'Mise en scène florale, ballons et pâtisserie de bienvenue à l’arrivée',
    },
    'thirty30-dinner': {
      name: 'Dîner Gastronomique pour Deux au Maninine',
      description: 'Menu dégustation 3 plats du chef avec mocktails signature',
    },
    'late-checkout': {
      name: 'Départ Tardif Garanti (16h00)',
      description: 'Profitez de votre appartement tout l’après-midi avec accès parking',
    },
  },
  ar: {
    chauffeur: {
      name: 'نقل خاص من وإلى مطار الجزائر',
      description: 'استقبال وتوصيل بسيارة خاصة من مطار هواري بومدين الدولي',
    },
    celebration: {
      name: 'تجهيز رومانسي خاص للغرفة',
      description: 'تنسيق بالورود والبالونات وحلويات ترحيبية عند الوصول',
    },
    'thirty30-dinner': {
      name: 'عشاء فاخر لشخصين في مطعم Maninine',
      description: 'قائمة تذوق من ثلاثة أطباق من إعداد الشيف مع موكتيلات مميزة',
    },
    'late-checkout': {
      name: 'تسجيل مغادرة متأخر مضمون (16:00)',
      description: 'مغادرة هادئة بعد الظهر مع استمرار استخدام المرآب المغطى',
    },
  },
};

export const GALLERY_TITLE_TRANSLATIONS: Record<
  Exclude<Language, 'en'>,
  Record<string, string>
> = {
  fr: {
    'dd-exterior-main': 'Façade Hotel Dar Diaf Bouchaoui',
    'dd-exterior-tower': 'Architecture & Façade Dar Diaf',
    'dd-pool-indoor-mosaic': 'Piscine Intérieure & Vitraux',
    'dd-pool-covered-garden': 'Piscine Couverte & Jardin Intérieur',
    'dd-pool-garden-terrace': 'Piscine Extérieure Couverte & Plantes',
    'dd-classic-salon': 'Salon Classique & Espace Accueil',
    'dd-single-1': 'Single Bedroom — Lumière Naturelle',
    'dd-single-2': 'Single Bedroom — Plafond Orné & Douche',
    'dd-single-3': 'Single Bedroom — Vue Principale',
    'dd-single-4': 'Single Bedroom — Détail Literie',
    'dd-double-1': 'Double Bedroom — Bois Massif & Confort',
    'dd-double-2': 'Double Bedroom — Fenêtre Mauresque',
    'dd-double-3': 'Double Bedroom — Ambiance Chaleureuse',
    'dd-double-4': 'Double Bedroom — Configuration Lits',
    'dd-rest-hall': 'Salle Principale Restaurant Maninine',
    'dd-rest-tajines': 'Tajines & Cuisine Traditionnelle Dar Diaf',
    'dd-rest-coffee': 'Pâtisseries & Café Maninine 1937',
    'dd-rest-loubia': 'Spécialité Traditionnelle en Terre Cuite',
    'dd-rest-dessert': 'Coupe Glacée Pistache & Fraises',
    'dd-rest-buffet': 'Buffet de Salades Fraîches Maninine',
    'dd-rest-dolma': 'Dolma Traditionnelle & Purée Maison',
    'dd-rest-counter': 'Comptoir & Salle Maninine',
    'dd-rest-salad': 'Salade Composée Dar Diaf',
  },
  ar: {
    'dd-exterior-main': 'واجهة فندق دار الضياف بوشاوي',
    'dd-exterior-tower': 'عمارة وواجهة فندق دار الضياف',
    'dd-pool-indoor-mosaic': 'المسبح الداخلي والنوافذ المزججة',
    'dd-pool-covered-garden': 'المسبح المغطى والحديقة الداخلية',
    'dd-pool-garden-terrace': 'المسبح الخارجي المغطى والنباتات',
    'dd-classic-salon': 'الصالون الكلاسيكي ومنطقة الاستقبال',
    'dd-single-1': 'غرفة فردية — إضاءة طبيعية',
    'dd-single-2': 'غرفة فردية — سقف مزخرف وحمام عصري',
    'dd-single-3': 'غرفة فردية — الإطلالة الرئيسية',
    'dd-single-4': 'غرفة فردية — تفاصيل السرير',
    'dd-double-1': 'غرفة مزدوجة — خشب فاخر وراحة',
    'dd-double-2': 'غرفة مزدوجة — نافذة أندلسية',
    'dd-double-3': 'غرفة مزدوجة — أجواء دافئة',
    'dd-double-4': 'غرفة مزدوجة — ترتيب الأسرّة',
    'dd-rest-hall': 'القاعة الرئيسية لمطعم مانينين',
    'dd-rest-tajines': 'الطواجن والمطبخ التقليدي دار الضياف',
    'dd-rest-coffee': 'الحلويات والقهوة في مطعم مانينين 1937',
    'dd-rest-loubia': 'طبق تقليدي في أواني الفخار',
    'dd-rest-dessert': 'مثلجات الفستق والفراولة الطازجة',
    'dd-rest-buffet': 'بوفيه السلطات الطازجة مانينين',
    'dd-rest-dolma': 'دولمة تقليدية مع بوري منزلي',
    'dd-rest-counter': 'قاعة وركن الحلويات مانينين',
    'dd-rest-salad': 'سلطة دار الضياف الطازجة',
  },
};
