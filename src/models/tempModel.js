const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var mySchema = new mongoose.Schema({
    data: { type: Object },
    key: { type: String, index: true }
}, { timestamps: true });

module.exports = mongoose.models['temp'] || mongoose.model('temp', mySchema)