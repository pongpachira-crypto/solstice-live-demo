import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
    userId: mongoose.Types.ObjectId;
    items: {
        bookId: mongoose.Types.ObjectId;
        title: string;
        price: number;
    }[];
    total: number;
    status: string;
    createdAt: Date;
}

const OrderSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        bookId: { type: Schema.Types.ObjectId, ref: 'Book' },
        title: String,
        price: Number
    }],
    total: { type: Number, required: true },
    status: { type: String, default: 'Processing' },
}, { timestamps: true });

export default mongoose.model<IOrder>('Order', OrderSchema);