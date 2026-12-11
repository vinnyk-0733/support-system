import mongoose from "mongoose";
import ApiError from "../../../utils/ApiError.js";
import TenantMembership from "../../membership/model/tenantTeamMember.js";
import Tenant from "../model/tenant.js";

class tenantService {

    static async resolveTenant(tenantId) {

        if (!tenantId) {
            throw ApiError.badRequest("Tenant ID is required");
        }

        if (!mongoose.Types.ObjectId.isValid(tenantId)) {
            throw ApiError.badRequest("Invalid tenant ID");
        }

        const tenant = await Tenant.findOne({
            _id: tenantId,
            status: "active"
        });

        if (!tenant) {
            throw ApiError.notFound(
                "Tenant not found or tenant is inactive"
            );
        }

        return tenant;
    }
    
    static async createTenant(tenantData, userId) {
        const { name } = tenantData;

        // Validate tenant name
        if (typeof name !== "string" || !name.trim()) {
            throw ApiError.unprocessableEntity(
                "Tenant validation failed",
                [{
                    field: "name",
                    message: "Organization name is required"
                }]
            );
        }

        const normalizedName = name.trim();

        // Generate slug
        const slug = normalizedName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        if (!slug) {
            throw ApiError.unprocessableEntity(
                "Tenant validation failed",
                [{
                    field: "name",
                    message: "Organization name cannot generate a valid slug"
                }]
            );
        }
        const tenant = await Tenant.create({
            name: normalizedName,
            slug
        });

        const result = {
            tenant: {
                id: tenant._id,
                name: tenant.name,
                slug: tenant.slug,
                status: tenant.status,
                createdAt: tenant.createdAt
            },
        };

        return result;

    }

    static async updateTenant(tenantId, tenantData) {
        const { name } = tenantData;

        // Validate tenant name
        if (typeof name !== "string" || !name.trim()) {
            throw ApiError.unprocessableEntity(
                "Tenant validation failed",
                [{
                    field: "name",
                    message: "Organization name is required"
                }]
            );
        }

        const normalizedName = name.trim();

        // Generate slug
        const slug = normalizedName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        if (!slug) {
            throw ApiError.unprocessableEntity(
                "Tenant validation failed",
                [{
                    field: "name",
                    message: "Invalid organization name"
                }]
            );
        }

        // Find tenant
        const tenant = await Tenant.findById(tenantId);

        if (!tenant) {
            throw ApiError.notFound("Tenant not found");
        }

        // Check duplicate slug, excluding current tenant
        const existingTenant = await Tenant.findOne({
            slug,
            _id: { $ne: tenantId }
        });

        if (existingTenant) {
            throw ApiError.conflict(
                "Organization name is already registered"
            );
        }

        // Update tenant
        tenant.name = normalizedName;
        tenant.slug = slug;

        await tenant.save();

        return {
            id: tenant._id,
            name: tenant.name,
            slug: tenant.slug,
            status: tenant.status,
            updatedAt: tenant.updatedAt
        };
    }

    static async deactivateTenant(tenantId) {

        // Find tenant
        const tenant = await Tenant.findById(tenantId);

        if (!tenant) {
            throw ApiError.notFound("Tenant not found");
        }

        // Check current status
        if (tenant.status === "suspended") {
            throw ApiError.badRequest("Tenant is already suspended");
        }

        // Deactivate tenant
        tenant.status = "suspended";

        await tenant.save();

        return {
            id: tenant._id,
            name: tenant.name,
            slug: tenant.slug,
            status: tenant.status,
            updatedAt: tenant.updatedAt
        };
    }
}

export default tenantService;