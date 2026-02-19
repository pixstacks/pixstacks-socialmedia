const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var mySchema = new mongoose.Schema({
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    type: { type: String },
    data: { type: Object }
}, {
    timestamps: true
});
const notificationModel = mongoose.models['notifications'] || mongoose.model('notifications', mySchema);

module.exports = notificationModel;
