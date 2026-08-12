import express from "express";
import cors from "cors";
import sendResponse from "./utils/sendResponse";
import errorHandler from "./middlewares/errorHandler.middleware";
import authRouter from "./routes/auth.route";
import ticketRouter from "./routes/ticket.route";
import "./config/db.config";

process.on("uncaughtException", (error) => {
    console.error(error.name, error.message);

    process.exit(1);
});

const app = express();

app.use(express.json({ limit: "15mb" }));
app.use(cors());

app.get("/", (req, res) => {
    return sendResponse(res, 200, true, "Welcome to HelpDesk server 🌐.");
});

app.use("/api/v1/auths", authRouter);
app.use("/api/v1/tickets", ticketRouter);

app.use((req, res) => {
    const message = `The requested resource '${req.originalUrl}' not found on the server! 🌐🔎`;

    return sendResponse(res, 404, false, message);
});

app.use(errorHandler);

export default app;
