import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { updateDB } from '../config/db';
import { bookingSchema, validationErrorResponse } from '../validation';

export const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validation = bookingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json(validationErrorResponse(validation.error));
    }

    const booking = await updateDB((db) => {
      const car = db.cars.find((item) => item.id === validation.data.carId);
      if (!car) return null;

      const newBooking = {
        id: `book_${randomUUID()}`,
        ...validation.data,
        notes: validation.data.notes ?? '',
        status: 'PENDING',
        createdAt: new Date().toISOString()
      };
      db.bookings.push(newBooking);
      return newBooking;
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        code: 'CAR_NOT_FOUND',
        message: 'Selected car not found'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Booking request created successfully',
      data: booking
    });
  } catch (error) {
    return next(error);
  }
};
