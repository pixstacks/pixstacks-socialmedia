const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const postSchema = new mongoose.Schema({
  title: { type: String },
  text: { type: String },
  url: { type: String },
  scheduleDate: { type: Date, index: true },
  status: {
    type: String,
    enum: ['pending', 'Success', 'failed', 'scheduled', 'processing', 'initilized'],
    default: 'initilized',
    index: true
  },
  userId: { type: Schema.Types.ObjectId, ref: 'users' },
  integrations: { type: Object },
  socialMediaAccounts: { type: Array },
  timeZone: { type: Object },
  postDate: { type: Date },
  type: { type: String },
  thumb: { type: String },
  mediaType: { type: String },
  others: { type: Schema.Types.Mixed },
  successPlatform: { type: Array, default: [], index: true },
  postResponse: { type: Schema.Types.Mixed },
}, {
  timestamps: true
});
postSchema.index({ scheduleDate: 1, status: 1, type: 1 });
module.exports = mongoose.models.Post || mongoose.model('Post', postSchema);
