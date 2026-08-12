import mongoose from "mongoose";
import { UserSchemaType } from "./models/User.model.ts";

declare global {
    namespace Express {
        interface Request {
            user?: UserSchemaType & {
                _id: mongoose.Types.ObjectId;
                id: string;
            };
        }
    }
}
