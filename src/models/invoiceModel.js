
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
var invoiceSchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    planDetails: { type: Object },
    name: { type: String },
    email: { type: String },
    price: { type: String },
    type: { type: String },
    paymentType: { type: String },
    transactionsDetails: { type: Object },
    transactionId: { type: String },
    subscription: { type: String },
}, { timestamps: true });

const invoiceModel = mongoose.models.invoice || mongoose.model('invoice', invoiceSchema);

module.exports = invoiceModel;