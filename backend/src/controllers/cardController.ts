import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Card from '../models/Card';
import Board from '../models/Board';

// @desc    Get cards for a board
// @route   GET /api/boards/:boardId/cards
// @access  Private
const getCards = async (req: AuthRequest, res: Response) => {
    try {
        const board = await Board.findById(req.params.boardId);

        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        // Check if user has access
        const hasAccess = board.owner.toString() === req.user?._id.toString() ||
            board.members.some(m => m.toString() === req.user?._id.toString());

        if (!hasAccess) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }

        const cards = await Card.find({ board: req.params.boardId }).sort('order');
        res.json(cards);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a card
// @route   POST /api/cards
// @access  Private
const createCard = async (req: AuthRequest, res: Response) => {
    const { title, columnId, boardId, description, dueDate } = req.body;

    const cardCount = await Card.countDocuments({ column: columnId });

    const card = new Card({
        title,
        description,
        column: columnId,
        board: boardId,
        order: cardCount,
        dueDate,
    });

    const createdCard = await card.save();
    res.status(201).json(createdCard);
};

// @desc    Update a card
// @route   PUT /api/cards/:id
// @access  Private
const updateCard = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, order, columnId, dueDate } = req.body;
        const card = await Card.findById(req.params.id);

        if (!card) {
            res.status(404).json({ message: 'Card not found' });
            return;
        }

        card.title = title || card.title;
        card.description = description !== undefined ? description : card.description;
        if (order !== undefined) card.order = order;
        if (columnId) card.column = columnId;
        if (dueDate) card.dueDate = dueDate;

        const updatedCard = await card.save();
        res.json(updatedCard);
    } catch (error) {
        console.error('Error updating card:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a card
// @route   DELETE /api/cards/:id
// @access  Private
const deleteCard = async (req: AuthRequest, res: Response) => {
    const card = await Card.findById(req.params.id);

    if (card) {
        await card.deleteOne();
        res.json({ message: 'Card removed' });
    } else {
        res.status(404).json({ message: 'Card not found' });
    }
};

export { getCards, createCard, updateCard, deleteCard };
