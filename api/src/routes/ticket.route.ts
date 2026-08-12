import express from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import UserRole from "../constants/UserRole.constant";
import ticketController from "../controllers/ticket.controller";

const router = express.Router();

router.get("/", authenticate, ticketController.getTickets);

router.get(
    "/analytics",
    authenticate,
    authorize(UserRole.ADMIN),
    ticketController.getTicketsAnalytics,
);

router.post("/", authenticate, ticketController.createTicket);

router.put(
    "/:id",
    authenticate,
    authorize(UserRole.MANAGER, UserRole.ADMIN),
    ticketController.updateTicket,
);

router.delete(
    "/:id",
    authenticate,
    authorize(UserRole.ADMIN),
    ticketController.deleteTicket,
);

export default router;
