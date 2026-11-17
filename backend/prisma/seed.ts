import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.specItem.deleteMany();
  await prisma.specGroup.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.serviceInquiry.deleteMany();
  await prisma.car.deleteMany();
  await prisma.user.deleteMany();

  console.log('Database cleaned. Seeding realistic cars...');

  const cars = [
    {
      nameAr: '2025 تويوتا كامري Grand SE',
      nameEn: '2025 Toyota Camry Grand SE',
      brandAr: 'تويوتا',
      brandEn: 'Toyota',
      model: 'كامري',
      category: 'السيدان',
      price: 138000,
      pricePerMonth: 1850,
      year: 2025,
      mileage: 0,
      transmission: 'أوتوماتيك',
      fuelType: 'هجين',
      bodyTypeAr: 'سيدان',
      bodyTypeEn: 'Sedan',
      engineAr: '2.5 لتر 4 اسطوانات (225 حصان)',
      engineEn: '2.5L 4-Cyl Hybrid (225 HP)',
      drivetrainAr: 'دفع أمامي FWD',
      drivetrainEn: 'Front-Wheel Drive (FWD)',
      locationAr: 'رام الله · الفرع الرئيسي',
      locationEn: 'Ramallah · Main Branch',
      conditionTagAr: 'جديد - وكالة',
      conditionTagEn: 'Brand New',
      seats: 5,
      image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1553440569-bcc63803a83d?q=80&w=1200&auto=format&fit=crop'
      ]),
      featuresAr: JSON.stringify([
        'نظام أمان متطور Toyota Safety Sense 3.0',
        'شاشة ملاحة وشاشة عدادات 12.3 بوصة',
        'مقاعد جلدية مع خاصية التبريد والتدفئة'
      ]),
      featuresEn: JSON.stringify([
        'Toyota Safety Sense 3.0 System',
        'Dual 12.3" Navigation & Cluster Screens',
        'Ventilated & Heated Leather Seats'
      ]),
      rating: 4.9,
      reviewsCount: 124,
      isFeatured: true,
      isNew: true,
      descriptionAr: 'أحدث طرازات تويوتا كامري لعام 2025 مع المحرك الهجين المتطور.',
      descriptionEn: 'The latest 2025 Toyota Camry model featuring an advanced hybrid powertrain.',
      specs: {
        create: [
          {
            groupNameAr: 'المحرك والأداء',
            groupNameEn: 'Engine & Performance',
            items: {
              create: [
                { keyAr: 'سعة المحرك', keyEn: 'Engine Capacity', valueAr: '2.5 لتر هجين', valueEn: '2.5L Hybrid' },
                { keyAr: 'القوة القصوى', keyEn: 'Max Power', valueAr: '225 حصان', valueEn: '225 HP' }
              ]
            }
          }
        ]
      }
    },
    {
      nameAr: '2024 لكسز LX 600 VIP',
      nameEn: '2024 Lexus LX 600 VIP',
      brandAr: 'لكسز',
      brandEn: 'Lexus',
      model: 'LX 600',
      category: 'السيارات متعددة الاستخدامات SUV',
      price: 545000,
      pricePerMonth: 7200,
      year: 2024,
      mileage: 12000,
      transmission: 'أوتوماتيك',
      fuelType: 'بنزين',
      bodyTypeAr: 'SUV',
      bodyTypeEn: 'SUV',
      engineAr: '3.5 لتر توين تيربو V6 (409 حصان)',
      engineEn: '3.5L Twin-Turbo V6 (409 HP)',
      drivetrainAr: 'دفع رباعي مستمر 4WD',
      drivetrainEn: 'Full-Time 4WD',
      locationAr: 'غزة · فرع الجلاء',
      locationEn: 'Gaza · Al-Jalaa Branch',
      conditionTagAr: 'مستعمل معتمد',
      conditionTagEn: 'Certified Pre-Owned',
      seats: 4,
      image: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?q=80&w=1200&auto=format&fit=crop'
      ]),
      featuresAr: JSON.stringify([
        'مقاعد خلفية منفصلة VIP مساج وتبريد',
        'نظام تعليق هيدروليكي متكيف AHC'
      ]),
      featuresEn: JSON.stringify([
        'VIP Rear Massage & Reclining Seats',
        'Adaptive Hydraulic Suspension (AHC)'
      ]),
      rating: 5.0,
      reviewsCount: 88,
      isFeatured: true,
      isNew: false,
      descriptionAr: 'قمة الفخامة في فئة الدفع الرباعي.',
      descriptionEn: 'The pinnacle of luxury 4x4 SUVs.',
      specs: {
        create: [
          {
            groupNameAr: 'المحرك والأداء',
            groupNameEn: 'Engine & Performance',
            items: {
              create: [
                { keyAr: 'سعة المحرك', keyEn: 'Engine Capacity', valueAr: '3.5 لتر V6 Twin Turbo', valueEn: '3.5L V6 Twin Turbo' }
              ]
            }
          }
        ]
      }
    }
  ];

  for (const car of cars) {
    await prisma.car.create({ data: car });
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
