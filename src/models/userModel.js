const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  name: { type: String },
  role: { type: String, default: 'User' }, // 1 for admin, 2 for user
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function (v) {
        return /\S+@\S+\.\S+/.test(v);
      },
      message: props => `${props.value} is not a valid email address!`
    }
  },
  mobile: {
    type: String,
    validate: {
      validator: function (v) {
        return /^[0-9]{10}$/.test(v);
      },
      message: props => `${props.value} is not a valid mobile number!`
    }
  },
  country: { type: String },
  password: { type: String, required: true },
  profile_image: { type: String, default: null },
  status: { type: Number, default: 0 },
  loginfirst: { type: Boolean, default: true },
  resetPasswordToken: String,
  verifyOTP: String,
  timezone: { type: Object },
  from: { type: String, default: "signup" },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'plans' },
  planDetails: { type: Object },
  balance: { type: Object },
  subscription: { type: String },
  subscriptionStatus: { type: String, default: "Pending" },
  isfirstWebhook: { type: Boolean },
}, {
  timestamps: true
});

module.exports = mongoose.models["users"] || mongoose.model("users", userSchema);