import { z } from "zod";
import prepareZodErrors from "../prepareZodErrors";

export const PASSWORD = {
    regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])[^\s]{8,64}$/,
    message:
        "Password must have 8–64 characters, at least 1 uppercase, 1 lowercase, 1 number, and 1 special character.",
} as const;

export const MONGO_OBJECT_ID = {
    regex: /^[a-fA-F0-9]{24}$/,
    message: "Enter a valid ",
} as const;

export const paginationSchema = z.object({
    page: z
        .string({
            error: prepareZodErrors(
                "Page is required",
                "Page must be a number",
            ),
        })
        .default("1")
        .transform((val) => Number(val))
        .pipe(
            z
                .number({
                    error: prepareZodErrors(
                        "Page is required",
                        "Page must be a number",
                    ),
                })
                .int("Page must be a positive integer")
                .min(1, "Page can be minimum 1"),
        ),

    limit: z
        .string({
            error: prepareZodErrors(
                "Limit is required",
                "Limit must be a number",
            ),
        })
        .default("10")
        .transform((val) => Number(val))
        .pipe(
            z
                .number({
                    error: prepareZodErrors(
                        "Limit is required",
                        "Limit must be a number",
                    ),
                })
                .int("Limit must be a positive integer")
                .min(10, "Limit can be minimum 10")
                .max(30, "Limit can be maximum 30"),
        ),

    sort: z
        .string({
            error: prepareZodErrors(
                "Sort is required",
                "Sort must be a either 1 or -1",
            ),
        })
        .transform((val) => Number(val))
        .pipe(
            z.union(
                [z.literal(1), z.literal(-1)],
                "Sort must be either 1 or -1",
            ),
        )
        .optional(),
});
