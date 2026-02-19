const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var mySchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    contentType: { type: String },
    platform: { type: String },
    from: { type: String },
    data: { type: Object },
}, { timestamps: true });
const creditUsage = mongoose.models['credit_usage'] || mongoose.model('credit_usage', mySchema);
module.exports = creditUsage;
