const mongoose = require('mongoose');
const socialAccountSchema = new mongoose.Schema({
    type: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
    name: { type: String },
    data: { type: Object },
    analytics: { type: Object, default: {} },
    lastRefresh: { type: Date, default: Date(Date.now() - 20 * 60 * 1000) },
    status: { type: Number, default: 1 },
    updateDate: { type: Date },
    expireDate: { type: Date },
    reconnectErr: { type: String },
}, { timestamps: true });
const socialAccount = mongoose.models.social_accounts || mongoose.model('social_accounts', socialAccountSchema);
module.exports = socialAccount;