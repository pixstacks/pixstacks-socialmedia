const mongoose = require("mongoose");

const subscribersSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    paymentType: { type: String },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'plans' },
}, {
    timestamps: true
});

module.exports = mongoose.models["subscribers"] || mongoose.model("subscribers", subscribersSchema);
