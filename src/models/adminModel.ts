import mongoose, { Schema, Document } from "mongoose";

export interface IAdminDocument extends Document {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: "admin" | "superadmin";
}

const adminSchema = new Schema<IAdminDocument>({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "superadmin"], default: "admin" }
}, { timestamps: true });

const adminModel = (mongoose.models.admins as mongoose.Model<IAdminDocument>) || mongoose.model<IAdminDocument>("admins", adminSchema);
export default adminModel;
