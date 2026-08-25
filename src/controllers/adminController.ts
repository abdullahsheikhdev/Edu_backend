import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import adminModel from "../models/adminModel.js";
import type { AuthenticatedRequest } from "../middleware/authMiddleware.js";

// Helper: Generate JWT Token
const generateToken = (id: string, role: string): string => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || "defaultsecret", { expiresIn: "7d" });
};

// --- ADMIN & SUPERADMIN LOGIN ---
export const adminLogin = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400).json({ success: false, message: "Email and password are required" });
        return;
    }

    try {
        const admin = await adminModel.findOne({ email });
        if (!admin) {
            res.status(404).json({ success: false, message: "Invalid admin credentials" });
            return;
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            res.status(400).json({ success: false, message: "Invalid admin credentials" });
            return;
        }

        const token = generateToken(admin._id.toString(), admin.role);
        res.cookie("adminToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            message: "Admin logged in successfully",
            token,
            admin: {
                id: admin._id,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- ADMIN LOGOUT ---
export const adminLogout = async (req: Request, res: Response): Promise<void> => {
    try {
        res.clearCookie("adminToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict"
        });
        res.status(200).json({ success: true, message: "Admin logged out successfully" });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- GET ADMIN PROFILE / VERIFY AUTH ---
export const getAdminProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const admin = await adminModel.findById(req.userId).select("-password");
        if (!admin) {
            res.status(403).json({ success: false, message: "Unauthorized admin access." });
            return;
        }
        res.status(200).json({ success: true, admin });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- SUPERADMIN ONLY: CREATE NEW ADMIN ---
export const createAdmin = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        res.status(400).json({ success: false, message: "All fields are required" });
        return;
    }

    try {
        const existingAdmin = await adminModel.findOne({ email });
        if (existingAdmin) {
            res.status(400).json({ success: false, message: "An admin account already exists with this email" });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = new adminModel({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: "admin"
        });

        await newAdmin.save();

        res.status(201).json({
            success: true,
            message: "New admin created successfully",
            admin: {
                id: newAdmin._id,
                firstName: newAdmin.firstName,
                lastName: newAdmin.lastName,
                email: newAdmin.email,
                role: newAdmin.role
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- SUPERADMIN ONLY: GET ALL ADMINS ---
export const getAllAdmins = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const admins = await adminModel.find().select("-password");
        res.status(200).json({ success: true, admins });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
