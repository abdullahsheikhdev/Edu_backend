import type { Request, Response, NextFunction } from "express";
import "dotenv/config";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
    userId?: string;
}

const userAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
        res.status(401).json({ success: false, message: "Not Authorized, Login Again" });
        return;
    }

    try {
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret") as { id: string };
        if (tokenDecode.id) {
            req.userId = tokenDecode.id;
            if (!req.body) req.body = {};
            req.body.userId = tokenDecode.id;
            next();
        } else {
            res.status(401).json({ success: false, message: "Not Authorized, Login Again" });
        }
    } catch (error: any) {
        res.status(401).json({ success: false, message: error.message });
    }
};

export default userAuth;
