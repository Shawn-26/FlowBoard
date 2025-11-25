import React, { useState } from 'react';
import type { Board } from '../types';
import api from '../api/axios';
import { X, UserPlus, Users } from 'lucide-react';

interface Props {
    board: Board;
    onClose: () => void;
    onUpdate: (board: Board) => void;
}

const ShareBoardModal: React.FC<Props> = ({ board, onClose, onUpdate }) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleShare = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { data } = await api.post(`/boards/${board._id}/share`, { email });
            onUpdate(data);
            setEmail('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to share board');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveMember = async (userId: string) => {
        if (!confirm('Remove this member from the board?')) return;

        try {
            const { data } = await api.delete(`/boards/${board._id}/members/${userId}`);
            onUpdate(data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to remove member');
        }
    };

    const members = Array.isArray(board.members) ? board.members : [];
    const owner = typeof board.owner === 'object' ? board.owner : null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Share Board
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleShare} className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Add member by email
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="user@example.com"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
                        >
                            <UserPlus className="h-4 w-4" />
                            {loading ? 'Adding...' : 'Add'}
                        </button>
                    </div>
                </form>

                <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Board Members</h4>
                    <div className="space-y-2">
                        {owner && (
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <div>
                                    <div className="font-medium text-sm">{owner.name}</div>
                                    <div className="text-xs text-gray-500">{owner.email}</div>
                                </div>
                                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                                    Owner
                                </span>
                            </div>
                        )}

                        {members.length === 0 && (
                            <p className="text-sm text-gray-500 text-center py-4">
                                No members yet. Share this board to collaborate!
                            </p>
                        )}

                        {members.map((member) => {
                            const memberUser = typeof member === 'object' ? member : null;
                            if (!memberUser) return null;

                            return (
                                <div
                                    key={memberUser._id}
                                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                >
                                    <div>
                                        <div className="font-medium text-sm">{memberUser.name}</div>
                                        <div className="text-xs text-gray-500">{memberUser.email}</div>
                                    </div>
                                    <button
                                        onClick={() => handleRemoveMember(memberUser._id)}
                                        className="text-red-600 hover:text-red-700 text-sm"
                                    >
                                        Remove
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShareBoardModal;
