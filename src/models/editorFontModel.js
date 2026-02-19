import mongoose from "mongoose";

const EditorFontSchema = new mongoose.Schema({
    ef_id: Number,
    font_type: { type: String, enum: ["google", "custom"], default: "google" },
    family: String,
    variants: [String],
    subsets: [String],
    ttf_files: Object,
    image_files: Object,
    category: String,
    isCreated: Date,
    status: Number,
});

// Fix OverwriteModelError
const editorFontModel = mongoose.models.editorfont || mongoose.model("editorfont", EditorFontSchema);

export default editorFontModel;
