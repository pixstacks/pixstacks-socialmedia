const mongoose = require('mongoose');

const errorLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Types.ObjectId, ref: "users" },
    source: { type: String },
    error: { type: String },
    meta: { type: Object },
    data: { type: Object },
}, {
    timestamps: true
})

const errorLogModel = mongoose.models.errorLogModel || mongoose.model('error_log', errorLogSchema);

module.exports = errorLogModel;