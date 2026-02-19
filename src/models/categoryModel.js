const mongoose = require('mongoose');

var categorySchema = new mongoose.Schema({
    title: { type: String },
    type: { type: String, default: "asset" },
    status: { type: Number, default: 1 },
}, {
    timestamps: true
});
const categoryModel = mongoose.models.category || mongoose.model('category', categorySchema);

module.exports = categoryModel;