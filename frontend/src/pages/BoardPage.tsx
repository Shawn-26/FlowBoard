import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragStartEvent,
    type DragOverEvent,
    type DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import api from '../api/axios';
import type { Column as ColumnType, Card as CardType, Board } from '../types';
import Column from '../components/Board/Column';
import Card from '../components/Board/Card';
import useSocket from '../hooks/useSocket';
import ShareBoardModal from '../components/ShareBoardModal';
import { useAuth } from '../hooks/useAuth';
import { Share2 } from 'lucide-react';

const BoardPage: React.FC = () => {
    const { boardId } = useParams<{ boardId: string }>();
    const { user } = useAuth();
    const [board, setBoard] = useState<Board | null>(null);
    const [columns, setColumns] = useState<ColumnType[]>([]);
    const [cards, setCards] = useState<CardType[]>([]);
    const [activeColumn, setActiveColumn] = useState<ColumnType | null>(null);
    const [activeCard, setActiveCard] = useState<CardType | null>(null);

    // Modal states
    const [showCardModal, setShowCardModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [activeColumnIdForCard, setActiveColumnIdForCard] = useState<string | null>(null);
    const [newCardTitle, setNewCardTitle] = useState('');
    const [newColumnTitle, setNewColumnTitle] = useState('');

    const socket = useSocket('http://localhost:5000');

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 10,
            },
        }),
        useSensor(KeyboardSensor)
    );

    useEffect(() => {
        if (boardId) {
            fetchBoardData();
            socket?.emit('join_board', boardId);
        }

        return () => {
            if (boardId) {
                socket?.emit('leave_board', boardId);
            }
        };
    }, [boardId, socket]);

    useEffect(() => {
        if (!socket) return;

        socket.on('card_created', (newCard: CardType) => {
            setCards((prev) => {
                if (prev.some(c => c._id === newCard._id)) return prev;
                return [...prev, newCard];
            });
        });

        socket.on('card_updated', (updatedCard: CardType) => {
            setCards((prev) => prev.map((c) => (c._id === updatedCard._id ? updatedCard : c)));
        });

        socket.on('card_moved', (data: any) => {
            if (data.cardId && data.columnId) {
                setCards((prev) => {
                    return prev.map(c =>
                        c._id === data.cardId
                            ? { ...c, column: data.columnId }
                            : c
                    );
                });
            }
        });

        socket.on('card_deleted', (data: { _id: string }) => {
            setCards((prev) => prev.filter((c) => c._id !== data._id));
        });

        socket.on('column_created', (newColumn: ColumnType) => {
            setColumns((prev) => {
                if (prev.some(c => c._id === newColumn._id)) return prev;
                return [...prev, newColumn];
            });
        });

        socket.on('column_deleted', (data: { _id: string }) => {
            setColumns((prev) => prev.filter((c) => c._id !== data._id));
        });

        return () => {
            socket.off('card_created');
            socket.off('card_updated');
            socket.off('card_moved');
            socket.off('card_deleted');
            socket.off('column_created');
            socket.off('column_deleted');
        };
    }, [socket]);

    const fetchBoardData = async () => {
        try {
            const [boardRes, columnsRes, cardsRes] = await Promise.all([
                api.get(`/boards/${boardId}`),
                api.get(`/boards/${boardId}/columns`),
                api.get(`/boards/${boardId}/cards`),
            ]);

            setBoard(boardRes.data);
            setColumns(columnsRes.data);
            setCards(cardsRes.data);
        } catch (error) {
            console.error('Error fetching board data:', error);
        }
    };

    const onDragStart = (event: DragStartEvent) => {
        if (event.active.data.current?.type === 'Column') {
            setActiveColumn(event.active.data.current.column);
            return;
        }
        if (event.active.data.current?.type === 'Card') {
            setActiveCard(event.active.data.current.card);
            return;
        }
    };

    const onDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveCard = active.data.current?.type === 'Card';
        const isOverCard = over.data.current?.type === 'Card';
        const isOverColumn = over.data.current?.type === 'Column';

        if (!isActiveCard) return;

        if (isActiveCard && isOverCard) {
            setCards((cards) => {
                const activeIndex = cards.findIndex((c) => c._id === activeId);
                const overIndex = cards.findIndex((c) => c._id === overId);

                if (cards[activeIndex].column !== cards[overIndex].column) {
                    const newCards = [...cards];
                    newCards[activeIndex] = { ...newCards[activeIndex], column: cards[overIndex].column };
                    return arrayMove(newCards, activeIndex, overIndex - 1);
                }

                return arrayMove(cards, activeIndex, overIndex);
            });
        }

        if (isActiveCard && isOverColumn) {
            setCards((cards) => {
                const activeIndex = cards.findIndex((c) => c._id === activeId);
                if (cards[activeIndex].column !== overId) {
                    const newCards = [...cards];
                    newCards[activeIndex] = { ...newCards[activeIndex], column: overId as string };
                    return newCards;
                }
                return cards;
            });
        }
    };

    const onDragEnd = async (event: DragEndEvent) => {
        setActiveColumn(null);
        setActiveCard(null);

        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const isActiveColumn = active.data.current?.type === 'Column';
        if (isActiveColumn) {
            if (activeId === overId) return;
            setColumns((columns) => {
                const activeIndex = columns.findIndex((c) => c._id === activeId);
                const overIndex = columns.findIndex((c) => c._id === overId);
                return arrayMove(columns, activeIndex, overIndex);
            });
            return;
        }

        const isActiveCard = active.data.current?.type === 'Card';
        if (isActiveCard) {
            const card = cards.find(c => c._id === activeId);
            if (card) {
                try {
                    await api.put(`/cards/${activeId}`, {
                        columnId: card.column,
                    });

                    socket?.emit('card_move', {
                        boardId,
                        cardId: activeId,
                        columnId: card.column,
                    });
                } catch (error) {
                    console.error('Error updating card:', error);
                    fetchBoardData();
                }
            }
        }
    };

    const handleCreateColumn = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newColumnTitle) return;
        try {
            const { data } = await api.post('/columns', { title: newColumnTitle, boardId });
            setColumns([...columns, data]);
            setNewColumnTitle('');
            socket?.emit('column_create', { ...data, boardId });
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteColumn = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/columns/${id}`);
            setColumns(columns.filter(c => c._id !== id));
            socket?.emit('column_delete', { _id: id, boardId });
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddCardClick = (columnId: string) => {
        setActiveColumnIdForCard(columnId);
        setShowCardModal(true);
    };

    const handleCreateCard = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCardTitle || !activeColumnIdForCard) return;
        try {
            const { data } = await api.post('/cards', {
                title: newCardTitle,
                columnId: activeColumnIdForCard,
                boardId,
            });
            setCards([...cards, data]);
            setShowCardModal(false);
            setNewCardTitle('');
            socket?.emit('card_create', { ...data, boardId });
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteCard = async (id: string) => {
        try {
            await api.delete(`/cards/${id}`);
            setCards(cards.filter(c => c._id !== id));
            socket?.emit('card_delete', { _id: id, boardId });
        } catch (error) {
            console.error(error);
        }
    };

    const handleBoardUpdate = (updatedBoard: Board) => {
        setBoard(updatedBoard);
    };

    const columnsId = useMemo(() => columns.map((col) => col._id), [columns]);

    const isOwner = board && typeof board.owner === 'object' && board.owner._id === user?._id;

    return (
        <div className="h-[calc(100vh-64px)] overflow-x-auto overflow-y-hidden">
            <div className="p-4 h-full flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">{board?.title || 'Board'}</h2>
                    <div className="flex gap-2">
                        {isOwner && (
                            <button
                                onClick={() => setShowShareModal(true)}
                                className="bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200 flex items-center gap-2"
                            >
                                <Share2 className="h-4 w-4" />
                                Share
                            </button>
                        )}
                        <form onSubmit={handleCreateColumn} className="flex gap-2">
                            <input
                                type="text"
                                placeholder="New Column"
                                className="border rounded px-2 py-1"
                                value={newColumnTitle}
                                onChange={(e) => setNewColumnTitle(e.target.value)}
                            />
                            <button type="submit" className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700">
                                Add Column
                            </button>
                        </form>
                    </div>
                </div>

                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={onDragStart}
                    onDragOver={onDragOver}
                    onDragEnd={onDragEnd}
                >
                    <div className="flex gap-4 h-full items-start">
                        <SortableContext items={columnsId} strategy={horizontalListSortingStrategy}>
                            {columns.map((col) => (
                                <Column
                                    key={col._id}
                                    column={col}
                                    cards={cards.filter((c) => c.column === col._id)}
                                    onDelete={handleDeleteColumn}
                                    onDeleteCard={handleDeleteCard}
                                    onAddCard={handleAddCardClick}
                                />
                            ))}
                        </SortableContext>
                    </div>

                    <DragOverlay>
                        {activeColumn && (
                            <Column
                                column={activeColumn}
                                cards={cards.filter((c) => c.column === activeColumn._id)}
                                onDelete={() => { }}
                                onDeleteCard={() => { }}
                                onAddCard={() => { }}
                            />
                        )}
                        {activeCard && <Card card={activeCard} onDelete={() => { }} />}
                    </DragOverlay>
                </DndContext>
            </div>

            {showCardModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-96">
                        <h3 className="text-lg font-bold mb-4">Add Card</h3>
                        <form onSubmit={handleCreateCard}>
                            <input
                                type="text"
                                placeholder="Card Title"
                                className="w-full border rounded px-3 py-2 mb-4"
                                value={newCardTitle}
                                onChange={(e) => setNewCardTitle(e.target.value)}
                                autoFocus
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCardModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                                >
                                    Add
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showShareModal && board && (
                <ShareBoardModal
                    board={board}
                    onClose={() => setShowShareModal(false)}
                    onUpdate={handleBoardUpdate}
                />
            )}
        </div>
    );
};

export default BoardPage;
