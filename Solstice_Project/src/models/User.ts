import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    username: string;
    passwordHash: string;
    role: 'customer' | 'admin';
    failedAttempts: number; // 🛑 Tracks consecutive wrong passwords
    lockUntil: Date | null; // ⏱️ The exact time the account unlocks
    lockMultiplier: number; // 📈 Tracks if penalty should be 5, 10, or 15 mins
}

const UserSchema: Schema = new Schema({
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    failedAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    lockMultiplier: { type: Number, default: 1 } // Starts at 1x (5 mins)
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);