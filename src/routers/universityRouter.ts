import express from "express";
import {
    getCategories,
    getCategoryBySlug,
    getUniversityBySlug,
    searchUniversities,
    createCategory,
    deleteCategory,
    createUniversity,
    updateUniversity,
    deleteUniversity,
    getAllUniversities
} from "../controllers/universityController.js";
import { adminAuthMiddleware } from "../middleware/authMiddleware.js";

const universityRouter = express.Router();

// ─── PUBLIC ROUTES ─────────────────────────────────────────────────────────────
universityRouter.get("/categories", getCategories);
universityRouter.get("/categories/:slug", getCategoryBySlug);
universityRouter.get("/university/:slug", getUniversityBySlug);
universityRouter.get("/search", searchUniversities);

// ─── ADMIN PROTECTED ROUTES ────────────────────────────────────────────────────
universityRouter.get("/all", adminAuthMiddleware, getAllUniversities);
universityRouter.post("/categories", adminAuthMiddleware, createCategory);
universityRouter.delete("/categories/:id", adminAuthMiddleware, deleteCategory);
universityRouter.post("/university", adminAuthMiddleware, createUniversity);
universityRouter.put("/university/:id", adminAuthMiddleware, updateUniversity);
universityRouter.delete("/university/:id", adminAuthMiddleware, deleteUniversity);

export default universityRouter;
