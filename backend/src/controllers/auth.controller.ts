import { Request, Response, NextFunction } from 'express';
import { readDB, writeDB } from '../config/db';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const loginSchema = z.object({
  phone: z.string().min(8)
});

export const loginOrRegister = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, errors: validation.error.errors });
    }

    const { phone } = validation.data;
    const db = await readDB();

    let user = db.users.find((u: any) => u.phone === phone);
    if (!user) {
      user = {
        id: 'usr_' + Date.now(),
        phone,
        role: 'USER',
        createdAt: new Date().toISOString()
      };
      db.users.push(user);
      await writeDB(db);
    }

    const token = jwt.sign(
      { userId: user.id, phone: user.phone, role: user.role },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Authenticated successfully',
      data: {
        token,
        user
      }
    });
  } catch (error) {
    next(error);
  }
};
