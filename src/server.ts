import express from "express";
import "dotenv/config";
import cors from "cors";
import type { Request, Response } from "express";
import userRouters from "./routers/userRouter.js";
import adminRouters from "./routers/adminRouter.js";
import universityRouter from "./routers/universityRouter.js";

import cookieParser from "cookie-parser";

const app = express();
const envOrigins = process.env.CLIENT_URL || process.env.ALLOWED_ORIGINS || "";
const extraOrigins = envOrigins.split(",").map((url) => url.trim()).filter(Boolean);

const defaultOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
];

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...extraOrigins]));

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        if (extraOrigins.some(allowed => origin === allowed || origin.endsWith(allowed))) {
            return callback(null, true);
        }
        return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));

app.use(express.json());
app.use(cookieParser());

app.get('/', (req: Request, res: Response) => {
    res.send('the server is running');
});

app.use('/api/auth', userRouters);
app.use('/api/admin', adminRouters);
app.use('/api/universities', universityRouter);

export default app;