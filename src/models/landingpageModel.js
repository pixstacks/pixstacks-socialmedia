const mongoose = require('mongoose');


const landingPageSchema = new mongoose.Schema({

    seosetting: { type: Object },
    sitesetting: { type: Object },
    homesetting: { type: Object },
    footersetting: { type: Object },
    copyrightsetting: { type: Object },
    googleanalyticssetting: { type: Object },

}, {
    timestamps: true
});

const landingpageModel = mongoose.models.landingpage || mongoose.model('landingpage', landingPageSchema);

module.exports = landingpageModel;