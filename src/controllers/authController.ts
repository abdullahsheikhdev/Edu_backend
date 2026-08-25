import type { Request, Response } from "express";
import "dotenv/config";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import transporter from "../config/nodemiler.js";

// Helper: Generate JWT Token
const generateToken = (id: string): string => {
    return jwt.sign({ id }, process.env.JWT_SECRET || "defaultsecret", { expiresIn: "7d" });
};

// --- REGISTER ---
export const register = async (req: Request, res: Response): Promise<void> => {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        res.status(400).json({ success: false, message: "Missing Details" });
        return;
    }

    try {
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            res.status(400).json({ success: false, message: "User already exists with this email" });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new userModel({
            firstName,
            lastName,
            email,
            password: hashedPassword
        });

        await user.save();

        const token = generateToken(user._id.toString());
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, isVerified: user.isVerified }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- LOGIN ---
export const login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400).json({ success: false, message: "Email and password are required" });
        return;
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            res.status(404).json({ success: false, message: "Invalid email or password" });
            return;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(400).json({ success: false, message: "Invalid email or password" });
            return;
        }

        const token = generateToken(user._id.toString());
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            message: "Logged in successfully",
            token,
            user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, isVerified: user.isVerified }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- LOGOUT ---
export const logout = async (req: Request, res: Response): Promise<void> => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict"
        });
        res.status(200).json({ success: true, message: "Logged out successfully" });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- FORGOT PASSWORD: SEND RESET OTP ---
export const sendResetOtp = async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;

    if (!email) {
        res.status(400).json({ success: false, message: "Email is required" });
        return;
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.passwordResetOtp = otp;
        user.passwordResetOtpExpire = Date.now() + 15 * 60 * 1000; // 15 minutes validity
        await user.save();

        // Note: You can send OTP via Nodemailer here

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Your Password Reset OTP",
      text: `Hello ${user.firstName},\n\nYour OTP for password reset is: ${otp}\nThis OTP is valid for 10 minutes.\n\nBest regards,\nThe Team`,
    };
    await transporter.sendMail(mailOptions);

        res.status(200).json({
            success: true,
            message: "Password reset OTP generated",
            otp // Returning for testing purposes; typically sent via email
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- FORGOT PASSWORD: RESET PASSWORD ---
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        res.status(400).json({ success: false, message: "Email, OTP, and new password are required" });
        return;
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        if (user.passwordResetOtp === "" || user.passwordResetOtp !== otp) {
            res.status(400).json({ success: false, message: "Invalid OTP" });
            return;
        }

        if (user.passwordResetOtpExpire < Date.now()) {
            res.status(400).json({ success: false, message: "OTP has expired" });
            return;
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.passwordResetOtp = "";
        user.passwordResetOtpExpire = 0;
        await user.save();

        res.status(200).json({ success: true, message: "Password has been reset successfully" });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- GET USER PROFILE ---
export const getUserProfile = async (req: any, res: Response): Promise<void> => {
    try {
        const userId = req.userId;
        const user = await userModel.findById(userId).select("-password -verifiOtp -passwordResetOtp");
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        res.status(200).json({ success: true, user });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- SEND ACCOUNT VERIFICATION OTP ---
export const sendVerifyOtp = async (req: any, res: Response): Promise<void> => {
    try {
        const userId = req.userId;
        const user = await userModel.findById(userId);

        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        if (user.isVerified) {
            res.status(400).json({ success: false, message: "Account is already verified" });
            return;
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.verifiOtp = otp;
        user.verifiOtpExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Verify Your Account OTP - Edu Portal",
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #030712; color: #ffffff; border-radius: 12px;">
                <h2 style="color: #10b981;">Verify Your Edu Account</h2>
                <p>Hello <strong>${user.firstName}</strong>,</p>
                <p>Thank you for registering with Edu Portal. Your 6-digit verification code is:</p>
                <div style="background-color: #060d0d; border: 1px solid #059669; padding: 15px; text-align: center; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #34d399; margin: 20px 0;">
                  ${otp}
                </div>
                <p>This code is valid for 15 minutes. Please enter it on your profile page to verify your email.</p>
                <p style="color: #9ca3af; font-size: 12px; margin-top: 30px;">If you did not request this code, please ignore this email.</p>
              </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.status(200).json({
            success: true,
            message: "Verification 6-digit OTP sent to your email"
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- VERIFY EMAIL WITH OTP ---
export const verifyAccountOtp = async (req: any, res: Response): Promise<void> => {
    const { otp } = req.body;

    if (!otp) {
        res.status(400).json({ success: false, message: "6-digit OTP is required" });
        return;
    }

    try {
        const userId = req.userId;
        const user = await userModel.findById(userId);

        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }

        if (user.isVerified) {
            res.status(400).json({ success: false, message: "Account is already verified" });
            return;
        }

        if (!user.verifiOtp || user.verifiOtp !== otp) {
            res.status(400).json({ success: false, message: "Invalid OTP code" });
            return;
        }

        if (user.verifiOtpExpire < Date.now()) {
            res.status(400).json({ success: false, message: "OTP has expired. Please request a new one." });
            return;
        }

        user.isVerified = true;
        user.verifiOtp = "";
        user.verifiOtpExpire = 0;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Email verified successfully!",
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                isVerified: true
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
