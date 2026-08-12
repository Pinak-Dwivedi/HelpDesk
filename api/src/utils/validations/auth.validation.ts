import { z } from "zod";
import prepareZodErrors from "../prepareZodErrors";
import { PASSWORD } from "./global.validation";
import UserRole from "../../constants/UserRole.constant";

export const createUserValidationSchema = z.object({
    name: z
        .string({
            error: prepareZodErrors("Name is required", "Name must be string"),
        })
        .trim()
        .min(3, "Name must be minimum 3 character")
        .max(100, "Name can be maximum 100 characters"),

    email: z.email("Enter a valid email"),

    password: z
        .string({
            error: prepareZodErrors(
                "Password is required",
                "Password must be string",
            ),
        })
        .trim()
        .regex(PASSWORD.regex, PASSWORD.message),

    role: z.enum([UserRole.MANAGER, UserRole.EMPLOYEE], {
        error: `Role must be one of: ${UserRole.MANAGER}, ${UserRole.EMPLOYEE}.`,
    }),
});

export const loginValidationSchema = z.object({
    email: z.email("Enter a valid email"),

    role: z.enum(Object.values(UserRole), {
        error: `Role must be one of: ${Object.values(UserRole).join(", ")}.`,
    }),

    password: z
        .string({
            error: prepareZodErrors(
                "Password is required",
                "Password must be string",
            ),
        })
        .trim()
        .regex(PASSWORD.regex, PASSWORD.message),
});
