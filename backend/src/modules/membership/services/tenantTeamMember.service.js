import mongoose from "mongoose";
import ApiError from "../../../utils/ApiError.js";
import User from "../../auth/model/user.model.js";
import TenantTeamMember from "../model/tenantTeamMember.js";


class tenantTeamMemberService {
    static resolveTenantTeamMember = async (userId, tenantId) => {
        try {
            if (userId === undefined || userId === null || !userId) {
                throw ApiError.unauthorized("Authentication required");
            }

            if (tenantId === undefined || tenantId === null || !tenantId) {
                throw ApiError.badRequest("Tenant context is missing");
            }

            // Find active membership
            const membership = await TenantTeamMember.findOne({
                tenantId,
                userId,
                status: "active"
            });

            if (!membership) {
                throw ApiError.forbidden(
                    "You are not an active member of this tenant"
                );
            }

            return membership;
        } catch (error) {
            throw ApiError.internalServerError("Error resolving tenant membership");
        }
    }

    static async createTenantTeamMember(tenantId, memberData) {
        const { userId } = memberData;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            throw ApiError.badRequest("Valid user ID is required");
        }

        // Check whether user exists
        const user = await User.findById(userId);

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Check existing membership
        const existingMembership = await TenantTeamMember.findOne({
            tenantId,
            userId
        });

        if (existingMembership) {
            throw ApiError.conflict(
                "User is already a member of this tenant"
            );
        }

        const membership = await TenantTeamMember.create({
            tenantId,
            userId
        });

        return membership;
    }

    static async updateTenantTeamMember(memberId, tenantId, memberData) {
        const { userId } = memberData;

        // Validate user ID
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            throw ApiError.badRequest("Valid user ID is required");
        }

        // Find existing membership
        const membership = await TenantTeamMember.findOne({
            userId: memberId,
            tenantId
        });

        if (!membership) {
            throw ApiError.notFound("Tenant membership not found");
        }

        // Check whether the new user exists
        const user = await User.findById(userId);

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Prevent assigning the same user again
        if (membership.userId.toString() === userId) {
            throw ApiError.badRequest(
                "This user is already assigned to this membership"
            );
        }

        // Check whether the new user already belongs to this tenant
        const existingMembership = await TenantTeamMember.findOne({
            tenantId,
            userId
        });

        if (existingMembership) {
            throw ApiError.conflict(
                "User is already a member of this tenant"
            );
        }

        // Update user
        membership.userId = userId;

        await membership.save();

        return membership;
    }

    static async deactivateTenantTeamMember(memberId, tenantId) {
        const membership = await TenantTeamMember.findOne({
            _id: memberId,
            tenantId
        });

        if (!membership) {
            throw ApiError.notFound("Tenant membership not found");
        }

        if (membership.status === "inactive") {
            throw ApiError.badRequest(
                "Tenant membership is already inactive"
            );
        }

        membership.status = "inactive";

        await membership.save();

        return membership;
    }
}

export default tenantTeamMemberService;