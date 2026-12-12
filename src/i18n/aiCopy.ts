import { Language } from './translations';

export interface AiConciergeCopy {
  brandName: string;
  tagline: string;
  triggerShort: string;
  openAria: string;
  closeAria: string;
  clearSessionAria: string;
  clearSessionLabel: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  digitalConciergeNote: string;
  inputPlaceholder: string;
  sendAria: string;
  thinkingLabel: string;
  fallbackBanner: string;
  networkError: string;
  retryLabel: string;
  suggestions: {
    id: string;
    label: string;
    prompt: string;
  }[];
  checkStatusShortcut: string;
  card: {
    viewDetails: string;
    requestStay: string;
    availableCount: (n: number) => string;
    unavailable: string;
    perNight: string;
    totalForNights: (n: number) => string;
    upToGuests: (n: number) => string;
  };
  bookingForm: {
    title: string;
    subtitle: string;
    checkIn: string;
    checkOut: string;
    adults: string;
    children: string;
    fullName: string;
    email: string;
    phone: string;
    specialRequests: string;
    specialRequestsPlaceholder: string;
    reviewSummaryCta: string;
    continueInFormCta: string;
    summaryTitle: string;
    approvalRuleNotice: string;
    explicitConsentLabel: string;
    submitFinalCta: string;
    editDetails: string;
    cancel: string;
    submitting: string;
    unavailableError: string;
    invalidFieldsError: string;
  };
  confirmation: {
    badge: string;
    title: string;
    body: string;
    referenceLabel: string;
    statusLabel: string;
    statusValue: string;
    checkStatusCta: string;
  };
  statusLookup: {
    title: string;
    subtitle: string;
    referencePlaceholder: string;
    contactPlaceholder: string;
    verifyCta: string;
    checking: string;
    labels: {
      pending: string;
      confirmed: string;
      rejected: string;
      cancelled: string;
      checked_in: string;
      checked_out: string;
      other: string;
    };
    explanations: {
      pending: string;
      confirmed: string;
      rejected: string;
      cancelled: string;
      checked_in: string;
      checked_out: string;
      other: string;
    };
  };
  location: {
    eyebrow: string;
    directionsCta: string;
    openMapsCta: string;
  };
  handover: {
    eyebrow: string;
    title: string;
    callReception: string;
    callDining: string;
    forwardToggle: string;
    consentLabel: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    sendToReceptionCta: string;
    sentSuccess: (id: number) => string;
  };
}

export const AI_COPY: Record<Language, AiConciergeCopy> = {
  en: {
    brandName: 'HOTEL DAR DIAF AI',
    tagline: 'Your Personal Hotel Concierge',
    triggerShort: 'Concierge AI',
    openAria: 'Open Hotel Dar Diaf AI Concierge',
    closeAria: 'Close Hotel Dar Diaf AI Concierge',
    clearSessionAria: 'Start a new conversation',
    clearSessionLabel: 'New chat',
    welcomeTitle: 'Welcome to Hotel Dar Diaf.',
    welcomeSubtitle: 'How may I assist you with your stay?',
    digitalConciergeNote:
      'Digital concierge connected to live Hotel Dar Diaf accommodations, pricing, and reception.',
    inputPlaceholder: 'Ask about residences, dates, prices, or Algiers…',
    sendAria: 'Send message',
    thinkingLabel: 'Consulting hotel concierge…',
    fallbackBanner:
      'Direct verified hotel lookup mode active — live rooms, rates, and booking requests remain fully available.',
    networkError:
      'I encountered a brief connection issue. You may retry, use the booking form directly, or reach reception at 020 35 32 06.',
    retryLabel: 'Try Again',
    suggestions: [
      {
        id: 'find',
        label: 'Find My Accommodation',
        prompt: 'Help me find the best accommodation for my stay at Hotel Dar Diaf.',
      },
      {
        id: 'availability',
        label: 'Check Availability',
        prompt: 'I would like to check room availability and live prices for my stay dates.',
      },
      {
        id: 'rooms',
        label: 'Explore Rooms',
        prompt: 'Show me your studios, F2/F3 apartments, and Royal VIP residence.',
      },
      {
        id: 'info',
        label: 'Hotel Information',
        prompt: 'What are the check-in times, included breakfast, covered parking, and facilities?',
      },
      {
        id: 'algiers',
        label: 'Explore Algiers',
        prompt: 'Where is Hotel Dar Diaf located and what landmarks or places can I visit nearby in Algiers?',
      },
      {
        id: 'reception',
        label: 'Contact Reception',
        prompt: 'I would like to contact hotel reception for personal assistance.',
      },
    ],
    checkStatusShortcut: 'Check Booking Request Status',
    card: {
      viewDetails: 'View Details',
      requestStay: 'Request This Accommodation',
      availableCount: (n) => `${n} available`,
      unavailable: 'Unavailable for dates',
      perNight: '/ night',
      totalForNights: (n) => `Total for ${n} night${n > 1 ? 's' : ''} (incl. taxes)`,
      upToGuests: (n) => `Up to ${n} guests`,
    },
    bookingForm: {
      title: 'Request This Residence',
      subtitle: 'Complete your request here or continue in the full booking form.',
      checkIn: 'Arrival',
      checkOut: 'Departure',
      adults: 'Adults',
      children: 'Children',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Telephone',
      specialRequests: 'Special Requests (Optional)',
      specialRequestsPlaceholder: 'Late arrival, celebration setup, airport transfer…',
      reviewSummaryCta: 'Review Booking Summary',
      continueInFormCta: 'Continue in Booking Form',
      summaryTitle: 'Booking Request Summary',
      approvalRuleNotice:
        'Submitting this request sends it to Hotel Dar Diaf administration for review. Your status will be Pending Administrative Approval until staff confirms it.',
      explicitConsentLabel:
        'I confirm these stay details and understand this request requires administrative approval.',
      submitFinalCta: 'Confirm & Submit Request',
      editDetails: 'Edit Details',
      cancel: 'Cancel',
      submitting: 'Submitting Request…',
      unavailableError: 'This residence is unavailable for the chosen dates. Please adjust your dates.',
      invalidFieldsError: 'Please enter a valid full name, email address, and telephone number.',
    },
    confirmation: {
      badge: 'Pending Administrative Approval',
      title: 'Booking Request Received',
      body: 'Your request has been logged with Hotel Dar Diaf administration. It is not yet confirmed—our team will review and respond promptly.',
      referenceLabel: 'Request Reference',
      statusLabel: 'Current Status',
      statusValue: 'Pending Administrative Approval',
      checkStatusCta: 'Check Live Status',
    },
    statusLookup: {
      title: 'Verify Booking Request Status',
      subtitle: 'Enter your booking reference and the email or phone number used for your request.',
      referencePlaceholder: 'Reference (e.g. KL-123456)',
      contactPlaceholder: 'Email or telephone number',
      verifyCta: 'Check Status',
      checking: 'Verifying…',
      labels: {
        pending: 'Pending Administrative Approval',
        confirmed: 'Approved & Confirmed',
        rejected: 'Declined by Administration',
        cancelled: 'Cancelled',
        checked_in: 'Checked In',
        checked_out: 'Completed Stay',
        other: 'In Review',
      },
      explanations: {
        pending: 'Your request is currently awaiting review and approval by Hotel Dar Diaf administration.',
        confirmed: 'Your booking has been approved and confirmed by Hotel Dar Diaf administration. We look forward to welcoming you.',
        rejected: 'This booking request could not be approved. Please contact reception at 020 35 32 06 for alternative dates or residences.',
        cancelled: 'This booking request has been cancelled.',
        checked_in: 'You are currently checked in at Hotel Dar Diaf.',
        checked_out: 'This stay has been completed. Thank you for staying with us.',
        other: 'Please contact reception for the latest update on your request.',
      },
    },
    location: {
      eyebrow: 'Verified Location · Bouchaoui 3, Chéraga, Algiers',
      directionsCta: 'Get Directions',
      openMapsCta: 'Google Maps',
    },
    handover: {
      eyebrow: 'Hotel Reception Desk · 24/7',
      title: 'Personal Assistance',
      callReception: 'Call Reception',
      callDining: 'Maninine Desk',
      forwardToggle: 'Forward Summary to Reception',
      consentLabel: 'I consent to forward my contact details and inquiry summary to hotel reception.',
      summaryLabel: 'How can reception assist you?',
      summaryPlaceholder: 'Group stays, authorization requests, special occasions, or questions…',
      sendToReceptionCta: 'Send to Reception',
      sentSuccess: (id) => `Forwarded to hotel reception (Inquiry #${id}). Our team will follow up directly.`,
    },
  },

  fr: {
    brandName: 'HOTEL DAR DIAF AI',
    tagline: 'Votre Concierge Hôtelier Personnel',
    triggerShort: 'Concierge IA',
    openAria: 'Ouvrir Hotel Dar Diaf AI',
    closeAria: 'Fermer Hotel Dar Diaf AI',
    clearSessionAria: 'Nouvelle conversation',
    clearSessionLabel: 'Nouveau',
    welcomeTitle: 'Bienvenue à Hotel Dar Diaf.',
    welcomeSubtitle: 'Comment puis-je vous accompagner pour votre séjour ?',
    digitalConciergeNote:
      'Concierge numérique connecté en temps réel aux résidences, tarifs et à la réception de Hotel Dar Diaf.',
    inputPlaceholder: 'Résidences, dates, tarifs ou séjour à Alger…',
    sendAria: 'Envoyer le message',
    thinkingLabel: 'Consultation du concierge…',
    fallbackBanner:
      'Mode de consultation directe vérifiée actif — nos résidences, tarifs réels et demandes de réservation restent pleinement accessibles.',
    networkError:
      'Une brève interruption réseau est survenue. Vous pouvez réessayer, ouvrir le formulaire de réservation ou contacter la réception au 020 35 32 06.',
    retryLabel: 'Réessayer',
    suggestions: [
      {
        id: 'find',
        label: 'Trouver Mon Hébergement',
        prompt: 'Aidez-moi à trouver la résidence idéale pour mon séjour à Hotel Dar Diaf.',
      },
      {
        id: 'availability',
        label: 'Vérifier les Disponibilités',
        prompt: 'Je souhaite vérifier les disponibilités et tarifs réels pour mes dates.',
      },
      {
        id: 'rooms',
        label: 'Explorer les Chambres',
        prompt: 'Présentez-moi vos studios, appartements F2/F3 et la suite Royale VIP.',
      },
      {
        id: 'info',
        label: 'Informations Hôtel',
        prompt: 'Quels sont les horaires d’arrivée, le petit-déjeuner inclus, le garage couvert et les services ?',
      },
      {
        id: 'algiers',
        label: 'Découvrir Alger',
        prompt: 'Où se situe l’hôtel et quels lieux ou repères visiter à proximité à Alger ?',
      },
      {
        id: 'reception',
        label: 'Contacter la Réception',
        prompt: 'Je souhaite contacter la réception de l’hôtel pour une assistance personnalisée.',
      },
    ],
    checkStatusShortcut: 'Suivre une Demande de Réservation',
    card: {
      viewDetails: 'Voir les Détails',
      requestStay: 'Demander Cette Résidence',
      availableCount: (n) => `${n} disponible(s)`,
      unavailable: 'Indisponible à ces dates',
      perNight: '/ nuit',
      totalForNights: (n) => `Total pour ${n} nuit${n > 1 ? 's' : ''} (taxes incluses)`,
      upToGuests: (n) => `Jusqu’à ${n} voyageurs`,
    },
    bookingForm: {
      title: 'Demander Cette Résidence',
      subtitle: 'Complétez votre demande ici ou poursuivez dans le formulaire complet.',
      checkIn: 'Arrivée',
      checkOut: 'Départ',
      adults: 'Adultes',
      children: 'Enfants',
      fullName: 'Nom Complet',
      email: 'Adresse E-mail',
      phone: 'Téléphone',
      specialRequests: 'Demandes Particulières (Facultatif)',
      specialRequestsPlaceholder: 'Arrivée tardive, accueil romantique, transfert aéroport…',
      reviewSummaryCta: 'Vérifier le Récapitulatif',
      continueInFormCta: 'Continuer sur le Formulaire',
      summaryTitle: 'Récapitulatif de Votre Demande',
      approvalRuleNotice:
        'L’envoi de cette demande la transmet à la direction de Hotel Dar Diaf pour examen. Son statut restera En attente d’approbation administrative jusqu’à validation.',
      explicitConsentLabel:
        'Je confirme ces informations et comprends que la demande nécessite l’approbation administrative.',
      submitFinalCta: 'Confirmer et Envoyer la Demande',
      editDetails: 'Modifier',
      cancel: 'Annuler',
      submitting: 'Envoi en cours…',
      unavailableError: 'Cette résidence n’est pas disponible pour ces dates. Veuillez ajuster vos dates.',
      invalidFieldsError: 'Veuillez saisir un nom complet, un e-mail valide et un numéro de téléphone.',
    },
    confirmation: {
      badge: 'En attente d’approbation administrative',
      title: 'Demande de Réservation Enregistrée',
      body: 'Votre demande a bien été transmise à la direction de Hotel Dar Diaf. Elle n’est pas encore confirmée — notre équipe l’examinera dans les plus brefs délais.',
      referenceLabel: 'Référence de Demande',
      statusLabel: 'Statut Actuel',
      statusValue: 'En attente d’approbation administrative',
      checkStatusCta: 'Vérifier le Statut',
    },
    statusLookup: {
      title: 'Suivre Votre Demande de Réservation',
      subtitle: 'Saisissez votre référence et l’e-mail ou le téléphone utilisé lors de la demande.',
      referencePlaceholder: 'Référence (ex. KL-123456)',
      contactPlaceholder: 'E-mail ou téléphone',
      verifyCta: 'Vérifier le Statut',
      checking: 'Vérification…',
      labels: {
        pending: 'En attente d’approbation administrative',
        confirmed: 'Approuvée et Confirmée',
        rejected: 'Refusée par la Direction',
        cancelled: 'Annulée',
        checked_in: 'Séjour en Cours',
        checked_out: 'Séjour Terminé',
        other: 'En Cours d’Examen',
      },
      explanations: {
        pending: 'Votre demande est actuellement en attente de validation par la direction de Hotel Dar Diaf.',
        confirmed: 'Votre réservation a été approuvée et confirmée par la direction. Nous avons hâte de vous accueillir.',
        rejected: 'Cette demande n’a pas pu être validée. Contactez notre réception au 020 35 32 06 pour d’autres dates ou résidences.',
        cancelled: 'Cette demande de réservation a été annulée.',
        checked_in: 'Votre séjour à Hotel Dar Diaf est en cours.',
        checked_out: 'Ce séjour est terminé. Merci pour votre confiance.',
        other: 'Veuillez contacter la réception pour le suivi détaillé.',
      },
    },
    location: {
      eyebrow: 'Adresse Vérifiée · Bouchaoui 3, Chéraga, Alger',
      directionsCta: 'Itinéraire',
      openMapsCta: 'Google Maps',
    },
    handover: {
      eyebrow: 'Réception de l’Hôtel · 24h/24',
      title: 'Assistance Personnalisée',
      callReception: 'Appeler la Réception',
      callDining: 'Table Maninine',
      forwardToggle: 'Transmettre un Résumé à la Réception',
      consentLabel: 'J’accepte de transmettre mes coordonnées et le résumé de ma demande à la réception.',
      summaryLabel: 'Comment la réception peut-elle vous aider ?',
      summaryPlaceholder: 'Séjour de groupe, demande spéciale, question administrative…',
      sendToReceptionCta: 'Envoyer à la Réception',
      sentSuccess: (id) => `Transmis à la réception de l’hôtel (Demande #${id}). Notre équipe vous répondra directement.`,
    },
  },

  ar: {
    brandName: 'HOTEL DAR DIAF AI',
    tagline: 'الكونسيرج الفندقي الشخصي',
    triggerShort: 'الكونسيرج الذكي',
    openAria: 'فتح مساعد فندق دار الضياف الذكي',
    closeAria: 'إغلاق مساعد فندق دار الضياف الذكي',
    clearSessionAria: 'بدء محادثة جديدة',
    clearSessionLabel: 'محادثة جديدة',
    welcomeTitle: 'مرحباً بكم في فندق دار الضياف.',
    welcomeSubtitle: 'كيف يمكنني مساعدتكم في تنظيم إقامتكم؟',
    digitalConciergeNote:
      'كونسيرج رقمي متصل مباشرةً ببيانات الإقامات، الأسعار الفعلية، ونظام الحجز والاستقبال في الفندق.',
    inputPlaceholder: 'اسأل عن الشقق، التواريخ، الأسعار أو الجزائر…',
    sendAria: 'إرسال الرسالة',
    thinkingLabel: 'جارٍ استشارة بيانات الفندق…',
    fallbackBanner:
      'وضع الاستعلام الفندقي المباشر نشط — جميع الإقامات والأسعار الموثّقة وطلبات الحجز متاحة بالكامل.',
    networkError:
      'حدث انقطاع مؤقت في الاتصال. يمكنك إعادة المحاولة، استخدام نموذج الحجز المباشر، أو الاتصال بالاستقبال على 020 35 32 06.',
    retryLabel: 'إعادة المحاولة',
    suggestions: [
      {
        id: 'find',
        label: 'ابحث عن إقامتي المناسبة',
        prompt: 'ساعدني في اختيار أنسب شقة أو استوديو لإقامتي في فندق دار الضياف.',
      },
      {
        id: 'availability',
        label: 'التحقق من التوفر',
        prompt: 'أرغب في التحقق من التوفر والأسعار الفعلية لتواريخ إقامتي.',
      },
      {
        id: 'rooms',
        label: 'استعراض الإقامات',
        prompt: 'أرني الاستوديوهات وشقق F2 وF3 والجناح الملكي VIP المتوفرة لديكم.',
      },
      {
        id: 'info',
        label: 'معلومات الفندق',
        prompt: 'ما هي أوقات تسجيل الدخول والمغادرة، الإفطار المجاني، المرآب المغطى والخدمات المتوفرة؟',
      },
      {
        id: 'algiers',
        label: 'استكشاف الجزائر العاصمة',
        prompt: 'أين يقع الفندق بالتحديد وما أبرز المعالم والأماكن القريبة في بوشاوي 3، الشراقة والجزائر العاصمة؟',
      },
      {
        id: 'reception',
        label: 'التواصل مع الاستقبال',
        prompt: 'أرغب في التواصل مع مكتب الاستقبال للحصول على مساعدة شخصية.',
      },
    ],
    checkStatusShortcut: 'متابعة حالة طلب حجز',
    card: {
      viewDetails: 'عرض التفاصيل',
      requestStay: 'طلب هذه الإقامة',
      availableCount: (n) => `${n} متاح`,
      unavailable: 'غير متاح لهذه التواريخ',
      perNight: '/ ليلة',
      totalForNights: (n) => `الإجمالي لـ ${n} ليلة (شامل الرسوم)`,
      upToGuests: (n) => `حتى ${n} نزلاء`,
    },
    bookingForm: {
      title: 'تقديم طلب لهذه الإقامة',
      subtitle: 'أكمل طلبك هنا أو تابع عبر نموذج الحجز الكامل.',
      checkIn: 'تاريخ الوصول',
      checkOut: 'تاريخ المغادرة',
      adults: 'البالغون',
      children: 'الأطفال',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      specialRequests: 'ملاحظات أو طلبات خاصة (اختياري)',
      specialRequestsPlaceholder: 'وصول متأخر، تجهيز مناسبة خاصة، توصيل للمطار…',
      reviewSummaryCta: 'مراجعة ملخص الطلب',
      continueInFormCta: 'المتابعة في نموذج الحجز',
      summaryTitle: 'ملخص طلب الحجز',
      approvalRuleNotice:
        'عند إرسال الطلب يُحال إلى إدارة فندق دار الضياف للمراجعة. تكون الحالة «قيد موافقة الإدارة» ولا يُعد الحجز مؤكداً حتى تتم الموافقة الرسمية.',
      explicitConsentLabel:
        'أؤكد صحة بيانات الإقامة وأتفهم أن الطلب يخضع لموافقة إدارة الفندق.',
      submitFinalCta: 'تأكيد وإرسال طلب الحجز',
      editDetails: 'تعديل البيانات',
      cancel: 'إلغاء',
      submitting: 'جارٍ إرسال الطلب…',
      unavailableError: 'هذه الإقامة غير متوفرة للتواريخ المختارة. يرجى اختيار تواريخ أخرى.',
      invalidFieldsError: 'يرجى إدخال الاسم الكامل وبريد إلكتروني صحيح ورقم هاتف صالح.',
    },
    confirmation: {
      badge: 'قيد موافقة الإدارة',
      title: 'تم استلام طلب الحجز',
      body: 'تم تسجيل طلبكم لدى إدارة فندق دار الضياف. الطلب ليس مؤكداً بعد، وسيقوم فريق الإدارة بمراجعته والرد عليكم في أقرب وقت.',
      referenceLabel: 'رقم مرجع الطلب',
      statusLabel: 'الحالة الحالية',
      statusValue: 'قيد موافقة الإدارة',
      checkStatusCta: 'التحقق من الحالة',
    },
    statusLookup: {
      title: 'التحقق من حالة طلب الحجز',
      subtitle: 'أدخل رقم المرجع مع البريد الإلكتروني أو رقم الهاتف المستخدم عند تقديم الطلب.',
      referencePlaceholder: 'رقم المرجع (مثال: KL-123456)',
      contactPlaceholder: 'البريد الإلكتروني أو رقم الهاتف',
      verifyCta: 'عرض الحالة',
      checking: 'جارٍ التحقق…',
      labels: {
        pending: 'قيد موافقة الإدارة',
        confirmed: 'معتمد ومؤكّد',
        rejected: 'تعذّر قبول الطلب',
        cancelled: 'ملغى',
        checked_in: 'تم تسجيل الدخول',
        checked_out: 'إقامة مكتملة',
        other: 'قيد المراجعة',
      },
      explanations: {
        pending: 'طلبكم حالياً قيد المراجعة والاعتماد من طرف إدارة فندق دار الضياف.',
        confirmed: 'تمت الموافقة على حجزكم وتأكيده من طرف إدارة الفندق. يسعدنا استقبالكم قريباً.',
        rejected: 'تعذّر اعتماد هذا الطلب من طرف الإدارة. يرجى التواصل مع الاستقبال على 020 35 32 06 لترتيب بديل مناسب.',
        cancelled: 'تم إلغاء طلب الحجز هذا.',
        checked_in: 'إقامتكم في فندق دار الضياف جارية حالياً.',
        checked_out: 'اكتملت هذه الإقامة. نشكركم لاختياركم فندق دار الضياف.',
        other: 'يرجى التواصل مع الاستقبال للحصول على آخر مستجدات طلبكم.',
      },
    },
    location: {
      eyebrow: 'الموقع الموثّق · بوشاوي 3، الشراقة، الجزائر العاصمة',
      directionsCta: 'فتح الاتجاهات',
      openMapsCta: 'خرائط جوجل',
    },
    handover: {
      eyebrow: 'مكتب الاستقبال · 24/7',
      title: 'مساعدة شخصية من فريقنا',
      callReception: 'الاتصال بالاستقبال',
      callDining: 'مطعم Maninine',
      forwardToggle: 'إرسال ملخص الطلب إلى الاستقبال',
      consentLabel: 'أوافق على إرسال بيانات التواصل وملخص طلبي إلى مكتب استقبال الفندق.',
      summaryLabel: 'كيف يمكن لفريق الاستقبال مساعدتكم؟',
      summaryPlaceholder: 'حجز جماعي، طلب موافقة خاصة، مناسبة عائلية، أو استفسار خاص…',
      sendToReceptionCta: 'إرسال إلى الاستقبال',
      sentSuccess: (id) => `تم إرسال طلبكم بنجاح إلى مكتب الاستقبال (المرجع #${id}). سيتواصل فريقنا معكم مباشرة.`,
    },
  },
};
