import verifyToken from "../../../middleware/verifyToken.js";
import tenantController from "../controller/tenant.contoller.js";
import verifyTenant from "../../../middleware/verifyTenant.js";
import express from "express"

const router = express.Router();

router.post( "/create-tenant", verifyToken, tenantController.createTenant );
router.patch( "/update-tenant", verifyToken, verifyTenant, tenantController.updateTenant );
router.patch( "/deactivate-tenant", verifyToken, verifyTenant, tenantController.deactivateTenant );
export default router;