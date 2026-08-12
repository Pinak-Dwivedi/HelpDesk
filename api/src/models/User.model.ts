import mongoose from "mongoose";
import UserRoleType from "../types/UserRole.type";
import UserRole from "../constants/UserRole.constant";

export type UserSchemaType = {
    name: string;
    email: string;
    password: string;
    role: UserRoleType;
};

const userSchema = new mongoose.Schema<UserSchemaType>(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: Object.values(UserRole),
            default: UserRole.EMPLOYEE,
        },
    },
    { timestamps: true },
);

const UserModel = mongoose.model<UserSchemaType>("Users", userSchema);

export default UserModel;
