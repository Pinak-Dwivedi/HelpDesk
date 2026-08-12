import mongoose from "mongoose";
import UserModel from "./User.model";
import TicketStatus from "../constants/TicketStatus.constant";
import TicketStatusType from "../types/TicketStatus.type";

export type TicketSchemaType = {
    title: string;
    description: string;
    status: TicketStatusType;
    createdBy: mongoose.Types.ObjectId;
    assignedTo?: mongoose.Types.ObjectId;
};

const ticketSchema = new mongoose.Schema<TicketSchemaType>(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: Object.values(TicketStatus),
            default: TicketStatus.OPEN,
        },
        createdBy: {
            type: mongoose.Types.ObjectId,
            ref: UserModel,
            required: true,
        },
        assignedTo: {
            type: mongoose.Types.ObjectId,
            ref: UserModel,
        },
    },
    { timestamps: true },
);

const TicketModel = mongoose.model<TicketSchemaType>("Tickets", ticketSchema);

export default TicketModel;
