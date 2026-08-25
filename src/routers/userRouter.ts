import express from "express";
import { login, logout, register, resetPassword, sendResetOtp, getUserProfile, sendVerifyOtp, verifyAccountOtp } from "../controllers/authController.js";
import { userAuthMiddleware } from "../middleware/authMiddleware.js";

const userRouters = express.Router();

userRouters.post('/register',register);
userRouters.post('/login',login);
userRouters.post('/logout',logout);
userRouters.post('/forgot-password-otp',sendResetOtp);
userRouters.post('/reset-password',resetPassword);
userRouters.get('/me', userAuthMiddleware, getUserProfile);
userRouters.post('/send-verify-otp', userAuthMiddleware, sendVerifyOtp);
userRouters.post('/verify-account-otp', userAuthMiddleware, verifyAccountOtp);

export default userRouters;
