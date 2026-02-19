const mongoose = require('mongoose');

var formSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String },
    subject: { type: String },
    message: { type: String },
}, {
    timestamps: true
});
const formModel = mongoose.models.form || mongoose.model('form', formSchema);
module.exports = formModel;