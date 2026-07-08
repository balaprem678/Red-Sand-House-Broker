"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("../controllers/admin.controller");
const admin_middleware_1 = require("../middlewares/admin.middleware");
const router = (0, express_1.Router)();
router.post('/login', admin_controller_1.adminLogin);
router.get('/users', admin_middleware_1.authenticateAdmin, admin_controller_1.getRegisteredUsers);
exports.default = router;
