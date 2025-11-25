import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card as CardType } from '../../types';
import { X } from 'lucide-react';

interface Props {
    card: CardType;
    onDelete: (id: string) => void;
}

const Card: React.FC<Props> = ({ card, onDelete }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: card._id, data: { type: 'Card', card } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="bg-white p-3 rounded shadow-sm mb-2 cursor-grab active:cursor-grabbing group relative hover:shadow-md transition-shadow"
        >
            <div className="flex justify-between items-start">
                <h4 className="text-sm font-medium text-gray-900">{card.title}</h4>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(card._id);
                    }}
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
            {card.description && (
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{card.description}</p>
            )}
            {card.dueDate && (
                <div className="mt-2 text-xs text-gray-400">
                    Due: {new Date(card.dueDate).toLocaleDateString()}
                </div>
            )}
        </div>
    );
};

export default Card;
