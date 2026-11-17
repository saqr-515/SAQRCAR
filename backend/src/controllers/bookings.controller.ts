import { Request, Response, NextFunction } from 'express';
import { readDB, writeDB } from '../config/db';
import { z } from 'zod';

const bookingSchema = z.object({
  carId: z.string(),
  fullName: z.string().min(2),
  phone: z.string().min(8),
  pickupLocation: z.string().min(2),
  notes: z.string().optional()
});

export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = bookingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, errors: validation.error.errors });
    }

    const { carId, fullName, phone, pickupLocation, notes } = validation.data;
    const db = await readDB();

    const car = db.cars.find(c => c.id === carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Selected car not found' });
    }

    const newBooking = {
      id: 'book_' + Date.now(),
      carId,
      fullName,
      phone,
      pickupLocation,
      notes: notes || '',
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    db.bookings.push(newBooking);
    await writeDB(db);

    res.status(201).json({
      success: true,
      message: 'Booking request created successfully',
      data: newBooking
    });
  } catch (error) {
    next(error);
  }
};
