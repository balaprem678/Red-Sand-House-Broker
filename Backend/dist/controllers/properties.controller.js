"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyProperties = exports.getSimilarProperties = exports.deleteProperty = exports.updateProperty = exports.createProperty = exports.getProperty = exports.getProperties = void 0;
const zod_1 = require("zod");
const prisma_1 = __importDefault(require("../utils/prisma"));
const propertySchema = zod_1.z.object({
    title: zod_1.z.string().min(10).max(200),
    description: zod_1.z.string().optional(),
    property_type: zod_1.z.enum(['apartment', 'house', 'villa', 'plot', 'commercial', 'pg']),
    listing_type: zod_1.z.enum(['sale', 'rent']),
    price: zod_1.z.number().positive(),
    bedrooms: zod_1.z.number().int().min(0).optional(),
    bathrooms: zod_1.z.number().int().min(0).optional(),
    area_sqft: zod_1.z.number().positive().optional(),
    city: zod_1.z.string().min(2).max(100),
    locality: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
    latitude: zod_1.z.number().optional(),
    longitude: zod_1.z.number().optional(),
    amenities: zod_1.z.array(zod_1.z.string()).default([]),
    images: zod_1.z.array(zod_1.z.string().url()).default([]),
});
const getProperties = async (req, res, next) => {
    try {
        const { q, city, property_type, listing_type, min_price, max_price, bedrooms, sort, page = '1', limit = '12', show_all } = req.query;
        const pageNumber = Math.max(1, parseInt(page));
        const limitNumber = Math.min(200, Math.max(1, parseInt(limit)));
        const skip = (pageNumber - 1) * limitNumber;
        const where = show_all === 'true' ? {} : { is_active: true };
        if (q) {
            where.title = { contains: q, mode: 'insensitive' };
        }
        if (city) {
            where.city = { contains: city, mode: 'insensitive' };
        }
        if (property_type)
            where.property_type = property_type;
        if (listing_type)
            where.listing_type = listing_type;
        if (min_price || max_price) {
            where.price = {};
            if (min_price)
                where.price.gte = parseFloat(min_price);
            if (max_price)
                where.price.lte = parseFloat(max_price);
        }
        if (bedrooms)
            where.bedrooms = parseInt(bedrooms);
        let orderBy = { createdAt: 'desc' };
        if (sort === 'oldest')
            orderBy = { createdAt: 'asc' };
        else if (sort === 'price_asc')
            orderBy = { price: 'asc' };
        else if (sort === 'price_desc')
            orderBy = { price: 'desc' };
        const [data, total] = await Promise.all([
            prisma_1.default.property.findMany({
                where,
                skip,
                take: limitNumber,
                orderBy,
                select: { id: true, title: true, property_type: true, listing_type: true, price: true, bedrooms: true, bathrooms: true, area_sqft: true, city: true, locality: true, images: true, createdAt: true, views_count: true },
            }),
            prisma_1.default.property.count({ where }),
        ]);
        const total_pages = Math.ceil(total / limitNumber);
        res.json({
            success: true,
            data,
            pagination: {
                page: pageNumber,
                limit: limitNumber,
                total,
                total_pages,
                has_next: pageNumber < total_pages,
                has_prev: pageNumber > 1,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProperties = getProperties;
const getProperty = async (req, res, next) => {
    try {
        const propertyId = String(req.params.id);
        const property = await prisma_1.default.property.findUnique({
            where: { id: propertyId },
            include: { user: { select: { id: true, name: true, phone: true } } },
        });
        if (!property)
            return res.status(404).json({ success: false, error: 'Property not found' });
        // Increment views
        await prisma_1.default.property.update({
            where: { id: propertyId },
            data: { views_count: { increment: 1 } },
        });
        res.json({ success: true, data: property });
    }
    catch (error) {
        next(error);
    }
};
exports.getProperty = getProperty;
const createProperty = async (req, res, next) => {
    try {
        const parsed = propertySchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ success: false, error: parsed.error.issues[0].message });
        }
        // Verify user exists (prevents FK violation if DB was re-seeded)
        const user = await prisma_1.default.user.findUnique({ where: { id: req.user.id } });
        if (!user) {
            return res.status(401).json({ success: false, error: 'Account not found. Please log in again.' });
        }
        const property = await prisma_1.default.property.create({
            data: {
                ...parsed.data,
                userId: req.user.id,
            },
        });
        res.status(201).json({ success: true, data: property });
    }
    catch (error) {
        next(error);
    }
};
exports.createProperty = createProperty;
const updateProperty = async (req, res, next) => {
    try {
        const propertyId = String(req.params.id);
        const property = await prisma_1.default.property.findUnique({ where: { id: propertyId } });
        if (!property)
            return res.status(404).json({ success: false, error: 'Property not found' });
        if (property.userId !== req.user.id)
            return res.status(403).json({ success: false, error: 'Forbidden' });
        // Partial validation for updates
        const parsed = propertySchema.partial().safeParse(req.body);
        if (!parsed.success)
            return res.status(400).json({ success: false, error: parsed.error.issues[0].message });
        const updated = await prisma_1.default.property.update({
            where: { id: propertyId },
            data: parsed.data,
        });
        res.json({ success: true, data: updated });
    }
    catch (error) {
        next(error);
    }
};
exports.updateProperty = updateProperty;
const deleteProperty = async (req, res, next) => {
    try {
        const propertyId = String(req.params.id);
        const property = await prisma_1.default.property.findUnique({ where: { id: propertyId } });
        if (!property)
            return res.status(404).json({ success: false, error: 'Property not found' });
        if (property.userId !== req.user.id)
            return res.status(403).json({ success: false, error: 'Forbidden' });
        await prisma_1.default.property.delete({ where: { id: propertyId } });
        res.json({ success: true, message: 'Property deleted successfully' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteProperty = deleteProperty;
const getSimilarProperties = async (req, res, next) => {
    try {
        const propertyId = String(req.params.id);
        const property = await prisma_1.default.property.findUnique({ where: { id: propertyId } });
        if (!property)
            return res.status(404).json({ success: false, error: 'Property not found' });
        const priceMin = property.price * 0.8;
        const priceMax = property.price * 1.2;
        const similar = await prisma_1.default.property.findMany({
            where: {
                id: { not: property.id },
                city: property.city,
                property_type: property.property_type,
                listing_type: property.listing_type,
                price: { gte: priceMin, lte: priceMax },
                is_active: true,
            },
            take: 4,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, property_type: true, listing_type: true, price: true, city: true, images: true },
        });
        res.json({ success: true, data: similar });
    }
    catch (error) {
        next(error);
    }
};
exports.getSimilarProperties = getSimilarProperties;
const getMyProperties = async (req, res, next) => {
    try {
        const properties = await prisma_1.default.property.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                title: true,
                property_type: true,
                listing_type: true,
                price: true,
                bedrooms: true,
                city: true,
                is_active: true,
                views_count: true,
                images: true,
                userId: true,
                createdAt: true,
            },
        });
        res.json({ success: true, data: properties });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyProperties = getMyProperties;
