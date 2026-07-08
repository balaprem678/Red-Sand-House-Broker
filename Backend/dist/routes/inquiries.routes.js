"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inquiries_controller_1 = require("../controllers/inquiries.controller");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const router = (0, express_1.Router)();
const inquiryLimiter = (0, express_rate_limit_1.default)({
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
router.post('/', inquiryLimiter, inquiries_controller_1.createInquiry);
exports.default = router;
