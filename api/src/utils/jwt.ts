import jwt from "jsonwebtoken";
import envConfig from "../config/env.config.js";
import UserRoleType from "../types/UserRole.type.js";

export type PayloadType = {
    id: string;
    role: UserRoleType;
};

export function generateJWTToken(payload: PayloadType) {
    const token = jwt.sign(payload, envConfig.jwtSecret, {
        expiresIn: envConfig.jwtExpiry,
        algorithm: "HS256",
    });

    return token;
}

export function verifyJWTToken(token: string) {
    return jwt.verify(token, envConfig.jwtSecret) as PayloadType;
}
