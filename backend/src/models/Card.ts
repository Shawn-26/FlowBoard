import mongoose, { Document, Schema } from 'mongoose';

export interface ICard extends Document {
    title: string;
    description?: string;
    column: mongoose.Schema.Types.ObjectId;
    board: mongoose.Schema.Types.ObjectId;
    order: number;
    dueDate?: Date;
}

const cardSchema = new Schema<ICard>({
    title: { type: String, required: true },
    description: { type: String },
    column: { type: mongoose.Schema.Types.ObjectId, ref: 'Column', required: true },
    board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
    order: { type: Number, required: true, default: 0 },
    dueDate: { type: Date },
}, {
    timestamps: true,
});

const Card = mongoose.model<ICard>('Card', cardSchema);
export default Card;
