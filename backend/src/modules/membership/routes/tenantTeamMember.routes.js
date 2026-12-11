import verifyTenant from "../../../middleware/verifyTenant.js";
import verifyTenantTeamMember from "../../../middleware/verifyTenantTeamMembership.js";
import verifyToken from "../../../middleware/verifyToken.js";
import tenantTeamMemberController from "../controller/tenantTeamMember.controller.js";
import express from "express"

const router = express.Router();

router.use(verifyToken, verifyTenant);

router.post( "/create", tenantTeamMemberController.createTenantTeamMember );

router.patch( "/:memberId", tenantTeamMemberController.updateTenantTeamMember );

router.patch( "/:memberId/deactivate", tenantTeamMemberController.deactivateTenantTeamMember );

export default router;