import tenantService from "../modules/tenant/services/tenant.service.js";


const verifyTenant = async (req, res, next) => {
    try {
    
        req.tenant = await tenantService.resolveTenant(req.headers["x-tenant-id"]);

        next();
    } catch (error) {
        next(error);
    }
};

export default verifyTenant;