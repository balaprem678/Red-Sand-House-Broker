import { Router } from 'express';
import { createInquiry } from '../controllers/inquiries.controller';
import rateLimit from 'express-rate-limit';

const router = Router();

const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 inquiry requests per `window` (here, per hour)
  message: { success: false, error: 'Too many inquiries created from this IP, please try again after an hour' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @swagger
 * /api/inquiries:
 *   post:
 *     summary: Submit a property inquiry
 *     tags: [Inquiries]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, phone, propertyId]
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *               message: { type: string }
 *               propertyId: { type: string }
 *               userId: { type: string }
 *     responses:
 *       201:
 *         description: Inquiry submitted successfully
 */
router.post('/', inquiryLimiter, createInquiry);

export default router;
