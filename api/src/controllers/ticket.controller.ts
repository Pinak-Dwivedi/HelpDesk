import { Request, Response, NextFunction } from "express";
import asyncHandlerWrapper from "../utils/asyncHandlerWrapper";
import validate from "../utils/validate";
import {
    createTicketValidationSchema,
    deleteTicketValidationSchema,
    getTicketsValidationSchema,
    updateTicketValidationSchema,
} from "../utils/validations/ticket.validation";
import UserModel from "../models/User.model";
import CustomError from "../utils/CustomError";
import UserRole from "../constants/UserRole.constant";
import TicketModel from "../models/Ticket.model";
import sendResponse from "../utils/sendResponse";
import TicketStatus from "../constants/TicketStatus.constant";
import getISTDateTimeFromUTC from "../utils/getISTDateTimeFromUTC";

const ticketController = {
    getTickets: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const user = req.user;

            if (!user) return next(new CustomError("Unauthenticated!", 401));

            const { page, limit, status, q } = validate(
                getTicketsValidationSchema,
                req.query,
            );

            const filter: Record<string, any> = {};

            if (q) {
                filter.$or = [{ title: /q/i }, { description: /q/i }];
            }

            if (status) {
                filter.status = status;
            }

            if (user.role === UserRole.EMPLOYEE) {
                filter.$and = [
                    {
                        $or: [{ createdBy: user.id }, { assignedTo: user.id }],
                    },
                ];
            } else if (user.role === UserRole.MANAGER) {
                filter.$and = [
                    {
                        $or: [
                            { createdBy: user.id },
                            { assignedTo: user.id },
                            { assignedTo: null },
                            { assignedTo: { $exists: false } },
                        ],
                    },
                ];
            }

            const skip = (page - 1) * limit;

            const tickets = await TicketModel.aggregate([
                {
                    $match: filter,
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "createdBy",
                        foreignField: "_id",
                        as: "createdBy",
                    },
                },
                {
                    $unwind: {
                        path: "$createdBy",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "assignedTo",
                        foreignField: "_id",
                        as: "assignedTo",
                    },
                },
                {
                    $unwind: {
                        path: "$assignedTo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $project: {
                        id: "$_id",
                        _id: 0,
                        title: 1,
                        description: 1,
                        status: 1,
                        createdBy: {
                            id: "$createdBy._id",
                            name: "$createdBy.name",
                            role: "$createdBy.role",
                        },
                        assignedTo: {
                            id: "$assignedTo._id",
                            name: "$assignedTo.name",
                            role: "$assignedTo.role",
                        },
                        createdAt: 1,
                    },
                },
                {
                    $facet: {
                        data: [{ $skip: skip }, { $limit: limit }],
                        totalCount: [
                            {
                                $count: "count",
                            },
                        ],
                    },
                },
            ]);

            const ticketsData = tickets[0].data;
            const ticketsTotalCount = tickets[0].totalCount[0]?.count ?? 0;

            return sendResponse(res, 200, true, "Tickets retrieved!", {
                total: ticketsTotalCount,
                page,
                limit,
                tickets: ticketsData.map((data: any) => {
                    return {
                        ...data,
                        createdAt: getISTDateTimeFromUTC(data.createdAt)
                            .dateTime,
                    };
                }),
            });
        },
    ),

    getTicketsAnalytics: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const analytics = await TicketModel.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 },
                    },
                },
                {
                    $project: {
                        status: "$_id",
                        count: 1,
                        _id: 0,
                    },
                },
            ]);

            return sendResponse(
                res,
                200,
                true,
                "Tickets analytics retrieved!",
                analytics,
            );
        },
    ),

    createTicket: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const user = req.user;

            if (!user) return next(new CustomError("Unauthenticated!", 401));

            const result = validate(createTicketValidationSchema, req.body);

            // check if assignedTo user exists

            let assignUser: { id: string; name: string; role: string } | null =
                null;

            if (result.assignedToId) {
                const assignedToUser = await UserModel.findOne({
                    _id: result.assignedToId,
                });

                if (!assignedToUser)
                    return next(
                        new CustomError("Assign-to user not found!", 400),
                    );

                if (assignedToUser.role === UserRole.ADMIN)
                    return next(
                        new CustomError("Cannot assign ticket to ADMIN!", 400),
                    );

                if (
                    user.role === UserRole.EMPLOYEE &&
                    assignedToUser.role === UserRole.MANAGER
                )
                    return next(
                        new CustomError(
                            `${user.role} not allowed to assign ticket to ${assignedToUser.role}!`,
                            400,
                        ),
                    );

                assignUser = {
                    id: assignedToUser.id,
                    name: assignedToUser.name,
                    role: assignedToUser.role,
                };
            }

            const newTicket = await TicketModel.create({
                title: result.title,
                description: result.description,
                status: TicketStatus.OPEN,
                createdBy: user.id,
                assignedTo: result.assignedToId ?? undefined,
            });

            if (!newTicket)
                return next(new CustomError("Failed creating ticket!", 500));

            return sendResponse(res, 201, true, "Ticket created!", {
                id: newTicket.id,
                title: newTicket.title,
                description: newTicket.description,
                status: newTicket.status,
                createdBy: {
                    id: user.id,
                    name: user.name,
                    role: user.role,
                },
                assignedTo: assignUser ?? undefined,
            });
        },
    ),

    updateTicket: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const user = req.user;

            if (!user) return next(new CustomError("Unauthenticated!", 401));

            const { id } = validate(
                updateTicketValidationSchema.params,
                req.params,
            );
            const result = validate(
                updateTicketValidationSchema.body,
                req.body,
            );

            // check if ticket exists
            const ticket = await TicketModel.findOne({
                _id: id,
            }).populate("assignedTo");

            if (!ticket) return next(new CustomError("Ticket not found!", 404));

            // check if assignedTo user exists

            let assignUser: { id: string; name: string; role: string } | null =
                null;

            if (result.assignedToId) {
                const assignedToUser = await UserModel.findOne({
                    _id: result.assignedToId,
                });

                if (!assignedToUser)
                    return next(
                        new CustomError("Assign-to user not found!", 400),
                    );

                if (assignedToUser.role === UserRole.ADMIN)
                    return next(
                        new CustomError("Cannot assign ticket to ADMIN!", 400),
                    );

                assignUser = {
                    id: assignedToUser.id,
                    name: assignedToUser.name,
                    role: assignedToUser.role,
                };
            }

            const updateResult = await TicketModel.updateOne(
                {
                    _id: ticket.id,
                },
                {
                    $set: {
                        title: result.title,
                        description: result.description,
                        status: result.status,
                        assignedTo: assignUser?.id ?? null,
                    },
                },
            );

            if (!updateResult.acknowledged)
                return next(new CustomError("Failed updating ticket!", 500));

            return sendResponse(res, 200, true, "Ticket updated!", {
                id: ticket.id,
                title: result.title,
                description: result.description,
                status: result.status,
                createdBy: {
                    id: user.id,
                    name: user.name,
                    role: user.role,
                },
                assignedTo: assignUser ?? undefined,
            });
        },
    ),

    deleteTicket: asyncHandlerWrapper(
        async (req: Request, res: Response, next: NextFunction) => {
            const user = req.user;

            if (!user) return next(new CustomError("Unauthenticated!", 401));

            const { id } = validate(deleteTicketValidationSchema, req.params);

            const ticket = await TicketModel.findByIdAndDelete({
                _id: id,
            });

            if (!ticket) return next(new CustomError("Ticket not found!", 404));

            return sendResponse(res, 200, true, "Ticket deleted!", {
                id: ticket.id,
            });
        },
    ),
};

export default ticketController;
