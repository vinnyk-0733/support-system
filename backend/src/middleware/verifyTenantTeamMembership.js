import tenantTeamMemberService from "../modules/membership/services/tenantTeamMember.service.js";

const verifyTenantTeamMember = async (req, res, next) => {
    try {
        
        req.access = await tenantTeamMemberService.resolveTenantTeamMember(req.user.id, req.tenant._id);

        next();
    } catch (error) {
        next(error);
    }
};

export default verifyTenantTeamMember;