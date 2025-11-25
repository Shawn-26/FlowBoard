import mongoose, { Document, Schema } from 'mongoose';

export interface IColumn extends Document {
    title: string;
    board: mongoose.Schema.Types.ObjectId;
    order: number;
}

const columnSchema = new Schema<IColumn>({
    title: { type: String, required: true },
    board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
    order: { type: Number, required: true, default: 0 },
}, {
    timestamps: true,
});

const Column = mongoose.model<IColumn>('Column', columnSchema);
export default Column;
