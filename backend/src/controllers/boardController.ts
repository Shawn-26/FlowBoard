import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import Board from '../models/Board';
import Column from '../models/Column';
import Card from '../models/Card';
import User from '../models/User';

// @desc    Get user boards (owned or member)
// @route   GET /api/boards
// @access  Private
const getBoards = async (req: AuthRequest, res: Response) => {
    try {
        const boards = await Board.find({
            $or: [
                { owner: req.user?._id },
                { members: req.user?._id }
            ]
        }).populate('owner', 'name email').populate('members', 'name email');
        res.json(boards);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get single board
// @route   GET /api/boards/:id
// @access  Private
const getBoard = async (req: AuthRequest, res: Response) => {
    try {
        const board = await Board.findById(req.params.id)
            .populate('owner', 'name email')
            .populate('members', 'name email');

        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        // Check if user has access
        const hasAccess = board.owner._id.toString() === req.user?._id.toString() ||
            board.members.some((member: any) => member._id.toString() === req.user?._id.toString());

        if (!hasAccess) {
            res.status(403).json({ message: 'Access denied' });
            return;
        }

        res.json(board);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a board
// @route   POST /api/boards
// @access  Private
const createBoard = async (req: AuthRequest, res: Response) => {
    const { title, description } = req.body;

    if (!title) {
        res.status(400).json({ message: 'Title is required' });
        return;
    }

    try {
        const board = await Board.create({
            title,
            description,
            owner: req.user?._id,
            members: [],
        });
        res.status(201).json(board);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Share board with user
// @route   POST /api/boards/:id/share
// @access  Private
const shareBoard = async (req: AuthRequest, res: Response) => {
    const { email } = req.body;

    try {
        const board = await Board.findById(req.params.id);

        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        // Only owner can share
        if (!req.user) {
            res.status(401).json({ message: 'User not authenticated' });
            return;
        }

        if (board.owner.toString() !== req.user._id.toString()) {
            res.status(403).json({ message: 'Only board owner can share' });
            return;
        }

        // Find user by email
        const userToAdd = await User.findOne({ email });
        if (!userToAdd) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        // Check if already a member
        if (board.members.some(m => m.toString() === userToAdd._id.toString())) {
            res.status(400).json({ message: 'User is already a member' });
            return;
        }

        // Check if user is owner
        if (board.owner.toString() === userToAdd._id.toString()) {
            res.status(400).json({ message: 'User is the owner' });
            return;
        }

        board.members.push(userToAdd._id);
        await board.save();

        const updatedBoard = await Board.findById(board._id)
            .populate('owner', 'name email')
            .populate('members', 'name email');

        res.json(updatedBoard);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove member from board
// @route   DELETE /api/boards/:id/members/:userId
// @access  Private
const removeMember = async (req: AuthRequest, res: Response) => {
    try {
        const board = await Board.findById(req.params.id);

        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        // Only owner can remove members
        if (!req.user) {
            res.status(401).json({ message: 'User not authenticated' });
            return;
        }

        if (board.owner.toString() !== req.user._id.toString()) {
            res.status(403).json({ message: 'Only board owner can remove members' });
            return;
        }

        board.members = board.members.filter(
            m => m.toString() !== req.params.userId
        );
        await board.save();

        const updatedBoard = await Board.findById(board._id)
            .populate('owner', 'name email')
            .populate('members', 'name email');

        res.json(updatedBoard);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a board
// @route   DELETE /api/boards/:id
// @access  Private
const deleteBoard = async (req: AuthRequest, res: Response) => {
    try {
        const board = await Board.findById(req.params.id);

        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        if (!req.user) {
            res.status(401).json({ message: 'User not authenticated' });
            return;
        }

        if (board.owner.toString() !== req.user._id.toString()) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        // Delete all columns and cards associated with the board
        await Column.deleteMany({ board: req.params.id });
        await Card.deleteMany({ board: req.params.id });
        await board.deleteOne();

        res.json({ message: 'Board removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export { getBoards, getBoard, createBoard, shareBoard, removeMember, deleteBoard };
