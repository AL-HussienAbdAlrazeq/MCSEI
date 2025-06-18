import mongoose from "mongoose";
export const roles = {
    USER: "User",
    ADMIN: "Admin",
    DOCTOR: "Doctor",
    SUPERADMIN: "SuperAdmin"
};
export const genders = {
    MALE: "Male",
    FEMALE: "Female",
};
const userSchema = new mongoose.Schema(
    {
        userName: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: Object.values(roles),
            default: roles.USER,
},
        confirmEmail: { type: Boolean, default: false },
        confirmEmailOTP: String,
        codeExpiry: { type: Date },
        resetPasswordOTP: String,
        failedAttempts: { type: Number, default: 0 },
        changeCredentialTimes: Date,
    },
    {
        timestamps: true, // Adds createdAt and updatedAt fields
        versionKey: false
    }
);

const User = mongoose.model("User", userSchema);
export default User;
