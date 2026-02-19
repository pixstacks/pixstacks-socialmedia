import mongoose from "mongoose";

const EditorTextStyleSchema = new mongoose.Schema(
    {
        elementId: { type: String, unique: true, required: true }, // maps to frontend id
        data: { type: Object, default: {} },
        imageUrl: { type: String, required: true },
    },
    { timestamps: true }
);
const editorTextStyleModel =
    mongoose.models.editortextstyle ||
    mongoose.model("editortextstyle", EditorTextStyleSchema);

export default editorTextStyleModel;
