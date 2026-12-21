import { readFile } from 'fs/promises';
import path from 'path';
import { PrismaClient } from '@prisma/client';

/**
 * Optional future-database seed.
 *
 * The running API currently uses backend/src/data/db.json. This seed mirrors
 * that same eight-car catalogue into Prisma/SQLite when the project is ready
 * to migrate; it is not the production database path today.
 */
const prisma = new PrismaClient();

interface SeedCar {
  id: string;
  nameAr: string;
  nameEn: string;
  brandAr: string;
  brandEn: string;
  model: string;
  category: string;
  price: number;
  pricePerMonth?: number;
  year: number;
  mileage: number;
  transmission: string;
  fuelType: string;
  bodyTypeAr: string;
  bodyTypeEn: string;
  engineAr: string;
  engineEn: string;
  drivetrainAr: string;
  drivetrainEn: string;
  locationAr: string;
  locationEn: string;
  conditionTagAr: string;
  conditionTagEn: string;
  seats: number;
  image: string;
  gallery: string[];
  featuresAr: string[];
  featuresEn: string[];
  specs: Array<{
    groupNameAr: string;
    groupNameEn: string;
    items: Array<{
      keyAr: string;
      keyEn: string;
      valueAr: string;
      valueEn: string;
    }>;
  }>;
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  isNew?: boolean;
  descriptionAr: string;
  descriptionEn: string;
}

async function main() {
  const dbPath = path.resolve(__dirname, '../src/data/db.json');
  const db = JSON.parse(await readFile(dbPath, 'utf-8')) as { cars: SeedCar[] };

  await prisma.specItem.deleteMany();
  await prisma.specGroup.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.serviceInquiry.deleteMany();
  await prisma.car.deleteMany();
  await prisma.user.deleteMany();

  for (const car of db.cars) {
    const { gallery, featuresAr, featuresEn, specs, ...carData } = car;
    await prisma.car.create({
      data: {
        ...carData,
        gallery: JSON.stringify(gallery),
        featuresAr: JSON.stringify(featuresAr),
        featuresEn: JSON.stringify(featuresEn),
        specs: {
          create: specs.map((group) => ({
            groupNameAr: group.groupNameAr,
            groupNameEn: group.groupNameEn,
            items: { create: group.items }
          }))
        }
      }
    });
  }

  console.log(`Seeded ${db.cars.length} SAQR Cars catalogue entries (Palestine, ILS).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
