const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var mySchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    categoryId: { type: Schema.Types.ObjectId, ref: "category" },
    title: { type: String },
    tag: { type: Array, default: [] },
    path: { type: String },
    type: { type: String },
    thumb: { type: String },
    status: { type: Number, default: 1 },
    source: { type: String },
    meta: { type: Object },
    platformType: { type: String },
}, {
    timestamps: true
});
module.exports = mongoose.models['user_media'] || mongoose.model('user_media', mySchema)
