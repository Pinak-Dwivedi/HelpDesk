import type { Response } from "express";

export default function sendResponse(
    res: Response,
    statusCode: number,
    status: boolean,
    message: string,
    data?: any,
    error?: any,
) {
    if (data === null) data = undefined;

    if (error === null) error = undefined;

    return res.status(statusCode).json({
        status,
        statusCode,
        message,
        data,
        error,
    });
}
