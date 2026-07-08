"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createInquiry = void 0;
const zod_1 = require("zod");
const prisma_1 = __importDefault(require("../utils/prisma"));
const inquirySchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    phone: zod_1.z.string().min(10),
    message: zod_1.z.string().optional(),
    propertyId: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid().optional(), // Optional, if user is logged in
});
const createInquiry = async (req, res, next) => {
    try {
        const parsed = inquirySchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ success: false, error: parsed.error.issues[0].message });
        }
        const { name, email, phone, message, propertyId, userId } = parsed.data;
        // Check if property exists
        const property = await prisma_1.default.property.findUnique({ where: { id: propertyId } });
        if (!property) {
            return res.status(404).json({ success: false, error: 'Property not found' });
        }
        // Check for duplicate inquiry by same email for same property
        const existingInquiry = await prisma_1.default.inquiry.findFirst({
            where: { email, propertyId },
        });
        if (existingInquiry) {
            return res.status(400).json({ success: false, error: 'You have already inquired about this property' });
        }
        const inquiry = await prisma_1.default.inquiry.create({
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
    }
    catch (error) {
        next(error);
    }
};
exports.createInquiry = createInquiry;
