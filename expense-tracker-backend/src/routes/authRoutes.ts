import { Router } from 'express';
import { register, login, me, updateMe } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';
import { rateLimit } from '../middleware/rateLimit';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60_000, max: 30 });

router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.get('/me', authenticate, me);
router.patch('/me', authenticate, updateMe);

export default router;
