import express from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import authController from "../controllers/auth.controller";
import UserRole from "../constants/UserRole.constant";

const router = express.Router();

router.get("/me", authenticate, authController.auth);

router.post(
    "/",
    authenticate,
    authorize(UserRole.ADMIN),
    authController.createUser,
);

router.post("/login", authController.login);

export default router;
