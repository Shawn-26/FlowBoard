import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Column from '../models/Column';
import Board from '../models/Board';

// @desc    Get columns for a board
// @route   GET /api/boards/:boardId/columns
// @access  Private
const getColumns = async (req: AuthRequest, res: Response) => {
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

        const columns = await Column.find({ board: req.params.boardId }).sort('order');
        res.json(columns);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a column
// @route   POST /api/columns
// @access  Private
const createColumn = async (req: AuthRequest, res: Response) => {
    const { title, boardId } = req.body;

    const columnCount = await Column.countDocuments({ board: boardId });

    const column = new Column({
        title,
        board: boardId,
        order: columnCount,
    });

    const createdColumn = await column.save();
    res.status(201).json(createdColumn);
};

// @desc    Update a column
// @route   PUT /api/columns/:id
// @access  Private
const updateColumn = async (req: AuthRequest, res: Response) => {
    const { title, order } = req.body;
    const column = await Column.findById(req.params.id);

    if (column) {
        column.title = title || column.title;
        if (order !== undefined) column.order = order;

        const updatedColumn = await column.save();
        res.json(updatedColumn);
    } else {
        res.status(404).json({ message: 'Column not found' });
    }
};

// @desc    Delete a column
// @route   DELETE /api/columns/:id
// @access  Private
const deleteColumn = async (req: AuthRequest, res: Response) => {
    const column = await Column.findById(req.params.id);

    if (column) {
        await column.deleteOne();
        res.json({ message: 'Column removed' });
    } else {
        res.status(404).json({ message: 'Column not found' });
    }
};

export { getColumns, createColumn, updateColumn, deleteColumn };
