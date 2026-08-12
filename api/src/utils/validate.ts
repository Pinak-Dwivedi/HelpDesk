import { z, type ZodType } from "zod";
import CustomError from "./CustomError";

export default function validate<T>(schema: ZodType<T>, data: unknown): T {
    const result = schema.safeParse(data);

    if (!result.success) {
        throw new CustomError(
            "Errors in received data!",
            400,
            createZodValidationErrorObj(result.error),
        );
    }

    return result.data as T;
}

function createZodValidationErrorObj(
    error: z.ZodError,
): Record<string, string> {
    const errorObj: Record<string, string> = {};

    error.issues.forEach((issue) => {
        const key = issue.path.join(".") || "root";
        errorObj[key] = issue.message;
    });

    return errorObj;
}
