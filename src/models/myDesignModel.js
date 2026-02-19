const mongoose = require('mongoose');
var mySchema = new mongoose.Schema({
    userId: { type: mongoose.Types.ObjectId, ref: "users" },
    title: { type: String },
    templateId: { type: mongoose.Types.ObjectId, ref: "image_templates" },
    dimension: { type: Object },
    orientation: { type: String },
    isProcessing: { type: Boolean },
    files: { type: Object },
    imageData: { type: Object },
    isTrash: { type: Date },
}, {
    timestamps: true
})
const myDesignModel = mongoose.models.my_designs || mongoose.model('my_designs', mySchema);

module.exports = myDesignModel;