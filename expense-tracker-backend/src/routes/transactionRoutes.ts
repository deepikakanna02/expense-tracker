import { Router } from 'express';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, getTransactionSummary } from '../controllers/transactionController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

// Place specific routes before dynamic ones
router.get('/summary', authenticate, getTransactionSummary);

// Dynamic routes
router.get('/', authenticate, getTransactions);
router.post('/', authenticate, createTransaction);
router.put('/:id', authenticate, updateTransaction);
router.delete('/:id', authenticate, deleteTransaction);

export default router;