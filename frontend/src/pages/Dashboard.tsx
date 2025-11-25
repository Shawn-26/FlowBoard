import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import type { Board } from '../types';
import { Plus } from 'lucide-react';

const Dashboard: React.FC = () => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [newBoardTitle, setNewBoardTitle] = useState('');
    const [newBoardDesc, setNewBoardDesc] = useState('');

    useEffect(() => {
        fetchBoards();
    }, []);

    const fetchBoards = async () => {
        try {
            const { data } = await api.get('/boards');
            setBoards(data);
        } catch (error) {
            console.error('Error fetching boards:', error);
        }
    };

    const handleCreateBoard = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/boards', { title: newBoardTitle, description: newBoardDesc });
            setBoards([...boards, data]);
            setShowModal(false);
            setNewBoardTitle('');
            setNewBoardDesc('');
        } catch (error) {
            console.error('Error creating board:', error);
        }
    };

    return (
        <div className="px-4 py-6 sm:px-0">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">My Boards</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Board
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {boards.map((board) => (
                    <Link
                        key={board._id}
                        to={`/board/${board._id}`}
                        className="block p-6 bg-white rounded-lg border border-gray-200 shadow-md hover:bg-gray-50 transition duration-150 ease-in-out"
                    >
                        <h5 className="mb-2 text-xl font-bold tracking-tight text-gray-900">{board.title}</h5>
                        <p className="font-normal text-gray-700">{board.description || 'No description'}</p>
                    </Link>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Board</h3>
                        <form onSubmit={handleCreateBoard}>
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Board Title"
                                    value={newBoardTitle}
                                    onChange={(e) => setNewBoardTitle(e.target.value)}
                                />
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Description (optional)"
                                    value={newBoardDesc}
                                    onChange={(e) => setNewBoardDesc(e.target.value)}
                                />
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
