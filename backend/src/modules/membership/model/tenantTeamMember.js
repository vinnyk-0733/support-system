import mongoose from "mongoose";

const tenantMembershipSchema = new mongoose.Schema(
    {
        tenantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tenant",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        },

        joinedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate membership for the same user in the same tenant.
tenantMembershipSchema.index(
    { tenantId: 1, userId: 1 },
    { unique: true }
);

// Find all tenant memberships belonging to a user.
tenantMembershipSchema.index({ userId: 1 });

const TenantTeamMember = mongoose.model(
    "TenantMembership",
    tenantMembershipSchema
);

export default TenantTeamMember;