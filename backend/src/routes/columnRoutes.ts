import express from 'express';
import { createColumn, updateColumn, deleteColumn } from '../controllers/columnController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').post(protect, createColumn);
router.route('/:id').put(protect, updateColumn).delete(protect, deleteColumn);

export default router;
