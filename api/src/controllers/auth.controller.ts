import { Request, Response, NextFunction } from "express";
import asyncHandlerWrapper from "../utils/asyncHandlerWrapper";
import {
    createUserValidationSchema,
    loginValidationSchema,
} from "../utils/validations/auth.validation";
import validate from "../utils/validate";
import UserModel from "../models/User.model";
import CustomError from "../utils/CustomError";
import bcrypt from "bcrypt";
import sendResponse from "../utils/sendResponse";
import { generateJWTToken } from "../utils/jwt";

const authController = {
    auth: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const user = req.user;

            if (!user) return next(new CustomError("Unauthenticated!", 401));

            return sendResponse(res, 200, true, "Auth retrieved!", {
                id: user.id,
                email: user.email,
                role: user.role,
            });
        },
    ),

    createUser: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const result = validate(createUserValidationSchema, req.body);

            // check if user with same email already exists
            const doesExist = await UserModel.findOne({
                email: result.email,
            });

            if (doesExist)
                return next(new CustomError("Email already exists!", 400));

            const hashedPassword = await bcrypt.hash(result.password, 10);

            const newUser = await UserModel.create({
                name: result.name,
                email: result.email,
                password: hashedPassword,
                role: result.role,
            });

            if (!newUser)
                return next(new CustomError("Failed creating user!", 500));

            return sendResponse(res, 201, true, "User created!", {
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
            });
        },
    ),

    login: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const result = validate(loginValidationSchema, req.body);

            const user = await UserModel.findOne({
                email: result.email,
                role: result.role,
            });

            if (!user) return next(new CustomError("Account not found!", 404));

            // match password
            const doesMatch = await bcrypt.compare(
                result.password,
                user.password,
            );

            if (!doesMatch)
                return next(new CustomError("Invalid email/password!", 400));

            // generate jwt token

            const token = generateJWTToken({
                id: user.id,
                role: user.role,
            });

            return sendResponse(res, 200, true, `Welcome ${user.name}`, {
                token,
                info: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                },
            });
        },
    ),
};

export default authController;
