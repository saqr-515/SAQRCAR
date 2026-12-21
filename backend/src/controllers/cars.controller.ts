import { NextFunction, Request, Response } from 'express';
import { readDB } from '../config/db';
import { carsQuerySchema, validationErrorResponse } from '../validation';

const ALL_VALUES = new Set(['الكل', 'All']);
const text = (value: unknown): string =>
  typeof value === 'string' ? value.toLowerCase() : '';

export const getCars = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = carsQuerySchema.safeParse(req.query);
    if (!validation.success) {
      return res.status(400).json(validationErrorResponse(validation.error));
    }

    const { category, brand, transmission, fuelType, condition, maxPrice, search, sortBy } =
      validation.data;
    const db = await readDB();
    let cars = [...db.cars];

    if (category && !ALL_VALUES.has(category)) {
      cars = cars.filter((car) => car.category === category);
    }
    if (brand && !ALL_VALUES.has(brand)) {
      cars = cars.filter((car) => car.brandAr === brand || car.brandEn === brand);
    }
    if (transmission && !ALL_VALUES.has(transmission)) {
      cars = cars.filter((car) => car.transmission === transmission);
    }
    if (fuelType && !ALL_VALUES.has(fuelType)) {
      cars = cars.filter((car) => car.fuelType === fuelType);
    }
    if (condition && !ALL_VALUES.has(condition)) {
      cars = cars.filter(
        (car) => car.conditionTagAr === condition || car.conditionTagEn === condition
      );
    }
    if (maxPrice !== undefined) {
      cars = cars.filter((car) => Number(car.price) <= maxPrice);
    }
    if (search) {
      const query = search.toLowerCase();
      cars = cars.filter((car) =>
        [car.nameAr, car.nameEn, car.brandAr, car.brandEn, car.descriptionAr, car.descriptionEn]
          .some((value) => text(value).includes(query))
      );
    }

    switch (sortBy) {
      case 'price-asc':
        cars.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        cars.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'mileage-asc':
        cars.sort((a, b) => Number(a.mileage) - Number(b.mileage));
        break;
      case 'year-desc':
        cars.sort((a, b) => Number(b.year) - Number(a.year));
        break;
      case 'latest':
        // Only reorder when trustworthy createdAt values exist. The seeded
        // catalogue has none, so its established order is preserved.
        if (cars.every((car) => typeof car.createdAt === 'string')) {
          cars.sort(
            (a, b) => Date.parse(String(b.createdAt)) - Date.parse(String(a.createdAt))
          );
        }
        break;
      default:
        break;
    }

    return res.json({ success: true, count: cars.length, data: cars });
  } catch (error) {
    return next(error);
  }
};

export const getCarById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = await readDB();
    const car = db.cars.find((item) => item.id === req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        code: 'CAR_NOT_FOUND',
        message: 'Car not found'
      });
    }

    return res.json({ success: true, data: car });
  } catch (error) {
    return next(error);
  }
};
