import mongoose, { Document, Schema } from 'mongoose';

export interface IBoard extends Document {
    title: string;
    description?: string;
    owner: mongoose.Types.ObjectId;
    members: mongoose.Types.ObjectId[];
}

const boardSchema = new Schema<IBoard>({
    title: { type: String, required: true },
    description: { type: String },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
}, {
    timestamps: true,
});

const Board = mongoose.model<IBoard>('Board', boardSchema);
export default Board;
