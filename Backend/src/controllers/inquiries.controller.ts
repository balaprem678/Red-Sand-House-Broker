import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';

const inquirySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  message: z.string().optional(),
  propertyId: z.string().uuid(),
  userId: z.string().uuid().optional(), // Optional, if user is logged in
});

export const createInquiry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, error: parsed.error.issues[0].message });
    }

    const { name, email, phone, message, propertyId, userId } = parsed.data;

    // Check if property exists
    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }

    // Check for duplicate inquiry by same email for same property
    const existingInquiry = await prisma.inquiry.findFirst({
      where: { email, propertyId },
    });
    if (existingInquiry) {
      return res.status(400).json({ success: false, error: 'You have already inquired about this property' });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name,
        email,
        phone,
        message,
        propertyId,
        userId,
      },
    });

    res.status(201).json({ success: true, message: 'Inquiry submitted successfully', data: inquiry });
  } catch (error) {
    next(error);
  }
};
