import tenantTeamMemberService from "../services/tenantTeamMember.service.js";

class tenantTeamMemberController {
    static async createTenantTeamMember(req, res, next) {
        try {
            const result = await tenantTeamMemberService.createTenantTeamMember(
                req.tenant._id,
                req.body
            );

            return res.status(201).json({
                success: true,
                message: "Team member added successfully",
                data: { membership: result }
            });
        } catch (error) {
            next(error);
        }
    }

    static async updateTenantTeamMember(req, res, next) {
        try {
            const result = await tenantTeamMemberService.updateTenantTeamMember(
                req.params.memberId,
                req.tenant._id,
                req.body
            );

            return res.status(200).json({
                success: true,
                message: "Team member updated successfully",
                data: { membership: result }
            });
        } catch (error) {
            next(error);
        }
    }

    static async deactivateTenantTeamMember(req, res, next) {
        try {
            const result = await tenantTeamMemberService.deactivateTenantTeamMember(
                req.params.memberId,
                req.tenant._id
            );

            return res.status(200).json({
                success: true,
                message: "Team member deactivated successfully",
                data: { membership: result }
            });
        } catch (error) {
            next(error);
        }
    }
}

export default tenantTeamMemberController;