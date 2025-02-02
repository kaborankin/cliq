import mongoose from "mongoose";

const CustomDescriptionSchema = new mongoose.Schema({
  product_id: { type: String, required: true, unique: true },
  custom_description: { type: String, required: false },
});

export default mongoose.models.CustomDescription ||
  mongoose.model("CustomDescription", CustomDescriptionSchema);
