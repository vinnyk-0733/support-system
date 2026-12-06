import express from "express";
import AuthController from "../controller/auth.controller.js";
import verifyToken from "../../../middleware/verifyToken.js";


const router = express.Router();

router.post("/register", AuthController.register);

router.post("/login", AuthController.login);

router.get("/me", verifyToken, AuthController.me);

export default router;