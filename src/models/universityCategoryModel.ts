import mongoose, { Schema, Document } from "mongoose";

export interface IUniversityCategoryDocument extends Document {
    title: string;
    description: string;
    icon: string;
    slug: string;
}

const universityCategorySchema = new Schema<IUniversityCategoryDocument>({
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: "🏫" },
    slug: { type: String, required: true, unique: true }
}, { timestamps: true });

const universityCategoryModel = (mongoose.models.university_categories as mongoose.Model<IUniversityCategoryDocument>) || mongoose.model<IUniversityCategoryDocument>("university_categories", universityCategorySchema);
export default universityCategoryModel;
