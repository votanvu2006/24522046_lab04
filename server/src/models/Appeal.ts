import { Schema, model } from "mongoose";

const appealSchema = new Schema(
  {
    playerId: {
      type: String,
      enum: ["himass", "tanvuu"],
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      maxlength: 254,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },
    evidenceUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2048,
    },
    status: {
      type: String,
      enum: ["submitted"],
      default: "submitted",
    },
  },
  {
    timestamps: true,
  },
);

export const Appeal = model("Appeal", appealSchema);