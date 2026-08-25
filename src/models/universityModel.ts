import mongoose, { Schema, Document } from "mongoose";

export interface IAccordionDetail {
    title: string;
    content: string;
}

export interface IUniversityDocument extends Document {
    name: string;
    slug: string;
    categoryId: mongoose.Types.ObjectId;
    details: IAccordionDetail[];
}

const accordionDetailSchema = new Schema<IAccordionDetail>({
    title: { type: String, required: true },
    content: { type: String, required: true }
});

const universitySchema = new Schema<IUniversityDocument>({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "university_categories", required: true },
    details: [accordionDetailSchema]
}, { timestamps: true });

const universityModel = (mongoose.models.universities as mongoose.Model<IUniversityDocument>) || mongoose.model<IUniversityDocument>("universities", universitySchema);
export default universityModel;
