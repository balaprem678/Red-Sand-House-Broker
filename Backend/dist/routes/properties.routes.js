"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const properties_controller_1 = require("../controllers/properties.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Get all properties (Search & Filter)
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Search keyword
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: property_type
 *         schema: { type: string }
 *       - in: query
 *         name: listing_type
 *         schema: { type: string }
 *       - in: query
 *         name: min_price
 *         schema: { type: number }
 *       - in: query
 *         name: max_price
 *         schema: { type: number }
 *       - in: query
 *         name: bedrooms
 *         schema: { type: number }
 *       - in: query
 *         name: page
 *         schema: { type: number }
 *       - in: query
 *         name: limit
 *         schema: { type: number }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [newest, oldest, price_asc, price_desc] }
 *     responses:
 *       200:
 *         description: List of properties
 */
router.get('/', properties_controller_1.getProperties);
/**
 * @swagger
 * /api/properties/mine:
 *   get:
 *     summary: Get user's properties
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user properties
 */
router.get('/mine', auth_middleware_1.authenticate, properties_controller_1.getMyProperties);
/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get a property by ID
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Property details
 */
router.get('/:id', properties_controller_1.getProperty);
/**
 * @swagger
 * /api/properties/{id}/similar:
 *   get:
 *     summary: Get similar properties
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Similar properties list
 */
router.get('/:id/similar', properties_controller_1.getSimilarProperties);
/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create a property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, property_type, listing_type, price, city]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               property_type: { type: string }
 *               listing_type: { type: string }
 *               price: { type: number }
 *               bedrooms: { type: number }
 *               bathrooms: { type: number }
 *               area_sqft: { type: number }
 *               city: { type: string }
 *               locality: { type: string }
 *               address: { type: string }
 *               amenities: { type: array, items: { type: string } }
 *               images: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/', auth_middleware_1.authenticate, properties_controller_1.createProperty);
/**
 * @swagger
 * /api/properties/mine:
 *   get:
 *     summary: Get user's properties
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user properties
 */
router.get('/mine', auth_middleware_1.authenticate, properties_controller_1.getMyProperties);
/**
 * @swagger
 * /api/properties/{id}:
 *   put:
 *     summary: Update a property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Updated
 */
router.put('/:id', auth_middleware_1.authenticate, properties_controller_1.updateProperty);
/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     summary: Delete a property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Deleted
 */
router.delete('/:id', auth_middleware_1.authenticate, properties_controller_1.deleteProperty);
exports.default = router;
