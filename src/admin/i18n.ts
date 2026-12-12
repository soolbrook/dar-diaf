import { Language } from '../i18n/translations';

export type AdminModuleKey =
  | 'dashboard'
  | 'reservations'
  | 'calendar'
  | 'rooms'
  | 'frontdesk'
  | 'housekeeping'
  | 'guests'
  | 'services'
  | 'restaurant'
  | 'promotions'
  | 'reviews'
  | 'finance'
  | 'reports'
  | 'staff'
  | 'cms'
  | 'media'
  | 'notifications'
  | 'logs'
  | 'settings';

export interface AdminStrings {
  portalTitle: string;
  groups: {
    overview: string;
    operations: string;
    services: string;
    business: string;
    website: string;
    system: string;
  };
  nav: Record<AdminModuleKey, string>;
  common: {
    search: string;
    filter: string;
    all: string;
    save: string;
    cancel: string;
    create: string;
    edit: string;
    delete: string;
    close: string;
    refresh: string;
    exportCsv: string;
    print: string;
    viewSite: string;
    signOut: string;
    newBooking: string;
    loading: string;
    noData: string;
    actions: string;
    status: string;
    date: string;
    amount: string;
    guest: string;
    room: string;
  };
  login: {
    eyebrow: string;
    title: string;
    subtitle: string;
    email: string;
    password: string;
    signIn: string;
    signingIn: string;
    backToWebsite: string;
    securityNote: string;
  };
}

export const ADMIN_I18N: Record<Language, AdminStrings> = {
  en: {
    portalTitle: 'Hotel Management Suite',
    groups: {
      overview: 'Overview',
      operations: 'Hotel Operations',
      services: 'Services',
      business: 'Business Management',
      website: 'Website',
      system: 'System',
    },
    nav: {
      dashboard: 'Dashboard',
      reservations: 'Reservations',
      calendar: 'Calendar',
      rooms: 'Rooms & Pricing',
      frontdesk: 'Check-In / Check-Out',
      housekeeping: 'Housekeeping',
      guests: 'Guests',
      services: 'Hotel Services',
      restaurant: 'Restaurant',
      promotions: 'Offers & Promotions',
      reviews: 'Reviews',
      finance: 'Finance',
      reports: 'Reports & Analytics',
      staff: 'Staff & Users',
      cms: 'Website Content',
      media: 'Media & Gallery',
      notifications: 'Notifications',
      logs: 'Activity Logs',
      settings: 'Settings',
    },
    common: {
      search: 'Search...',
      filter: 'Filter',
      all: 'All',
      save: 'Save Changes',
      cancel: 'Cancel',
      create: 'Create',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
      refresh: 'Refresh',
      exportCsv: 'Export Excel / CSV',
      print: 'Print / PDF',
      viewSite: 'Public Website',
      signOut: 'Sign Out',
      newBooking: 'New Reservation',
      loading: 'Loading data...',
      noData: 'No records found',
      actions: 'Actions',
      status: 'Status',
      date: 'Date',
      amount: 'Amount',
      guest: 'Guest',
      room: 'Room',
    },
    login: {
      eyebrow: 'Authorized Staff Portal',
      title: 'Hotel Dar Diaf Management',
      subtitle: 'Sign in with your staff credentials to manage operations, reservations, dining, and website content.',
      email: 'Staff Email',
      password: 'Password',
      signIn: 'Access Management Suite',
      signingIn: 'Verifying credentials...',
      backToWebsite: 'Return to Public Website',
      securityNote: 'Protected by server-side session authentication and Role-Based Access Control.',
    },
  },
  fr: {
    portalTitle: 'Suite de Gestion Hôtelière',
    groups: {
      overview: 'Aperçu',
      operations: 'Opérations Hôtelières',
      services: 'Services',
      business: 'Gestion Commerciale',
      website: 'Site Web',
      system: 'Système',
    },
    nav: {
      dashboard: 'Tableau de bord',
      reservations: 'Réservations',
      calendar: 'Calendrier',
      rooms: 'Chambres & Tarifs',
      frontdesk: 'Check-In / Check-Out',
      housekeeping: 'Gouvernante & Ménage',
      guests: 'Clients (CRM)',
      services: 'Services Hôteliers',
      restaurant: 'Restaurant Maninine',
      promotions: 'Offres & Promotions',
      reviews: 'Avis Clients',
      finance: 'Finances & Paiements',
      reports: 'Rapports & Analyses',
      staff: 'Personnel & Rôles',
      cms: 'Contenu du Site',
      media: 'Médias & Galerie',
      notifications: 'Notifications',
      logs: 'Journal d’Activité',
      settings: 'Paramètres',
    },
    common: {
      search: 'Rechercher...',
      filter: 'Filtrer',
      all: 'Tous',
      save: 'Enregistrer',
      cancel: 'Annuler',
      create: 'Créer',
      edit: 'Modifier',
      delete: 'Supprimer',
      close: 'Fermer',
      refresh: 'Actualiser',
      exportCsv: 'Exporter Excel / CSV',
      print: 'Imprimer / PDF',
      viewSite: 'Site Public',
      signOut: 'Déconnexion',
      newBooking: 'Nouvelle Réservation',
      loading: 'Chargement...',
      noData: 'Aucune donnée trouvée',
      actions: 'Actions',
      status: 'Statut',
      date: 'Date',
      amount: 'Montant',
      guest: 'Client',
      room: 'Chambre',
    },
    login: {
      eyebrow: 'Portail Personnel Autorisé',
      title: 'Gestion Hotel Dar Diaf',
      subtitle: 'Connectez-vous avec vos identifiants pour gérer les réservations, chambres, restaurant et site web.',
      email: 'Email Professionnel',
      password: 'Mot de passe',
      signIn: 'Accéder à la Suite',
      signingIn: 'Vérification...',
      backToWebsite: 'Retour au Site Public',
      securityNote: 'Protégé par authentification serveur et contrôle d’accès par rôle (RBAC).',
    },
  },
  ar: {
    portalTitle: 'منصة إدارة الفندق',
    groups: {
      overview: 'نظرة عامة',
      operations: 'العمليات الفندقية',
      services: 'الخدمات',
      business: 'إدارة الأعمال',
      website: 'الموقع الإلكتروني',
      system: 'النظام',
    },
    nav: {
      dashboard: 'لوحة التحكم',
      reservations: 'الحجوزات',
      calendar: 'التقويم',
      rooms: 'الغرف والأسعار',
      frontdesk: 'تسجيل الدخول والخروج',
      housekeeping: 'التدبير المنزلي',
      guests: 'النزلاء (CRM)',
      services: 'خدمات الفندق',
      restaurant: 'مطعم Maninine',
      promotions: 'العروض والخصومات',
      reviews: 'التقييمات',
      finance: 'المالية والمدفوعات',
      reports: 'التقارير والتحليلات',
      staff: 'الموظفون والصلاحيات',
      cms: 'محتوى الموقع',
      media: 'الوسائط والمعرض',
      notifications: 'الإشعارات',
      logs: 'سجل النشاط',
      settings: 'الإعدادات',
    },
    common: {
      search: 'بحث...',
      filter: 'تصفية',
      all: 'الكل',
      save: 'حفظ التغييرات',
      cancel: 'إلغاء',
      create: 'إنشاء',
      edit: 'تعديل',
      delete: 'حذف',
      close: 'إغلاق',
      refresh: 'تحديث',
      exportCsv: 'تصدير Excel / CSV',
      print: 'طباعة / PDF',
      viewSite: 'الموقع العام',
      signOut: 'تسجيل الخروج',
      newBooking: 'حجز جديد',
      loading: 'جارٍ التحميل...',
      noData: 'لا توجد سجلات',
      actions: 'إجراءات',
      status: 'الحالة',
      date: 'التاريخ',
      amount: 'المبلغ',
      guest: 'النزيل',
      room: 'الغرفة',
    },
    login: {
      eyebrow: 'بوابة الموظفين المصرح لهم',
      title: 'إدارة فندق دار الضياف',
      subtitle: 'سجل الدخول بحساب الموظف لإدارة الحجوزات والغرف والمطعم ومحتوى الموقع.',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      signIn: 'الدخول إلى لوحة الإدارة',
      signingIn: 'جارٍ التحقق...',
      backToWebsite: 'العودة إلى الموقع العام',
      securityNote: 'محمي بمصادقة آمنة على الخادم وصلاحيات حسب الدور الوظيفي.',
    },
  },
};
