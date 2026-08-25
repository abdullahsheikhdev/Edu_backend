import express from "express";
import { adminLogin, adminLogout, getAdminProfile, createAdmin, getAllAdmins } from "../controllers/adminController.js";
import { adminAuthMiddleware, superAdminAuthMiddleware } from "../middleware/authMiddleware.js";

const adminRouters = express.Router();

// Public Admin Routes
adminRouters.post("/login", adminLogin);
adminRouters.post("/logout", adminLogout);

// Protected Admin Routes (Allows admin & superadmin)
adminRouters.get("/me", adminAuthMiddleware, getAdminProfile);

// Superadmin Exclusive Routes (Only Super Admin can access)
adminRouters.get("/list", superAdminAuthMiddleware, getAllAdmins);
adminRouters.post("/create", superAdminAuthMiddleware, createAdmin);

export default adminRouters;
