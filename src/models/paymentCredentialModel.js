



const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const paymentSchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    type: { type: String },
    client_id: { type: String },
    secret_key: { type: String },
    status: { type: String, default: "inactive" },
    email: { type: String },
    payEnable: { type: Boolean },
    mode: { type: Boolean },

}, {
    timestamps: true
});
const paymentCredentialModel = mongoose.models.payment_credentials || mongoose.model('payment_credentials', paymentSchema);
module.exports = paymentCredentialModel;
