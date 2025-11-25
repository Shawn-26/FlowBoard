import express from 'express';
import { getBoards, getBoard, createBoard, shareBoard, removeMember, deleteBoard } from '../controllers/boardController';
import { getColumns } from '../controllers/columnController';
import { getCards } from '../controllers/cardController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getBoards).post(protect, createBoard);
router.route('/:id').get(protect, getBoard).delete(protect, deleteBoard);
router.route('/:id/share').post(protect, shareBoard);
router.route('/:id/members/:userId').delete(protect, removeMember);
router.route('/:boardId/columns').get(protect, getColumns);
router.route('/:boardId/cards').get(protect, getCards);

export default router;
