const mongoose = require('mongoose');
var mySchema = new mongoose.Schema({
    categoryId: { type: mongoose.Types.ObjectId, ref: "category" },
    title: { type: String },
    dimension: { type: Object },
    orientation: { type: String },
    isProcessing: { type: Boolean },
    files: { type: Object },
    imageData: { type: Object },
    isTrash: { type: Date },
    tags: { type: Array },
    status: { type: Number, default: 1 },
    isTrending: { type: Boolean },
    isFeatured: { type: Boolean },
}, {
    timestamps: true
})
const templateModel = mongoose.models.templates || mongoose.model('templates', mySchema);

module.exports = templateModel;