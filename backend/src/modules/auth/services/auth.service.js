import bcrypt from "bcryptjs";
import User from "../model/user.model.js";
import mongoose from "mongoose";
import ApiError from "../../../utils/ApiError.js";
import { signToken } from "../../../utils/generateVerifyToken.js";
import Tenant from "../../tenant/model/tenant.js";
import TenantMembership from "../../membership/model/tenantTeamMember.js";



class AuthService {

    // REGISTER
    static async register(userData) {
        const { name, email, phoneNumber, password, tenantName } = userData;

        const errors = [];

        // Name validation
        if (typeof name !== "string" || !name.trim()) {
            errors.push({
                field: "name",
                message: "Name is required"
            });
        }

        // Email validation
        if (typeof email !== "string" || !email.trim()) {
            errors.push({
                field: "email",
                message: "Email is required"
            });
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            errors.push({
                field: "email",
                message: "Please provide a valid email"
            });
        }

        // Phone validation
        if (typeof phoneNumber !== "string" || !phoneNumber.trim()) {
            errors.push({
                field: "phoneNumber",
                message: "Phone number is required"
            });
        }

        // Password validation
        if (typeof password !== "string" || !password) {
            errors.push({
                field: "password",
                message: "Password is required"
            });
        } else if (password.length < 8) {
            errors.push({
                field: "password",
                message: "Password must be at least 8 characters"
            });
        }

        // Return validation errors
        if (errors.length > 0) {
            throw ApiError.unprocessableEntity(
                "Registration validation failed",
                errors
            );
        }

        if (typeof tenantName !== "string" || !tenantName.trim()) {
            errors.push({
                field: "tenantName",
                message: "Organization name is required"
            });
        }

        const normalizedTenantName = tenantName.trim();

        const tenantSlug = normalizedTenantName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhoneNumber = phoneNumber.trim();

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail,
            phoneNumber: normalizedPhoneNumber
        });

        if (existingUser) {
            throw ApiError.conflict("Email already registered");
        }

        // Hash password during registration only
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const session = await mongoose.startSession();

        let result;

        try {
            await session.withTransaction(async () => {

                const user = await User.create([{
                    name: name.trim(),
                    email: normalizedEmail,
                    phoneNumber: phoneNumber.trim(),
                    password: hashedPassword
                }], { session });

                const tenant = await Tenant.create([{
                    name: normalizedTenantName,
                    slug: tenantSlug
                }], { session });

                const membership = await TenantMembership.create([{
                    tenantId: tenant[0]._id,
                    userId: user[0]._id
                }], { session });

                result = {
                    user: {
                        id: user[0]._id,
                        name: user[0].name,
                        email: user[0].email,
                        phoneNumber: user[0].phoneNumber,
                        createdAt: user[0].createdAt
                    },
                    tenant: {
                        id: tenant[0]._id,
                        name: tenant[0].name,
                        slug: tenant[0].slug,
                        status: tenant[0].status
                    },
                    membership: {
                        id: membership[0]._id,
                        tenantId: membership[0].tenantId,
                        userId: membership[0].userId,
                        status: membership[0].status
                    }
                };
            });

            return result;

        } finally {
            await session.endSession();
        }
    }
    
    // LOGIN
    static async login(loginData) {
        const { email, password } = loginData;

        const errors = [];

        // Email validation
        if (typeof email !== "string" || !email.trim()) {
            errors.push({
                field: "email",
                message: "Email is required"
            });
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            errors.push({
                field: "email",
                message: "Please provide a valid email"
            });
        }

        // Password validation
        if (typeof password !== "string" || !password) {
            errors.push({
                field: "password",
                message: "Password is required"
            });
        }

        if (errors.length > 0) {
            throw ApiError.unprocessableEntity(
                "Login validation failed",
                errors
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user with password
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            throw ApiError.unauthorized("Invalid email or password");
        }

        // Compare password
        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordMatch) {
            throw ApiError.unauthorized("Invalid email or password");
        }

        // Generate JWT
        const token = signToken(user);

        return {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber
            },
            token
        };
    }
}

export default AuthService;