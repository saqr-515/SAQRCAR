import { Request, Response, NextFunction } from 'express';
import { readDB, writeDB } from '../config/db';
import { z } from 'zod';

const serviceInquirySchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  location: z.string().min(2),
  actionType: z.string(),
  date: z.string().optional(),
  notes: z.string().optional()
});

export const createServiceInquiry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = serviceInquirySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, errors: validation.error.errors });
    }

    const db = await readDB();
    const newInquiry = {
      id: 'srv_' + Date.now(),
      ...validation.data,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    db.services.push(newInquiry);
    await writeDB(db);

    res.status(201).json({
      success: true,
      message: 'Service inquiry submitted successfully',
      data: newInquiry
    });
  } catch (error) {
    next(error);
  }
};
