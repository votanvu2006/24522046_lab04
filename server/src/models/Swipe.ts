import { Schema, model } from "mongoose";

const swipeSchema = new Schema(
  {
    profileId: {
      type: Schema.Types.ObjectId,
      ref: "Profile",
      required: true,
    },
    direction: {
      type: String,
      enum: ["left", "right", "up"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Swipe = model("Swipe", swipeSchema);