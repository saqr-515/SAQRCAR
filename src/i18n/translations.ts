export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export const translations = {
  ar: {
    // Brand
    brandName: 'SAQR للسيارات',
    brandSub: 'SAQR AUTOMOTIVE',

    // Navbar
    navHome: 'الرئيسية',
    navCars: 'أسطول السيارات',
    navOffers: 'العروض والتمويل',
    navServices: 'الخدمات والصيانة',
    navShowrooms: 'فروعنا',
    navSearchBtn: 'بحث...',
    navSearchPlaceholder: 'اكتب اسم السيارة أو الماركة (مثال: كامري، لكسز، SUV...)',
    navLogin: 'تسجيل الدخول',
    navMyAccount: 'حسابي',
    navSalesHotline: 'خدمة المبيعات:',
    navMainBranch: 'المركز الرئيسي: فلسطين',
    navFinance0: 'عروض التمويل 0% مرابحة',
    navCancel: 'إلغاء',
    navSuggestions: 'مقترحات:',

    // Categories
    catAll: 'الكل',
    catSedan: 'السيدان',
    catSUV: 'السيارات متعددة الاستخدامات SUV',
    catHybrid: 'الهجينة HEV',
    catLuxury: 'العائلية والفخمة',

    // Specs & Fuel
    fuelGasoline: 'بنزين',
    fuelHybrid: 'هجين',
    fuelElectric: 'كهرباء',
    transAuto: 'أوتوماتيك',
    transManual: 'يدوي',
    condNew: 'جديد - وكالة',
    condCertified: 'مستعمل معتمد',
    condPrice: 'سعر ممتاز',
    condWarranty: 'ضمان ممتد',

    // Hero
    heroBadge: 'معرض SAQR للسيارات المعتمدة',
    heroTitle: 'سوق السيارات الفاخرة والمعتمدة',
    heroDesc: 'تصفح أحدث طرازات السيارات الجديدة والمستعملة بأسعار الشراء المباشر، مواصفات فنية دقيقة، وضمان شامل مع خيارات التمويل الميسرة.',
    heroExploreBtn: 'استعرض أسطول السيارات',
    heroOffersBtn: 'عروض التمويل الميسر',
    heroStat1: '+150 سيارة جاهزة للتسليم الفوري',
    heroStat2: 'فحص كامل وتوثيق معتمد لكل سيارة',
    heroStat3: 'خيارات تمويل ميسرة بمرابحة تنافسية',

    // Quick Assistance
    quickTitle: 'خدمات سريعة ومباشرة',
    quickDesc: 'اختر الخدمة المطلوبة للتواصل الفوري مع أحد استشاري المبيعات',
    quickQuote: 'طلب عرض سعر',
    quickShowrooms: 'فروع المعارض',
    quickMaintenance: 'حجز صيانة',
    quickCalculator: 'حاسبة التمويل',

    // Filters & Grid
    filterTitle: 'تصفية النتائج',
    filterReset: 'إعادة ضبط',
    filterBrand: 'الماركة',
    filterAllBrands: 'جميع الماركات',
    filterMaxPrice: 'السعر الأقصى',
    filterFuelType: 'نوع الوقود',
    filterTransmission: 'ناقل الحركة',
    filterCondition: 'حالة السيارة',
    filterAllConditions: 'جميع الحالات',
    filterCategory: 'الفئة',
    filterAllCategories: 'جميع الفئات',
    filterSearchPlaceholder: 'البحث بالاسم أو المواصفات...',
    filterFound: 'تم العثور على',
    filterCarsCount: 'سيارة',
    filterSortBy: 'الترتيب:',
    filterSortLatest: 'الأحدث إضافة',
    filterSortPriceAsc: 'السعر: من الأقل للأعلى',
    filterSortPriceDesc: 'السعر: من الأعلى للأقل',
    filterSortMileageAsc: 'الأقل ممشى',
    filterSortYearDesc: 'سنة الصنع: الأحدث',
    filterNoResults: 'لم نجد سيارات مطابقة لخيارات البحث',
    filterNoResultsDesc: 'جرب تغيير خيارات التصفية أو إلغاء بعض شروط البحث للوصول إلى المزيد من السيارات المتاحة.',
    filterResetBtn: 'إعادة ضبط التصفية',

    // Car Card
    cardTotalCurrency: 'شيكل ₪',
    cardPerMonth: 'شيكل ₪ / شهرياً',
    cardOr: 'أو',
    cardTotalPrice: 'السعر الكلي',
    cardDetails: 'التفاصيل',
    cardContact: 'تواصل',
    cardZeroKm: 'أصفار (0 كم)',

    // Car Details Modal
    modalTechSpecs: 'جدول المواصفات التقنية',
    modalFeatures: 'التجهيزات والمميزات',
    modalAboutCar: 'نبذة عن السيارة:',
    modalFinalPrice: 'السعر النهائي المعروض',
    modalBookCTA: 'حجز أو تواصل',
    modalMileage: 'الممشى',
    modalTransmission: 'ناقل الحركة',
    modalFuelType: 'نوع الوقود',
    modalYear: 'سنة الصنع',

    // Booking Modal
    bookingTitle: 'طلب معاينة / حجز مبدئي',
    bookingFullName: 'الاسم الكامل *',
    bookingPhone: 'رقم الجوال *',
    bookingBranch: 'الفرع أو مدينة المعاينة',
    bookingNotes: 'استفسار أو ملاحظات (اختياري)',
    bookingCancel: 'إلغاء',
    bookingConfirm: 'تأكيد الطلب',
    bookingSuccessTitle: 'تم إرسال طلب الحجز بنجاح!',
    bookingSuccessDesc: 'شكراً لاختيارك شركة SAQR للسيارات. سيتواصل معك مسؤولو المبيعات خلال ساعات العمل الرسمية لتأكيد إجراءات المعاينة والتسليم.',

    // Service Modal
    serviceConcierge: 'خدمة العملاء المباشرة',
    serviceFullName: 'الاسم *',
    servicePhone: 'رقم الجوال *',
    serviceBranch: 'الفرع المفضل',
    serviceNotes: 'تفاصيل إضافية',
    serviceSend: 'إرسال',
    serviceSuccessTitle: 'تم استلام طلبك بنجاح!',
    serviceSuccessDesc: 'سيتواصل معك ممثل الخدمة المختص للرد على طلبك وتوفير التفاصيل كاملة.',

    // Auth Modal
    authTitle: 'تسجيل الدخول / إنشاء حساب',
    authPhone: 'رقم الجوال *',
    authSendCode: 'إرسال رمز التحقق',
    authSuccessTitle: 'تم تسجيل الدخول!',
    authSuccessDesc: 'أهلاً بك في حسابك الشخصي لدى SAQR للسيارات.',

    // Services Section
    servicesTag: 'خدمات المعرض والمبيعات',
    servicesTitle: 'باقة الخدمات المتاحة للعملاء',
    servicesDesc: 'نوفر حلول الشراء والتمويل والصيانة المعتمدة لضمان أقصى درجات الطمأنينة وسهولة امتلاك سيارتك القادمة.',
    servicesCTA: 'طلب الخدمة',

    // Offers Banner
    offersTag: 'عروض التمويل الميسر',
    offersTitle: 'برامج تمويل حصرية بنسبة مرابحة تنافسية 0% دفعة أولى',
    offersDesc: 'بالتعاون مع المؤسسات التمويلية المعتمدة. تشمل عروض الصيانة والتأمين الشامل الممتد.',
    offersBtn: 'استعرض عروض التمويل',

    // Footer
    footerBio: 'معرض ووجهة السيارات المعتمدة في فلسطين. نوفر أحدث الطرازات بأسعار الشراء المباشر وخيارات التمويل الميسرة.',
    footerBrands: 'أشهر الماركات',
    footerServices: 'خدمات المعرض',
    footerContact: 'الفروع والتواصل',
    footerRights: '© 2026 تم التصميم والتطوير بواسطة mohammad · SAQR',
    footerTerms: 'الشروط والأحكام',
    footerPrivacy: 'سياسة الخصوصية'
  },

  en: {
    // Brand
    brandName: 'SAQR Cars',
    brandSub: 'SAQR AUTOMOTIVE',

    // Navbar
    navHome: 'Home',
    navCars: 'Car Fleet',
    navOffers: 'Offers & Finance',
    navServices: 'Services',
    navShowrooms: 'Branches',
    navSearchBtn: 'Search...',
    navSearchPlaceholder: 'Type model or brand (e.g., Camry, Lexus, SUV...)',
    navLogin: 'Sign In',
    navMyAccount: 'My Account',
    navSalesHotline: 'Sales Hotline:',
    navMainBranch: 'Main Branch: Palestine',
    navFinance0: '0% Profit Financing Offers',
    navCancel: 'Cancel',
    navSuggestions: 'Suggestions:',

    // Categories
    catAll: 'All',
    catSedan: 'Sedans',
    catSUV: 'SUVs & 4x4',
    catHybrid: 'Hybrid HEV',
    catLuxury: 'Luxury & Family',

    // Specs & Fuel
    fuelGasoline: 'Gasoline',
    fuelHybrid: 'Hybrid',
    fuelElectric: 'Electric',
    transAuto: 'Automatic',
    transManual: 'Manual',
    condNew: 'New - Certified',
    condCertified: 'Certified Pre-Owned',
    condPrice: 'Great Price',
    condWarranty: 'Extended Warranty',

    // Hero
    heroBadge: 'SAQR Certified Showroom',
    heroTitle: 'Luxury & Certified Automotive Marketplace',
    heroDesc: 'Browse new and certified pre-owned cars with transparent pricing, detailed technical specifications, and flexible financing options.',
    heroExploreBtn: 'Explore Car Fleet',
    heroOffersBtn: 'Easy Financing Offers',
    heroStat1: '+150 Cars Ready for Immediate Delivery',
    heroStat2: 'Full Inspection & Certified Documentation',
    heroStat3: 'Competitive 0% Down Financing Options',

    // Quick Assistance
    quickTitle: 'Quick Direct Services',
    quickDesc: 'Choose a service to connect instantly with a sales consultant',
    quickQuote: 'Request Quote',
    quickShowrooms: 'Branches',
    quickMaintenance: 'Book Service',
    quickCalculator: 'Finance Calculator',

    // Filters & Grid
    filterTitle: 'Filter Results',
    filterReset: 'Reset All',
    filterBrand: 'Brand',
    filterAllBrands: 'All Brands',
    filterMaxPrice: 'Max Price',
    filterFuelType: 'Fuel Type',
    filterTransmission: 'Transmission',
    filterCondition: 'Condition',
    filterAllConditions: 'All Conditions',
    filterCategory: 'Category',
    filterAllCategories: 'All Categories',
    filterSearchPlaceholder: 'Search by name or specs...',
    filterFound: 'Found',
    filterCarsCount: 'cars',
    filterSortBy: 'Sort By:',
    filterSortLatest: 'Latest Added',
    filterSortPriceAsc: 'Price: Low to High',
    filterSortPriceDesc: 'Price: High to Low',
    filterSortMileageAsc: 'Lowest Mileage',
    filterSortYearDesc: 'Year: Newest',
    filterNoResults: 'No cars matched your search criteria',
    filterNoResultsDesc: 'Try adjusting your filter options or clearing some search conditions to view more available cars.',
    filterResetBtn: 'Reset Filters',

    // Car Card
    cardTotalCurrency: 'ILS ₪',
    cardPerMonth: 'ILS ₪ / mo',
    cardOr: 'or',
    cardTotalPrice: 'Total Price',
    cardDetails: 'Details',
    cardContact: 'Contact',
    cardZeroKm: '0 km (New)',

    // Car Details Modal
    modalTechSpecs: 'Technical Specifications Table',
    modalFeatures: 'Features & Equipment',
    modalAboutCar: 'About this Car:',
    modalFinalPrice: 'Final Price',
    modalBookCTA: 'Book or Contact',
    modalMileage: 'Mileage',
    modalTransmission: 'Transmission',
    modalFuelType: 'Fuel Type',
    modalYear: 'Year',

    // Booking Modal
    bookingTitle: 'Inspection / Booking Request',
    bookingFullName: 'Full Name *',
    bookingPhone: 'Phone Number *',
    bookingBranch: 'Branch / Inspection City',
    bookingNotes: 'Notes or Special Requests (Optional)',
    bookingCancel: 'Cancel',
    bookingConfirm: 'Confirm Request',
    bookingSuccessTitle: 'Request Sent Successfully!',
    bookingSuccessDesc: 'Thank you for choosing SAQR Cars. Our sales team will contact you shortly during business hours.',

    // Service Modal
    serviceConcierge: 'Direct Customer Concierge',
    serviceFullName: 'Full Name *',
    servicePhone: 'Phone Number *',
    serviceBranch: 'Preferred Branch',
    serviceNotes: 'Additional Details',
    serviceSend: 'Send Request',
    serviceSuccessTitle: 'Request Received!',
    serviceSuccessDesc: 'Our representative will reach out to you shortly with full details.',

    // Auth Modal
    authTitle: 'Sign In / Register',
    authPhone: 'Phone Number *',
    authSendCode: 'Send Verification Code',
    authSuccessTitle: 'Signed In Successfully!',
    authSuccessDesc: 'Welcome to your account at SAQR Cars.',

    // Services Section
    servicesTag: 'Showroom & Sales Services',
    servicesTitle: 'Services Available for Clients',
    servicesDesc: 'We offer certified purchase, financing, and maintenance solutions to ensure complete peace of mind.',
    servicesCTA: 'Request Service',

    // Offers Banner
    offersTag: 'Flexible Finance Offers',
    offersTitle: 'Exclusive Finance Programs with Competitive 0% Profit Rates',
    offersDesc: 'In partnership with accredited financing partners. Includes free maintenance and extended insurance.',
    offersBtn: 'Explore Finance Offers',

    // Footer
    footerBio: 'Certified automotive showroom in Palestine. Offering the latest models with transparent pricing and easy financing.',
    footerBrands: 'Top Brands',
    footerServices: 'Showroom Services',
    footerContact: 'Branches & Contact',
    footerRights: '© 2026 Designed & Developed by mohammad · SAQR',
    footerTerms: 'Terms & Conditions',
    footerPrivacy: 'Privacy Policy'
  }
};
