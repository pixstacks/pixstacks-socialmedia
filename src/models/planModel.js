


const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const planSchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    name: { type: String },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'plans' },
    id: { type: String },
    razorpayid: { type: String },
    stripeid: { type: String },
    paypalid: { type: String },
    paypalproduct_id: { type: String },
    stripeproduct_id: { type: String },
    status: { type: Boolean, default: false },
    isActive: { type: Boolean, default: false },
    usage_type: { type: String },
    price: { type: Number },
    priceInRupees: { type: Number },
    highlight: { type: Boolean, default: false },
    description: { type: String },
    access: {
        type: Object, default: {
            ai_text_generate: false,
            editor_access: false,
            ai_image_generate: false,
        }
    },
    total_post: { type: Number },
    total_design: { type: Number },
    total_integration: { type: Number },
    total_credit: { type: Number },
    interval: { type: Number, default: 1 },
    interval_unit: { type: String, default: "month" },
    type: { type: String, default: "free" },
    post_type: { type: String, default: "multiple" },
    trial_period: { type: Number },
    isStripe: { type: Boolean, default: false },
    isRazorpay: { type: Boolean, default: false },
    isPayPal: { type: Boolean, default: false },
}, {
    timestamps: true
});

const planModel = mongoose.models.plans || mongoose.model('plans', planSchema);

module.exports = planModel;
