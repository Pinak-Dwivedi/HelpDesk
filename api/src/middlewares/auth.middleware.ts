import { Request, Response, NextFunction } from "express";
import CustomError from "../utils/CustomError.js";
import { verifyJWTToken } from "../utils/jwt.js";
import UserModel from "../models/User.model.js";
import UserRoleType from "../types/UserRole.type.js";

export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const auth = req.headers.authorization;
        let token;

        if (auth != null && auth.startsWith("Bearer ")) {
            token = auth.split(" ")[1];
        }

        if (token == null)
            return next(new CustomError("Unauthenticated!", 401));

        let payload;

        try {
            payload = verifyJWTToken(token);
        } catch (error) {
            return next(new CustomError("Session expired!", 401));
        }

        try {
            const user = await UserModel.findOne({ _id: payload.id });

            if (user == null)
                return next(new CustomError("Unauthenticated!", 401));

            req.user = user;
        } catch (error) {
            return next(new CustomError("Something went wrong!", 500));
        }

        return next();
    } catch (error) {
        return next(new CustomError("Unauthenticated!", 401));
    }
}

export function authorize(role: UserRoleType, ...roles: UserRoleType[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!roles.includes(role)) roles.push(role);

            if (req.user == null)
                return next(new CustomError("Unauthenticated!", 401));

            if (!roles.includes(req.user.role))
                return next(new CustomError("Unauthorized!", 403));

            return next();
        } catch (error) {
            return next(new CustomError("Unauthorized!", 403));
        }
    };
}
