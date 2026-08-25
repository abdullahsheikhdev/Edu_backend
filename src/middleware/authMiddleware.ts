import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import adminModel from "../models/adminModel.js";

export interface AuthenticatedRequest extends Request {
    userId?: string;
    userRole?: string;
}

import userModel from "../models/userModel.js";

// General User token verification middleware
export const userAuthMiddleware = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    let token = req.cookies?.token;

    if (!token && authHeader) {
        if (authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        } else {
            token = authHeader;
        }
    }

    if (!token || token === "null" || token === "undefined") {
        res.status(401).json({ success: false, message: "Unauthorized, please login first." });
        return;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret") as { id?: string; userId?: string };
        const userId = decoded.id || decoded.userId;

        if (!userId) {
            res.status(401).json({ success: false, message: "Invalid session token." });
            return;
        }

        const user = await userModel.findById(userId);

        if (!user) {
            res.status(401).json({ success: false, message: "User account not found or invalid session." });
            return;
        }

        req.userId = user._id.toString();
        next();
    } catch (error: any) {
        res.status(401).json({ success: false, message: "Invalid or expired user session." });
    }
};

// Admin & Superadmin token verification middleware
export const authMiddleware = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const token = req.cookies?.adminToken || req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        res.status(401).json({ success: false, message: "Unauthorized, please login first." });
        return;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret") as { id: string; role?: string };
        const admin = await adminModel.findById(decoded.id);

        if (!admin) {
            res.status(401).json({ success: false, message: "Admin not found or invalid session." });
            return;
        }

        req.userId = admin._id.toString();
        req.userRole = admin.role;
        next();
    } catch (error: any) {
        res.status(401).json({ success: false, message: "Invalid or expired token." });
    }
};

// Admin protection middleware (Allows both admin and superadmin)
export const adminAuthMiddleware = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    await authMiddleware(req, res, () => {
        if (req.userRole !== "admin" && req.userRole !== "superadmin") {
            res.status(403).json({ success: false, message: "Access denied. Admin privileges required." });
            return;
        }
        next();
    });
};

// Superadmin protection middleware (Strictly allows ONLY superadmin)
export const superAdminAuthMiddleware = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    await authMiddleware(req, res, () => {
        if (req.userRole !== "superadmin") {
            res.status(403).json({ success: false, message: "Access denied. Super Admin privileges required." });
            return;
        }
        next();
    });
};
