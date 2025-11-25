import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Column as ColumnType, Card as CardType } from '../../types';
import Card from './Card';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { X, Plus } from 'lucide-react';

interface Props {
    column: ColumnType;
    cards: CardType[];
    onDelete: (id: string) => void;
    onDeleteCard: (id: string) => void;
    onAddCard: (columnId: string) => void;
}

const Column: React.FC<Props> = ({ column, cards, onDelete, onDeleteCard, onAddCard }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: column._id, data: { type: 'Column', column } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="bg-gray-100 p-4 rounded-lg w-80 flex-shrink-0 flex flex-col max-h-full"
        >
            <div
                {...attributes}
                {...listeners}
                className="flex justify-between items-center mb-4 cursor-grab active:cursor-grabbing"
            >
                <h3 className="font-bold text-gray-700">{column.title}</h3>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(column._id);
                    }}
                    className="text-gray-400 hover:text-red-500"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[100px]">
                <SortableContext items={cards.map(c => c._id)} strategy={verticalListSortingStrategy}>
                    {cards.map((card) => (
                        <Card key={card._id} card={card} onDelete={onDeleteCard} />
                    ))}
                </SortableContext>
            </div>

            <button
                onClick={() => onAddCard(column._id)}
                className="mt-3 flex items-center justify-center w-full py-2 text-sm text-gray-600 hover:bg-gray-200 rounded transition-colors"
            >
                <Plus className="h-4 w-4 mr-1" />
                Add Card
            </button>
        </div>
    );
};

export default Column;
