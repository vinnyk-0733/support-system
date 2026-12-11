import tenantService from "../services/tenant.service.js";

class tenantController {
    static async createTenant(req, res, next) {
        try {
            const result = await tenantService.createTenant(req.body, req.user.id);

            return res.status(201).json({
                success: true,
                message: "Tenant created successfully",
                data: result
            });
        } catch (error) {
            next(error);
        }
    }

    static async updateTenant(req, res, next) {
        try {
            const tenantId = req.tenant._id;

            if(!tenantId) {
                throw new Error("Tenant ID is required");
            }
            const result = await tenantService.updateTenant(
                tenantId,
                req.body
            );

            return res.status(200).json({
                success: true,
                message: "Tenant updated successfully",
                data: {
                    tenant: result
                }
            });
        } catch (error) {
            next(error);
        }
    }

    static async deactivateTenant(req, res, next) {
        try {
            const tenantId = req.tenant._id;

            if(!tenantId) {
                throw new Error("Tenant ID is required");
            }

            const result = await tenantService.deactivateTenant( tenantId );

            return res.status(200).json({
                success: true,
                message: "Tenant deactivated successfully",
                data: {
                    tenant: result
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

export default tenantController;