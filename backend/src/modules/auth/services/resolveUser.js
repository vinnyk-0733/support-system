import mongoose from "mongoose";
import ApiError from "../../../utils/ApiError.js";
import { verifyToken } from "../../../utils/generateVerifyToken.js";
import User from "../model/user.model.js";

class resolveUser {
    // RESOLVE USER
    static async resolve(token) {

        if (!token) {
            throw ApiError.unauthorized("Missing authentication token");
        }

        let decoded;

        try {
            decoded = verifyToken(token)
        } catch (error) {

            if (error.name === "TokenExpiredError") {
                throw ApiError.unauthorized("Token has expired");
            }

            throw ApiError.unauthorized("Invalid token");
        }

        const { userId } = decoded;

        // Validate MongoDB ObjectId
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            throw ApiError.unauthorized("Invalid token payload");
        }

        // Check user existence
        const user = await User.findById(userId).select("name email");

        if (!user) {
            throw ApiError.unauthorized("User no longer exists");
        }

        return {
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email
            },

            expiresAt: decoded.exp
                ? new Date(decoded.exp * 1000)
                : null
        };
    }
}

export default resolveUser