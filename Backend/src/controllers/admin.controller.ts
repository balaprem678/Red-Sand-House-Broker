import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

const DEFAULT_ADMIN_EMAIL = 'admin@realnest.com';
const DEFAULT_ADMIN_PASSWORD = 'admin123';

export const adminLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const adminEmail = process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    if (email !== adminEmail || password !== adminPassword) {
      return res.status(401).json({ success: false, error: 'Invalid admin email or password' });
    }

    const token = jwt.sign(
      { id: 'admin', email: adminEmail, role: 'admin' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );

    res.json({
      success: true,
      admin: { id: 'admin', email: adminEmail, role: 'admin' },
      access_token: token,
    });
  } catch (error) {
    next(error);
  }
};

export const getRegisteredUsers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: {
          select: {
            properties: true,
            inquiries: true,
          },
        },
      },
    });

    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};
