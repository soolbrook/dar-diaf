import { getDb } from './db.ts';
import { hashPassword, ROLE_DEFAULT_PERMISSIONS } from './auth.ts';
import {
  HOTEL_ROOMS,
  GALLERY_ITEMS,
  HOTEL_INFO,
  HERO_IMAGE,
  LOGO_IMAGE,
  SPA_DINING_IMAGE,
  RECEPTION_LOBBY_IMAGE,
  PROPERTIES,
} from '../src/data/hotelData.ts';

export function seedInitialData(): void {
  const db = getDb();

  // 1. Seed initial Super Admin & key staff roles ONLY if users table is empty
  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  if (userCount === 0) {
    const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || 'Dardiaf2026!';
    const staffPassword = process.env.STAFF_INITIAL_PASSWORD || 'Staff@2026!';

    const insertUser = db.prepare(
      `INSERT INTO users (full_name, email, phone, password_hash, role, permissions_json, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    );

    insertUser.run(
      'Hotel Dar Diaf Director',
      'admin@dardiafhotel.com',
      HOTEL_INFO.receptionPhone,
      hashPassword(adminPassword),
      'super_admin',
      JSON.stringify(ROLE_DEFAULT_PERMISSIONS.super_admin)
    );
    insertUser.run(
      'Nadia Mansouri',
      'manager@dardiafhotel.com',
      HOTEL_INFO.receptionPhone,
      hashPassword(staffPassword),
      'hotel_manager',
      JSON.stringify(ROLE_DEFAULT_PERMISSIONS.hotel_manager)
    );
    insertUser.run(
      'Yasmine Khelifi',
      'reception@dardiafhotel.com',
      HOTEL_INFO.receptionPhone,
      hashPassword(staffPassword),
      'receptionist',
      JSON.stringify(ROLE_DEFAULT_PERMISSIONS.receptionist)
    );
    insertUser.run(
      'Samir Boudiaf',
      'housekeeping@dardiafhotel.com',
      HOTEL_INFO.receptionPhone,
      hashPassword(staffPassword),
      'housekeeping_staff',
      JSON.stringify(ROLE_DEFAULT_PERMISSIONS.housekeeping_staff)
    );
    insertUser.run(
      'Karim Zerrouki',
      'finance@dardiafhotel.com',
      HOTEL_INFO.receptionPhone,
      hashPassword(staffPassword),
      'accountant',
      JSON.stringify(ROLE_DEFAULT_PERMISSIONS.accountant)
    );
  }

  // 2. Seed real Room Types from src/data/hotelData.ts (converted to DZD realistic luxury rates: pricePerNight * 100 DZD)
  const rtCount = (db.prepare('SELECT COUNT(*) as c FROM room_types').get() as { c: number }).c;
  if (rtCount === 0) {
    const insertRt = db.prepare(
      `INSERT INTO room_types (
        id, name, category_label, category, base_price, weekend_price, seasonal_price,
        min_stay, max_stay, short_description, full_description, max_guests, beds, size_sqm,
        highlights_json, amenities_json, image, gallery_json, featured, view_type, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 30, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );

    HOTEL_ROOMS.forEach((room, index) => {
      const dzdBase = room.pricePerNight * 100; // e.g., 18,000 DZD – 65,000 DZD
      const dzdWeekend = Math.round(dzdBase * 1.15);
      insertRt.run(
        room.id,
        room.name,
        room.categoryLabel,
        room.category,
        dzdBase,
        dzdWeekend,
        null,
        room.shortDescription,
        room.fullDescription,
        room.maxGuests,
        room.beds,
        room.sizeSqm,
        JSON.stringify(room.highlights),
        JSON.stringify(room.amenities),
        room.image,
        JSON.stringify(
          room.id === 'deluxe-garden-view'
            ? [
                '/assets/media/dardiaf-single-1.jpg',
                '/assets/media/dardiaf-single-2.jpg',
                '/assets/media/dardiaf-single-3.jpg',
                '/assets/media/dardiaf-single-4.jpg',
              ]
            : room.id === 'courtyard-premier-king'
              ? [
                  '/assets/media/dardiaf-double-1.jpg',
                  '/assets/media/dardiaf-double-2.jpg',
                  '/assets/media/dardiaf-double-3.jpg',
                  '/assets/media/dardiaf-double-4.jpg',
                ]
              : [room.image]
        ),
        room.featured ? 1 : 0,
        room.viewType,
        index
      );
    });
  }

  // 3. Seed physical Room Inventory (14 rooms mapped cleanly to Single Bedroom & Double Bedroom)
  const roomCount = (db.prepare('SELECT COUNT(*) as c FROM rooms').get() as { c: number }).c;
  if (roomCount === 0) {
    const physicalRooms: { number: string; floor: number; typeId: string }[] = [
      { number: '101', floor: 1, typeId: 'deluxe-garden-view' },
      { number: '102', floor: 1, typeId: 'deluxe-garden-view' },
      { number: '103', floor: 1, typeId: 'deluxe-garden-view' },
      { number: '104', floor: 1, typeId: 'courtyard-premier-king' },
      { number: '201', floor: 2, typeId: 'deluxe-garden-view' },
      { number: '202', floor: 2, typeId: 'deluxe-garden-view' },
      { number: '203', floor: 2, typeId: 'courtyard-premier-king' },
      { number: '204', floor: 2, typeId: 'courtyard-premier-king' },
      { number: '205', floor: 2, typeId: 'courtyard-premier-king' },
      { number: '301', floor: 3, typeId: 'deluxe-garden-view' },
      { number: '302', floor: 3, typeId: 'deluxe-garden-view' },
      { number: '303', floor: 3, typeId: 'courtyard-premier-king' },
      { number: '304', floor: 3, typeId: 'courtyard-premier-king' },
      { number: '401', floor: 4, typeId: 'courtyard-premier-king' },
    ];
    const insertRoom = db.prepare(
      `INSERT INTO rooms (room_number, floor, room_type_id, status, housekeeping_status)
       VALUES (?, ?, ?, 'Available', 'Clean')`
    );
    for (const r of physicalRooms) {
      insertRoom.run(r.number, r.floor, r.typeId);
    }
  }

  // 4. Seed real Gallery Items from src/data/hotelData.ts (and idempotently sync any newly added authentic photos)
  const insertGal = db.prepare(
    `INSERT OR IGNORE INTO gallery_items (id, src, title, category, object_position, sort_order, is_visible)
     VALUES (?, ?, ?, ?, ?, ?, 1)`
  );
  GALLERY_ITEMS.forEach((item, idx) => {
    insertGal.run(item.id, item.src, item.title, item.category, item.objectPosition ?? '', idx);
  });
  // Idempotently upgrade legacy default exterior facade photo in gallery_items to the approved high-res asset
  db.prepare(
    `UPDATE gallery_items
     SET src = ?, object_position = 'object-[50%_54%]'
     WHERE id = 'gal-exterior-twilight' AND src = '/assets/aistudio/unnamed__2__269fb409.jpg'`
  ).run(HERO_IMAGE);

  // 5. Seed Hotel Services (enabled ONLY for services actually offered by Hotel Dar Diaf; optional non-offered modules disabled by default)
  const svcCount = (db.prepare('SELECT COUNT(*) as c FROM hotel_services').get() as { c: number }).c;
  if (svcCount === 0) {
    const services = [
      {
        code: 'restaurant',
        name: 'Maninine Restaurant & Bar',
        category: 'Restaurant',
        description: 'On-site Mediterranean & international dining, complimentary breakfast buffet, candlelit dinner, and signature mocktail bar.',
        price: 11000,
        billing: 'per_stay',
        is_offered: 1,
        is_enabled: 1,
        schedule: '07:00 – 23:30 · Direct: 020 35 32 06',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'room_service',
        name: '24-Hour Room Service',
        category: 'Room Service',
        description: 'In-suite gourmet dining and beverage service delivered directly from Maninine kitchen.',
        price: 0,
        billing: 'per_order',
        is_offered: 1,
        is_enabled: 1,
        schedule: '24/7',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'airport_transfer',
        name: 'Algiers Airport Private Transfer',
        category: 'Airport Transfers',
        description: 'Chauffeured pickup and drop-off at Houari Boumediene International Airport (ALG).',
        price: 7500,
        billing: 'per_stay',
        is_offered: 1,
        is_enabled: 1,
        schedule: '24/7 Upon Request',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'celebration_setup',
        name: 'Romantic Celebration Room Setup',
        category: 'Other Services',
        description: 'Bespoke floral styling, romantic decor, and artisanal welcome patisserie prepared prior to arrival.',
        price: 9000,
        billing: 'per_stay',
        is_offered: 1,
        is_enabled: 1,
        schedule: 'Advance Booking',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'laundry',
        name: 'Express Laundry & Garment Pressing',
        category: 'Laundry',
        description: 'Same-day dry cleaning, washing, and garment pressing for in-house guests.',
        price: 2500,
        billing: 'per_request',
        is_offered: 1,
        is_enabled: 1,
        schedule: '08:00 – 20:00',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'late_checkout',
        name: 'Guaranteed Late Checkout (16:00)',
        category: 'Other Services',
        description: 'Extended afternoon suite occupancy until 4:00 PM with full covered garage access.',
        price: 5500,
        billing: 'per_stay',
        is_offered: 1,
        is_enabled: 1,
        schedule: 'Until 16:00',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'covered_parking',
        name: 'Private Covered Garage Parking',
        category: 'Other Services',
        description: 'Complimentary 24-hour secured underground garage parking for hotel residents.',
        price: 0,
        billing: 'complimentary',
        is_offered: 1,
        is_enabled: 1,
        schedule: '24/7 Secured Access',
        contact_ext: '020 35 32 06',
      },
      // Core facilities offered at Dar Diaf Bouchaoui (2 Pools, Spa Center, Business & Wedding Pavilion)
      {
        code: 'spa',
        name: 'Centre Spa & Bien-être',
        category: 'Spa & Wellness',
        description: 'Centre Spa & Bien-être dédié à la détente absolue au cœur de Dar Diaf Bouchaoui.',
        price: 8000,
        billing: 'per_session',
        is_offered: 1,
        is_enabled: 1,
        schedule: '09:00 – 21:00',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'pool',
        name: '2 Piscines (Intérieure & Extérieure)',
        category: 'Swimming Pool',
        description: 'Accès aux deux piscines de Dar Diaf Bouchaoui : Piscine Intérieure et Piscine Extérieure avec jardin et terrasse.',
        price: 0,
        billing: 'complimentary',
        is_offered: 1,
        is_enabled: 1,
        schedule: '08:00 – 20:00',
        contact_ext: '020 35 32 06',
      },
      {
        code: 'gym',
        name: 'Fitness Center / Gym',
        category: 'Gym',
        description: 'Optional fitness studio (enable if added to property facilities).',
        price: 0,
        billing: 'complimentary',
        is_offered: 0,
        is_enabled: 0,
        schedule: 'Not currently offered',
        contact_ext: '',
      },
      {
        code: 'meetings_events',
        name: 'Salles de Conférences, Réunions & Pavillon de Mariage',
        category: 'Meetings & Events',
        description: 'Salle de conférences, salle de réunions équipées et pavillon de mariage dédié avec jardin et terrasse.',
        price: 45000,
        billing: 'per_day',
        is_offered: 1,
        is_enabled: 1,
        schedule: 'Sur réservation · 020 35 32 06',
        contact_ext: '020 35 32 06',
      },
    ];

    const insertSvc = db.prepare(
      `INSERT INTO hotel_services (code, name, category, description, price, billing, is_offered, is_enabled, schedule, contact_ext)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const s of services) {
      insertSvc.run(
        s.code,
        s.name,
        s.category,
        s.description,
        s.price,
        s.billing,
        s.is_offered,
        s.is_enabled,
        s.schedule,
        s.contact_ext
      );
    }
  }

  // 6. Seed Maninine Restaurant Menu (using real dishes photographed in public/assets/aistudio) & Tables
  const menuCount = (db.prepare('SELECT COUNT(*) as c FROM restaurant_menu_items').get() as { c: number }).c;
  if (menuCount === 0) {
    const items = [
      {
        name: 'Smoked Salmon & Avocado Tartare Roll',
        category: 'Starters',
        description: 'Fresh avocado citrus tartare wrapped in Norwegian smoked salmon with herb oil.',
        price: 2200,
        image: '/assets/aistudio/39382310_e711918b.jpg',
      },
      {
        name: 'Mediterranean Prawn & Citrus Garden Salad',
        category: 'Starters',
        description: 'Sautéed Mediterranean prawns over crisp greens, orange segments, and balsamic glaze.',
        price: 2400,
        image: '/assets/aistudio/b9ac70b2_03f97d23.jpg',
      },
      {
        name: 'Gourmet Chicken Caesar Salad',
        category: 'Starters',
        description: 'Chargrilled chicken breast, shaved parmesan, crunchy croutons, and house Caesar dressing.',
        price: 1800,
        image: '/assets/aistudio/dd1ca33d_ca0bd919.jpg',
      },
      {
        name: 'Botanical Herb & Citrus Garden Tartare',
        category: 'Starters',
        description: 'Seasonal garden composition plated with aromatic herb emulsion.',
        price: 1700,
        image: '/assets/aistudio/619ebaa1_0175dedf.jpg',
      },
      {
        name: 'Seared Beef Fillet & Roasted Root Vegetables',
        category: 'Mains',
        description: 'Tender prime beef fillet seared to order with caramelized root vegetables and jus.',
        price: 4200,
        image: '/assets/aistudio/382b9c39_b0bc3524.jpg',
      },
      {
        name: 'Grilled Mediterranean Whole Fish & Citrus Jus',
        category: 'Mains',
        description: 'Chargrilled whole Mediterranean catch served with glazed baby carrots and lemon jus.',
        price: 3900,
        image: '/assets/aistudio/e746a803_b1284aa9.jpg',
      },
      {
        name: 'Chef’s Creamy Mushroom Medallions',
        category: 'Mains',
        description: 'Pan-seared medallions finished in velvety wild mushroom cream sauce.',
        price: 3400,
        image: '/assets/aistudio/fba2ca01_7c766a87.jpg',
      },
      {
        name: 'Crispy Chicken Supreme & Saffron Almond Rice',
        category: 'Mains',
        description: 'Golden crispy supreme accompanied by fragrant saffron rice and toasted almonds.',
        price: 2900,
        image: '/assets/aistudio/d04c9e3e_d960fccc.jpg',
      },
      {
        name: 'Stuffed Poultry Ballotine & Dark Jus',
        category: 'Mains',
        description: 'Slow-cooked stuffed poultry ballotine glazed with rich dark reduction.',
        price: 3200,
        image: '/assets/aistudio/e6738c54_b6c84f8f.jpg',
      },
      {
        name: 'Artisanal Pizza & Wild Mushroom Risotto',
        category: 'Mains',
        description: 'Stone-baked artisanal flatbread paired with creamy truffle mushroom risotto.',
        price: 2600,
        image: '/assets/aistudio/c9c18c05_94e82eed.jpg',
      },
      {
        name: 'Fresh Tropical Fruit & Mango Sorbet',
        category: 'Desserts',
        description: 'Seasonal chilled fruit platter served with house-churned mango sorbet.',
        price: 1400,
        image: '/assets/aistudio/f5c0b6ea_b4eb8f67.jpg',
      },
      {
        name: 'Signature Chocolate Shake & Blue Lagoon Mocktail',
        category: 'Beverages',
        description: 'Maninine Bar signature handcrafted mocktail or rich dark chocolate shake.',
        price: 1100,
        image: '/assets/aistudio/bdd99bd4_1c4d7435.jpg',
      },
    ];
    const insertMenu = db.prepare(
      `INSERT INTO restaurant_menu_items (name, category, description, price, image, is_available, is_room_service)
       VALUES (?, ?, ?, ?, ?, 1, 1)`
    );
    for (const item of items) {
      insertMenu.run(item.name, item.category, item.description, item.price, item.image);
    }
  }

  const tableCount = (db.prepare('SELECT COUNT(*) as c FROM restaurant_tables').get() as { c: number }).c;
  if (tableCount === 0) {
    const tables = [
      { number: 'T-01', zone: 'Botanical Wall', capacity: 2 },
      { number: 'T-02', zone: 'Botanical Wall', capacity: 2 },
      { number: 'T-03', zone: 'Main Dining', capacity: 4 },
      { number: 'T-04', zone: 'Main Dining', capacity: 4 },
      { number: 'T-05', zone: 'Main Dining', capacity: 6 },
      { number: 'T-06', zone: 'Window Alcove', capacity: 4 },
      { number: 'T-07', zone: 'Velvet Lounge', capacity: 4 },
      { number: 'T-08', zone: 'Velvet Lounge', capacity: 6 },
      { number: 'B-01', zone: 'Maninine Bar', capacity: 2 },
      { number: 'B-02', zone: 'Maninine Bar', capacity: 2 },
    ];
    const insertTable = db.prepare(
      `INSERT INTO restaurant_tables (table_number, zone, capacity, status) VALUES (?, ?, ?, 'Available')`
    );
    for (const t of tables) {
      insertTable.run(t.number, t.zone, t.capacity);
    }
  }

  // 7. Seed Default Hotel Settings (Algeria / Africa/Algiers / DZD / EN-FR-AR)
  const settingsCount = (db.prepare('SELECT COUNT(*) as c FROM hotel_settings').get() as { c: number }).c;
  if (settingsCount === 0) {
    const defaultSettings = {
      hotelName: HOTEL_INFO.name,
      fullName: HOTEL_INFO.fullName,
      logoUrl: LOGO_IMAGE,
      address: HOTEL_INFO.address,
      shortAddress: HOTEL_INFO.shortAddress,
      city: 'Bouchaoui 3, Chéraga, Algiers',
      country: 'Algeria',
      timezone: 'Africa/Algiers',
      currency: 'DZD',
      supportedLanguages: ['en', 'fr', 'ar'],
      defaultLanguage: 'en',
      email: HOTEL_INFO.email,
      receptionPhone: HOTEL_INFO.receptionPhone,
      restaurantPhone: HOTEL_INFO.restaurantPhone,
      googleMapsUrl: HOTEL_INFO.googleMapsUrl,
      instagramUrl: HOTEL_INFO.instagramUrl,
      instagramHandle: HOTEL_INFO.instagramHandle,
      facebookUrl: HOTEL_INFO.facebookUrl,
      checkInTime: '14:00',
      checkOutTime: '12:00',
      taxRatePercent: 9,
      touristTaxPerNight: 0,
      paymentMethods: ['Cash', 'CIB / Edahabia', 'Bank Transfer', 'Visa / Mastercard'],
      reservationPolicy: 'Arrivée après 14h00, départ avant 12h00. Parking gratuit sur place, WiFi gratuit et établissement non-fumeur partout. Une pièce d’identité valide est requise à l’arrivée.',
      cancellationPolicy: 'Annulation gratuite jusqu’à 48 heures avant la date d’arrivée prévue.',
      emailNotifications: {
        onNewBooking: true,
        onCancellation: true,
        onCheckInReminder: true,
        recipientEmail: HOTEL_INFO.email,
      },
      websiteIntegration: {
        onlineBookingEnabled: true,
        autoConfirmWebsiteBookings: false,
        showPromotionsOnWebsite: true,
        showTestimonialsOnWebsite: true,
      },
    };
    db.prepare(`INSERT INTO hotel_settings (key, value_json) VALUES ('general', ?)`).run(
      JSON.stringify(defaultSettings)
    );
  }

  // 8. Seed Default Website CMS Sections (Draft === Published initially)
  const cmsCount = (db.prepare('SELECT COUNT(*) as c FROM cms_content').get() as { c: number }).c;
  if (cmsCount === 0) {
    const sections: Record<string, unknown> = {
      hero: {
        line1: 'Un Séjour',
        line2: 'd’Exception',
        line3: 'à Bouchaoui.',
        subtitle:
          'Dar Diaf Bouchaoui profite d’un emplacement privilégié à Alger, à moins de 5 minutes de la Forêt de Bouchaoui et de MégaKart de Chéraga, avec 2 piscines (intérieure & extérieure), Centre Spa et Restaurant Maninine.',
        heroImage: HERO_IMAGE,
        heroVideoUrl: '',
        checkInOutValue: '14:00 / 12:00',
      },
      announcement: {
        enabled: false,
        text: '',
        linkLabel: '',
        linkTarget: '#rooms',
      },
      about: {
        title: 'Dar Diaf Bouchaoui — Sérénité & Hospitalité à Alger',
        subtitle:
          'Quartier Dar Diaf, 16000 Alger — 2 piscines (intérieure & extérieure), Centre Spa, Jardin, Terrasse, Pavillon de mariage et salles de conférences.',
        properties: PROPERTIES,
        lobbyImage: RECEPTION_LOBBY_IMAGE,
      },
      restaurant: {
        name: 'Restaurant Maninine',
        subtitle: 'Nourriture & Boissons · Salle, Terrasse & Room Service',
        phone: HOTEL_INFO.restaurantPhone,
        hours: '07:00 – 23:30 (Service d’étage 24h/24)',
        description:
          'Savourez une cuisine algérienne et méditerranéenne raffinée au Restaurant Maninine au sein de Dar Diaf Bouchaoui, prolongée par notre jardin, notre terrasse et notre salon lounge.',
        bannerImage: SPA_DINING_IMAGE,
      },
      contact: {
        address: HOTEL_INFO.address,
        shortAddress: HOTEL_INFO.shortAddress,
        email: HOTEL_INFO.email,
        receptionPhone: HOTEL_INFO.receptionPhone,
        restaurantPhone: HOTEL_INFO.restaurantPhone,
        googleMapsUrl: HOTEL_INFO.googleMapsUrl,
        instagramUrl: HOTEL_INFO.instagramUrl,
        instagramHandle: HOTEL_INFO.instagramHandle,
        facebookUrl: HOTEL_INFO.facebookUrl,
      },
      faqs: [
        {
          id: 'faq-1',
          question: "Une connexion internet/Wifi est-elle disponible dans l'établissement Dar Diaf Bouchaoui ?",
          answer:
            "Oui, une connexion WiFi gratuite est disponible dans l'ensemble de l'établissement Dar Diaf Bouchaoui, y compris dans toutes les chambres, suites, espaces communs et salles de réunions.",
        },
        {
          id: 'faq-2',
          question: "Est-ce qu'un parking est disponible dans l'établissement Dar Diaf Bouchaoui ?",
          answer:
            "Oui, un parking sur place entièrement gratuit est mis à la disposition de tous nos clients durant leur séjour.",
        },
        {
          id: 'faq-3',
          question: "Quels sont les services de réception de l'établissement Dar Diaf Bouchaoui ?",
          answer:
            "Notre réception est ouverte 24h/24 avec une équipe multilingue parlant Arabe, Français et Anglais. L'arrivée s'effectue après 14h00 et le départ avant 12h00.",
        },
        {
          id: 'faq-4',
          question: "Un service de nettoyage est-il proposé dans l'établissement Dar Diaf Bouchaoui ?",
          answer:
            "Oui, un service de ménage quotidien soigné ainsi qu'un service de blanchisserie et repassage sont proposés dans un établissement entièrement non-fumeur.",
        },
        {
          id: 'faq-5',
          question: "Quelles options de transport / transfert sont proposées par l'établissement Dar Diaf Bouchaoui ?",
          answer:
            "Dar Diaf Bouchaoui se trouve à 27 km de l'aéroport Houari Boumediene (ALG). Un service de transfert privé depuis et vers l'aéroport peut être organisé sur demande auprès de notre réception au 020 35 32 06.",
        },
      ],
    };

    const insertCms = db.prepare(
      `INSERT INTO cms_content (section_key, draft_json, published_json) VALUES (?, ?, ?)`
    );
    for (const [key, val] of Object.entries(sections)) {
      const json = JSON.stringify(val);
      insertCms.run(key, json, json);
    }
  } else {
    // Idempotently upgrade legacy default hero image path to the approved high-res exterior photograph
    const heroRow = db
      .prepare(`SELECT draft_json, published_json FROM cms_content WHERE section_key = 'hero'`)
      .get() as { draft_json: string; published_json: string } | undefined;
    if (heroRow) {
      const legacyHero = '/assets/aistudio/unnamed__2__269fb409.jpg';
      const upgradeJson = (raw: string) => {
        try {
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          if (!parsed.heroImage || parsed.heroImage === legacyHero) {
            parsed.heroImage = HERO_IMAGE;
            return JSON.stringify(parsed);
          }
        } catch {
          // Leave custom JSON untouched
        }
        return raw;
      };
      const nextDraft = upgradeJson(heroRow.draft_json);
      const nextPub = upgradeJson(heroRow.published_json);
      if (nextDraft !== heroRow.draft_json || nextPub !== heroRow.published_json) {
        db.prepare(
          `UPDATE cms_content SET draft_json = ?, published_json = ?, updated_at = datetime('now') WHERE section_key = 'hero'`
        ).run(nextDraft, nextPub);
      }
    }
  }
}
