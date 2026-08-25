import express from "express";
import "dotenv/config";
import cors from "cors";
import type { Request, Response } from "express";
import userRouters from "./routers/userRouter.js";
import adminRouters from "./routers/adminRouter.js";
import universityRouter from "./routers/universityRouter.js";

import cookieParser from "cookie-parser";

const app = express();
const allowedOrigins = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(null, true); // allow for dev flexibility
        }
    },
    credentials: true,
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