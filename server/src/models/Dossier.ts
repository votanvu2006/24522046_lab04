import { Schema, model } from "mongoose";

const dossierSchema = new Schema(
  {
    playerId: {
      type: String,
      enum: ["himass", "tanvuu"],
      required: true,
      unique: true,
    },
    deadlineAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Dossier = model("Dossier", dossierSchema);