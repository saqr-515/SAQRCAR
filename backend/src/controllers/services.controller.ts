import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { updateDB } from '../config/db';
import { serviceInquirySchema, validationErrorResponse } from '../validation';

export const createServiceInquiry = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validation = serviceInquirySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json(validationErrorResponse(validation.error));
    }

    const inquiry = await updateDB((db) => {
      const newInquiry = {
        id: `srv_${randomUUID()}`,
        ...validation.data,
        notes: validation.data.notes ?? '',
        status: 'PENDING',
        createdAt: new Date().toISOString()
      };
      db.services.push(newInquiry);
      return newInquiry;
    });

    return res.status(201).json({
      success: true,
      message: 'Service inquiry submitted successfully',
      data: inquiry
    });
  } catch (error) {
    return next(error);
  }
};
