const mongoose = require('mongoose');


const productShema = new mongoose.Schema({
    id: { type: String },
    name: { type: String },
    description: { type: String },
    type: { type: String },

}, {
    timestamps: true
})

// const ProductModel = mongoose.model('Product', productShema);
const ProductModel = mongoose.models.product || mongoose.model('product', productShema);

module.exports = ProductModel;