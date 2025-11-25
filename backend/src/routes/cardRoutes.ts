import express from 'express';
import { createCard, updateCard, deleteCard } from '../controllers/cardController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').post(protect, createCard);
router.route('/:id').put(protect, updateCard).delete(protect, deleteCard);

export default router;
