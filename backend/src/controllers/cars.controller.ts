import { Request, Response, NextFunction } from 'express';
import { readDB } from '../config/db';

export const getCars = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, brand, transmission, fuelType, condition, maxPrice, search, sortBy } = req.query;
    const db = await readDB();
    let cars = [...db.cars];

    if (category && category !== 'الكل' && category !== 'All') {
      cars = cars.filter(c => c.category === category);
    }
    if (brand && brand !== 'الكل' && brand !== 'All') {
      cars = cars.filter(c => c.brandAr === brand || c.brandEn === brand);
    }
    if (transmission && transmission !== 'الكل' && transmission !== 'All') {
      cars = cars.filter(c => c.transmission === transmission);
    }
    if (fuelType && fuelType !== 'الكل' && fuelType !== 'All') {
      cars = cars.filter(c => c.fuelType === fuelType);
    }
    if (condition && condition !== 'الكل' && condition !== 'All') {
      cars = cars.filter(c => c.conditionTagAr === condition || c.conditionTagEn === condition);
    }
    if (maxPrice) {
      cars = cars.filter(c => c.price <= Number(maxPrice));
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      cars = cars.filter(c =>
        c.nameAr.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.brandAr.toLowerCase().includes(q) ||
        c.brandEn.toLowerCase().includes(q) ||
        c.descriptionAr.toLowerCase().includes(q) ||
        c.descriptionEn.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') cars.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') cars.sort((a, b) => b.price - a.price);
    else if (sortBy === 'mileage-asc') cars.sort((a, b) => a.mileage - b.mileage);
    else if (sortBy === 'year-desc') cars.sort((a, b) => b.year - a.year);

    res.json({
      success: true,
      count: cars.length,
      data: cars
    });
  } catch (error) {
    next(error);
  }
};

export const getCarById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const db = await readDB();
    const car = db.cars.find(c => c.id === id);

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    res.json({
      success: true,
      data: car
    });
  } catch (error) {
    next(error);
  }
};
