import { z } from "zod";
import prepareZodErrors from "../prepareZodErrors";
import { MONGO_OBJECT_ID, paginationSchema } from "./global.validation";
import TicketStatus from "../../constants/TicketStatus.constant";

export const getTicketsValidationSchema = paginationSchema.extend({
    status: z
        .enum(Object.values(TicketStatus), {
            error: `Status must be one of: ${Object.values(TicketStatus).join(", ")}.`,
        })
        .optional(),

    q: z
        .string({
            error: prepareZodErrors(
                "Search Query is required",
                "Search Query must be string",
            ),
        })
        .trim()
        .min(1, "Search query must be minimum 1 character")
        .max(150, "Search query can be maximum 150 characters")
        .optional(),
});

export const createTicketValidationSchema = z.object({
    title: z
        .string({
            error: prepareZodErrors(
                "Title is required",
                "Title must be string",
            ),
        })
        .trim()
        .min(5, "Title must be minimum 5 character")
        .max(150, "Title can be maximum 150 characters"),

    description: z
        .string({
            error: prepareZodErrors(
                "Description is required",
                "Description must be string",
            ),
        })
        .trim()
        .min(10, "Description must be minimum 10 character")
        .max(500, "Description can be maximum 500 characters"),

    assignedToId: z
        .string({
            error: prepareZodErrors(
                "Assigned-To id is required",
                "Assigned-To id must be a string",
            ),
        })
        .trim()
        .regex(
            MONGO_OBJECT_ID.regex,
            MONGO_OBJECT_ID.message + "assigned-to id.",
        )
        .optional(),
});

export const updateTicketValidationSchema = {
    params: z.object({
        id: z
            .string({
                error: prepareZodErrors(
                    "Ticket id is required",
                    "Ticket id must be string",
                ),
            })
            .trim()
            .regex(
                MONGO_OBJECT_ID.regex,
                MONGO_OBJECT_ID.message + "ticket id",
            ),
    }),

    body: z.object({
        title: z
            .string({
                error: prepareZodErrors(
                    "Title is required",
                    "Title must be string",
                ),
            })
            .trim()
            .min(5, "Title must be minimum 5 character")
            .max(150, "Title can be maximum 150 characters"),

        description: z
            .string({
                error: prepareZodErrors(
                    "Description is required",
                    "Description must be string",
                ),
            })
            .trim()
            .min(10, "Description must be minimum 10 character")
            .max(500, "Description can be maximum 500 characters"),

        status: z.enum(Object.values(TicketStatus), {
            error: `Status must be one of: ${Object.values(TicketStatus).join(", ")}.`,
        }),

        assignedToId: z
            .string({
                error: prepareZodErrors(
                    "Assigned To ID is required",
                    "Assigned To ID must be a string",
                ),
            })
            .trim()
            .regex(
                MONGO_OBJECT_ID.regex,
                MONGO_OBJECT_ID.message + "assigned To Id.",
            )
            .optional(),
    }),
};

export const deleteTicketValidationSchema = z.object({
    id: z
        .string({
            error: prepareZodErrors(
                "Ticket id is required",
                "Ticket id must be string",
            ),
        })
        .trim()
        .regex(MONGO_OBJECT_ID.regex, MONGO_OBJECT_ID.message + "ticket id"),
});
