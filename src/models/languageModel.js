const mongoose = require("mongoose");

const languageSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      unique: true,
    },
    language: {
      type: String,
    },
    code: {
      type: String,
      unique: true,
    },
    flag: {
      type: String,
    },
    status: {
      type: Boolean,
      default: false,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    words: {},
  },
  { timestamps: true }
);

const LanguageModel =
  mongoose.models.languages || mongoose.model("languages", languageSchema);

module.exports = LanguageModel;
