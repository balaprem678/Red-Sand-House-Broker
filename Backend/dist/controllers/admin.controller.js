"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRegisteredUsers = exports.adminLogin = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const DEFAULT_ADMIN_EMAIL = 'admin@realnest.com';
const DEFAULT_ADMIN_PASSWORD = 'admin123';
const adminLogin = async (req, res, next) => {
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
        const token = jsonwebtoken_1.default.sign({ id: 'admin', email: adminEmail, role: 'admin' }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.json({
            success: true,
            admin: { id: 'admin', email: adminEmail, role: 'admin' },
            access_token: token,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.adminLogin = adminLogin;
const getRegisteredUsers = async (_req, res, next) => {
    try {
        const users = await prisma_1.default.user.findMany({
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
    }
    catch (error) {
        next(error);
    }
};
exports.getRegisteredUsers = getRegisteredUsers;
