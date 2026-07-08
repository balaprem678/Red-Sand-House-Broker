import { Router } from 'express';
import { adminLogin, getRegisteredUsers } from '../controllers/admin.controller';
import { authenticateAdmin } from '../middlewares/admin.middleware';

const router = Router();

router.post('/login', adminLogin);
router.get('/users', authenticateAdmin, getRegisteredUsers);

export default router;
