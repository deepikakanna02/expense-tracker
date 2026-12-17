import { Router } from 'express';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
  exportTransactions,
} from '../controllers/transactionController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticate);

// Specific routes before dynamic ones.
router.get('/summary', getTransactionSummary);
router.get('/export.csv', exportTransactions);
router.get('/', getTransactions);
router.post('/', createTransaction);
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;
