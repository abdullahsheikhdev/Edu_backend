import mongoose, { Schema } from "mongoose";

interface userDocument extends mongoose.Document {
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    verifiOtp: string,
    verifiOtpExpire: number,
    isVerified: boolean,
    passwordResetOtp: string,
    passwordResetOtpExpire: number
}

const userSchema = new Schema <userDocument> ({
    firstName: {type: String, required: true},
    lastName: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    verifiOtp: {type: String,   default: ''},
    verifiOtpExpire: {type: Number, default: 0},
    isVerified: {type: Boolean, default: false},
    passwordResetOtp: {type: String, default: ''},
    passwordResetOtpExpire: {type: Number, default: 0},
    

},{timestamps: true})

const userModel = mongoose.model<userDocument>('users', userSchema);
export default userModel;