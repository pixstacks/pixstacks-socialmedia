const mongoose = require("mongoose");
const Schema = mongoose.Schema;


let predefinedsSchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'users' },
    title: { type: String },
    description: { type: String },
    role: { type: String, default: 'User' },
    status: { type: Boolean, default: false },

}, {
    timestamps: true
})

module.exports = mongoose.models.PredefinedModel || mongoose.model('PredefinedModel', predefinedsSchema);