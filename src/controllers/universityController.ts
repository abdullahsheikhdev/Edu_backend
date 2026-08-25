import type { Request, Response } from "express";
import universityCategoryModel from "../models/universityCategoryModel.js";
import universityModel from "../models/universityModel.js";

// Helper: Slug generator
const slugify = (text: string) =>
    text.toLowerCase().trim().replace(/[^a-z0-9 -]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

// ─── PUBLIC CONTROLLERS ────────────────────────────────────────────────────────

// Get all categories (with university count)
export const getCategories = async (req: Request, res: Response): Promise<void> => {
    try {
        const categories = await universityCategoryModel.find().lean();
        const categoriesWithCount = await Promise.all(
            categories.map(async (cat) => {
                const count = await universityModel.countDocuments({ categoryId: cat._id });
                return { ...cat, count };
            })
        );
        res.status(200).json({ success: true, categories: categoriesWithCount });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single category by slug + universities in it
export const getCategoryBySlug = async (req: Request, res: Response): Promise<void> => {
    try {
        const slug = String(req.params.slug);
        const category = await universityCategoryModel.findOne({ slug });
        if (!category) {
            res.status(404).json({ success: false, message: "Category not found" });
            return;
        }
        const universities = await universityModel.find({ categoryId: category._id }).select("name slug details");
        res.status(200).json({ success: true, category, universities });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single university details by slug (with accordion questions/answers)
export const getUniversityBySlug = async (req: Request, res: Response): Promise<void> => {
    try {
        const slug = String(req.params.slug);
        const university = await universityModel.findOne({ slug }).populate("categoryId", "title slug");
        if (!university) {
            res.status(404).json({ success: false, message: "University not found" });
            return;
        }
        res.status(200).json({ success: true, university });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Search universities across categories
export const searchUniversities = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = req.query.q ? String(req.query.q).trim() : "";
        if (!query) {
            res.status(200).json({ success: true, universities: [] });
            return;
        }
        const universities = await universityModel.find({
            name: { $regex: query, $options: "i" }
        }).populate("categoryId", "title slug");
        res.status(200).json({ success: true, universities });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── ADMIN CONTROLLERS (PROTECTED) ─────────────────────────────────────────────

// Add new category
export const createCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, icon } = req.body;
        if (!title || !description) {
            res.status(400).json({ success: false, message: "Title and description are required" });
            return;
        }
        const slug = slugify(title);
        const existing = await universityCategoryModel.findOne({ slug });
        if (existing) {
            res.status(400).json({ success: false, message: "Category with this title already exists" });
            return;
        }
        const category = await universityCategoryModel.create({ title, description, icon: icon || "🏫", slug });
        res.status(201).json({ success: true, message: "Category created successfully", category });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete Category
export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        await universityCategoryModel.findByIdAndDelete(id);
        await universityModel.deleteMany({ categoryId: id as any });
        res.status(200).json({ success: true, message: "Category and associated universities deleted" });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Add new university under category
export const createUniversity = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, categoryId, details } = req.body;
        if (!name || !categoryId) {
            res.status(400).json({ success: false, message: "University name and categoryId are required" });
            return;
        }
        const slug = slugify(name);
        const existing = await universityModel.findOne({ slug });
        if (existing) {
            res.status(400).json({ success: false, message: "University with this name already exists" });
            return;
        }
        const university = await universityModel.create({ name, categoryId, slug, details: details || [] });
        res.status(201).json({ success: true, message: "University created successfully", university });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update university (e.g. details / accordion items)
export const updateUniversity = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, categoryId, details } = req.body;
        const updateData: any = {};
        if (name) {
            updateData.name = name;
            updateData.slug = slugify(name);
        }
        if (categoryId) updateData.categoryId = categoryId;
        if (details) updateData.details = details;

        const updated = await universityModel.findByIdAndUpdate(id, updateData, { new: true });
        res.status(200).json({ success: true, message: "University updated successfully", university: updated });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete University
export const deleteUniversity = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        await universityModel.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: "University deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all universities (for Admin dashboard listing)
export const getAllUniversities = async (req: Request, res: Response): Promise<void> => {
    try {
        const universities = await universityModel.find().populate("categoryId", "title");
        res.status(200).json({ success: true, universities });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
