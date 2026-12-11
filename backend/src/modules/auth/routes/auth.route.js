import express from "express";
import AuthController from "../controller/auth.controller.js";
import verifyToken from "../../../middleware/verifyToken.js";
import verifyTenant from '../../../middleware/verifyTenant.js';
import verifyTenantTeamMember from "../../../middleware/verifyTenantTeamMembership.js";


const router = express.Router();

router.post("/register", AuthController.register);

router.post("/login", AuthController.login);

router.get("/me", verifyToken, verifyTenant, verifyTenantTeamMember, AuthController.me);

export default router;