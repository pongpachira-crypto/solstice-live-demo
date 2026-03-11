import mongoose, { Schema, Document } from 'mongoose';

export interface IBook extends Document {
    title: string;
    author: string;
    description: string;
    pricePaperback: number;
    priceEbook: number;
    image: string;
    category: string;
    ratings: { userId: string, score: number }[];
    averageRating: number;
    soldAmount: number; 
    purchasedBy: string[]; // 🔐 NEW: Tracks who bought this book
}

const BookSchema: Schema = new Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    description: { type: String, required: true },
    pricePaperback: { type: Number, required: true },
    priceEbook: { type: Number, required: true },
    image: { type: String, required: true },
    category: { type: String, default: 'General' },
    ratings: [{ userId: String, score: Number }], 
    averageRating: { type: Number, default: 0 },
    soldAmount: { type: Number, default: 0 },
    purchasedBy: [{ type: String }] // 🔐 NEW Field
}, { timestamps: true });

export default mongoose.model<IBook>('Book', BookSchema);