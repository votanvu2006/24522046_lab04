import { Router } from "express";
import { Dossier } from "../models/Dossier.js";
import { Appeal } from "../models/Appeal.js";

export const tribunalRouter = Router();

const APPEAL_WINDOW_MS = 24 * 60 * 60 * 1000;

function isPlayerId(value: unknown): value is "himass" | "tanvuu" {
  return value === "himass" || value === "tanvuu";
}

tribunalRouter.get("/dossiers/:playerID", async (req, res) => {
  const playerId = req.params.playerID;

  if (!isPlayerId(playerId)) {
    res.status(404).json({ error: "Dossier not found" });
    return;
  }

  try {
    const dossier = await Dossier.findOneAndUpdate(
      { playerId },
      {
        $setOnInsert: {
          playerId,
          deadlineAt: new Date(Date.now() + APPEAL_WINDOW_MS),
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    if (!dossier) {
      res.status(500).json({ error: "Unable to load dossier" });
      return;
    }

    const serverNow = Date.now();

    res.status(200).json({
      playerId: dossier.playerId,
      deadlineAt: dossier.deadlineAt.toISOString(),
      serverNow: new Date(serverNow).toISOString(),
      canAppeal: dossier.deadlineAt.getTime() > serverNow,
    });
  } catch (error: unknown) {
    console.error("Failed to load dossier:", error);

    res.status(500).json({
      error: "Unable to load dossier",
    });
  }
});

tribunalRouter.post("/appeals", async (req, res) => {
  const playerId: unknown = req.body?.playerId;
  const rawEmail: unknown = req.body?.email;
  const rawReason: unknown = req.body?.reason;
  const rawEvidenceUrl: unknown = req.body?.evidenceUrl;

  if (!isPlayerId(playerId)) {
    res.status(400).json({ error: "Invalid playerId" });
    return;
  }

  if (
    typeof rawEmail !== "string" ||
    typeof rawReason !== "string" ||
    (rawEvidenceUrl !== undefined && typeof rawEvidenceUrl !== "string")
  ) {
    res.status(400).json({
      error: "Invalid appeal fields",
    });
    return;
  }

  const email = rawEmail.trim();
  const reason = rawReason.trim();
  const evidenceUrl =
    typeof rawEvidenceUrl === "string" ? rawEvidenceUrl.trim() : "";

  const fieldErrors: Record<string, string> = {};

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    fieldErrors.email = "Email không hợp lệ.";
  }

  if (reason.length < 20 || reason.length > 2000) {
    fieldErrors.reason = "Nội dung cần từ 20 đến 2.000 ký tự.";
  }

  if (evidenceUrl.length > 2048) {
    fieldErrors.evidenceUrl = "Link không được vượt quá 2.048 ký tự.";
  } else if (evidenceUrl) {
    try {
      const url = new URL(evidenceUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        fieldErrors.evidenceUrl = "Link phải sử dụng http hoặc https.";
      }
    } catch {
      fieldErrors.evidenceUrl = "Link bằng chứng không hợp lệ.";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    res.status(400).json({
      error: "Validation failed",
      fieldErrors,
    });
    return;
  }

  try {
    const dossier = await Dossier.findOne({ playerId }).lean();

    if (!dossier) {
      res.status(404).json({
        error: "Open the dossier before submitting an appeal",
      });
      return;
    }

    if (dossier.deadlineAt.getTime() <= Date.now()) {
      res.status(410).json({
        error: "Appeal deadline has expired",
      });
      return;
    }

    const appeal = await Appeal.create({
      playerId,
      email,
      reason,
      evidenceUrl,
    });

    res.status(201).json({
      id: appeal._id.toString(),
      playerId: appeal.playerId,
      status: appeal.status,
      submittedAt: appeal.createdAt.toISOString(),
    });
  } catch (error: unknown) {
    console.error("Failed to submit appeal:", error);

    res.status(500).json({
      error: "Unable to submit appeal",
    });
  }
});