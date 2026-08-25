import mongoose from "mongoose";
import "dotenv/config";

const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => {
            console.log('MongoDB connected');
        });
        await mongoose.connect(`${process.env.MONGODB as string}/edu`, {
            autoSelectFamily: true,
        });
    } catch (error) {
        console.log('MongoDB connection error:', error);
        process.exit(1);
    }
}

export default connectDB;