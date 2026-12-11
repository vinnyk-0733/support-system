import dotenv from "dotenv"
import express from "express"
import { connectDB } from "./config/db.js";
import ApiError from "./utils/ApiError.js";
import authRoute from './modules/auth/routes/auth.route.js';
import tenantRoute from './modules/tenant/routes/tenant.route.js';
import tenantTeamMemberRoutes from './modules/membership/routes/tenantTeamMember.routes.js';

import mongoose from "mongoose";
dotenv.config()



const app = express();
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Support Ticket API is running"
    });
});

app.use("/api/auth", authRoute)
app.use("/api/tenant",tenantRoute)
app.use("/api/tenant/team-members", tenantTeamMemberRoutes)

app.use((req, res, next) => {
    next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});


// ================= GLOBAL ERROR HANDLER =================

app.use((err, req, res, next) => {

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let errors = [];

    // API Error
    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
        errors = err.errors;
    }

    // Mongoose Validation Error
    else if (err instanceof mongoose.Error.ValidationError) {

        statusCode = 422;
        message = "Validation Failed";

        errors = Object.values(err.errors).map(error => ({
            field: error.path,
            message: error.message
        }));
    }

    // MongoDB Duplicate Key Error
    else if (err.code === 11000) {

        statusCode = 409;
        message = "Duplicate Field Value";

        errors = Object.keys(err.keyValue || {}).map(field => ({
            field,
            message: `${field} already exists`
        }));
    }

    // Mongoose Cast Error
    else if (err instanceof mongoose.Error.CastError) {

        statusCode = 400;
        message = "Invalid Data Format";

        errors = [{
            field: err.path,
            message: `Invalid value for ${err.path}`
        }];
    }

    // Unexpected Error
    else {
        statusCode = 500;
        message = "Internal Server Error";

        if (process.env.NODE_ENV === "development") {
            errors = [{
                message: err.message,
                stack: err.stack
            }];
        }

        console.error(err);
    }

    res.status(statusCode).json({
        success: false,
        message,
        errors
    });
});


// Start server
const startServer = async () => {
    try {

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();