import { ServiceItem } from '../types/car';

export const servicesData: ServiceItem[] = [
  {
    id: 'srv-1',
    titleAr: 'حجز تجربة قيادة',
    titleEn: 'Book Test Drive',
    descriptionAr: 'اختبر أداء وفخامة سيارات SAQR بنفسك. احجز موعد تجربة قيادة مجانية في صالات العرض.',
    descriptionEn: 'Experience the performance and luxury yourself. Book a free test drive appointment at our showrooms.',
    iconName: 'Car',
    actionType: 'test-drive'
  },
  {
    id: 'srv-2',
    titleAr: 'طلب عرض سعر وتمويل',
    titleEn: 'Request Quote & Financing',
    descriptionAr: 'احصل على عروض أسعار مخصصة وبرامج تمويلية ميسرة بالتعاون مع كبرى البنوك المعتمدة.',
    descriptionEn: 'Get customized price quotes and easy financing programs in partnership with accredited banks in Palestine.',
    iconName: 'CreditCard',
    actionType: 'quote'
  },
  {
    id: 'srv-3',
    titleAr: 'ابحث عن صالة عرض وخدمة',
    titleEn: 'Find Showroom & Service Center',
    descriptionAr: 'تعرف على أقرب صالة عرض ومحطة صيانة معتمدة لـ SAQR للسيارات في مدينتك.',
    descriptionEn: 'Locate the nearest authorized showroom and service center in your city.',
    iconName: 'MapPin',
    actionType: 'showroom'
  },
  {
    id: 'srv-4',
    titleAr: 'حجز موعد صيانة سريعة',
    titleEn: 'Book Express Maintenance',
    descriptionAr: 'احجز موعد الصيانة الدورية أو الإصلاح السريع مع فنيين معتمدين وقطع غيار أصلية 100%.',
    descriptionEn: 'Schedule routine maintenance or express service with certified technicians and 100% genuine parts.',
    iconName: 'Wrench',
    actionType: 'maintenance'
  }
];
