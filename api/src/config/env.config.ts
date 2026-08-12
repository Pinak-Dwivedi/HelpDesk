import dotenv from "dotenv";
dotenv.config();
import type { Secret, SignOptions } from "jsonwebtoken";

const nodeEnv = process.env.NODE_ENV as "DEV" | "PROD";

const envConfig = {
    nodeEnv,
    port: process.env.PORT,
    jwtSecret: process.env.JWT_SECRET as Secret,
    jwtExpiry: (process.env.JWT_EXPIRY as SignOptions["expiresIn"]) ?? "7d",

    dbURI:
        (nodeEnv === "DEV"
            ? process.env.DEV_DB_URI
            : process.env.PROD_DB_URI) ?? "",
};

export default envConfig;
