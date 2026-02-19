import mongoose from "mongoose";

const planProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },

    stripe: {
        isActive: { type: Boolean, default: false },
        productId: { type: String, default: null },
    },

    paypal: {
        isActive: { type: Boolean, default: false },
        productId: { type: String, default: null },
    },

    razorpay: {
        isActive: { type: Boolean, default: false },
        productId: { type: String, default: null },
    },

}, { timestamps: true });

const planProductModel =
    mongoose.models.planProduct ||
    mongoose.model("planProduct", planProductSchema);

export default planProductModel;
