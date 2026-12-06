import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.js";
import resolveUser from "../modules/auth/services/resolveUser.js";


const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw ApiError.unauthorized("Access token is required");
        }

        const token = authHeader.split(" ")[1];

        const {user, expireAt} = await resolveUser.resolve(token)

        req.user = user

        req.tokenExpireAt = expireAt
        
        return next()

    } catch (error) {
        if (error instanceof ApiError) {
            return next(error);
        }

        if (error.name === "TokenExpiredError") {
            return next(ApiError.unauthorized("Access token expired"));
        }

        if (error.name === "JsonWebTokenError") {
            return next(ApiError.unauthorized("Invalid access token"));
        }

        next(error);
    }
};

export default verifyToken;