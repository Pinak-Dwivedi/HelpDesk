import { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse.js";
import CustomError from "../utils/CustomError.js";
import envConfig from "../config/env.config.js";

export default function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction,
) {
    const error = normalizeError(err);

    if (envConfig.nodeEnv === "DEV") {
        return handleDevelopment(error, res);
    }

    return handleProduction(error, res);
}

function handleDevelopment(error: Error, res: Response) {
    const statusCode = error instanceof CustomError ? error.statusCode : 500;

    return sendResponse(res, statusCode, false, error.message, null, {
        ...error,
        statusCode: undefined,
        message: undefined,
        stack: error.stack,
    });
}

function handleProduction(error: Error, res: Response) {
    if (error instanceof CustomError) {
        if (error.validationError) {
            return sendResponse(
                res,
                error.statusCode,
                false,
                error.message,
                null,
                { validationError: error.validationError },
            );
        }

        return sendResponse(res, error.statusCode, false, error.message);
    }

    if (isMongoError(error)) {
        return sendResponse(res, 400, false, "Invalid request data!");
    }

    return sendResponse(res, 500, false, "Something went wrong!");
}

function normalizeError(err: unknown): Error {
    if (err instanceof Error) return err;

    if (typeof err === "string") return new Error(err);

    if (typeof err === "object" && err !== null) {
        return new Error(JSON.stringify(err));
    }

    return new Error("Unknown error occurred");
}

function isMongoError(err: any) {
    return (
        err?.name === "MongoError" ||
        err?.name === "MongooseError" ||
        err?.name === "ValidationError" ||
        err?.name === "CastError" ||
        err?.code === 11000 // duplicate key
    );
}
