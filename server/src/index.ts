import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Profile } from "./models/Profile.js";
import { Swipe } from "./models/Swipe.js";
import { Dossier } from "./models/Dossier.js";
import { tribunalRouter } from "./routes/tribunal.js";

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  }),
);

app.use(express.json());

// Routes của Homework 2.
app.use("/api", tribunalRouter);

// Routes của Homework 1.
app.get("/api/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected",
  });
});

app.get("/api/profiles", async (_req, res) => {
  try {
    const profiles = await Profile.find().sort({ _id: 1 }).lean();

    res.status(200).json(profiles);
  } catch (error: unknown) {
    console.error("Failed to load profiles:", error);
    res.status(500).json({ error: "Unable to load profiles" });
  }
});

app.post("/api/swipe", async (req, res) => {
  const profileId: unknown = req.body?.profileId;
  const direction: unknown = req.body?.direction;

  if (
    typeof profileId !== "string" ||
    !mongoose.isObjectIdOrHexString(profileId)
  ) {
    res.status(400).json({
      error: "profileId must be a valid MongoDB ObjectId",
    });
    return;
  }

  if (
    direction !== "left" &&
    direction !== "right" &&
    direction !== "up"
  ) {
    res.status(400).json({
      error: "direction must be left, right, or up",
    });
    return;
  }

  try {
    const profileExists = await Profile.exists({ _id: profileId });

    if (!profileExists) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const swipe = await Swipe.create({ profileId, direction });

    res.status(201).json(swipe);
  } catch (error: unknown) {
    console.error("Failed to save swipe:", error);
    res.status(500).json({ error: "Unable to save swipe" });
  }
});

app.delete("/api/swipe/:id", async (req, res) => {
  const id = req.params.id;

  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({ error: "Invalid swipe ID" });
    return;
  }

  try {
    await Swipe.deleteOne({ _id: id });
    res.status(204).send();
  } catch (error: unknown) {
    console.error("Failed to undo swipe:", error);
    res.status(500).json({ error: "Unable to undo swipe" });
  }
});

async function startServer(): Promise<void> {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error("Missing MONGODB_URI in server/.env");
  }

  await mongoose.connect(mongodbUri, {
    serverSelectionTimeoutMS: 5000,
  });

  // Đảm bảo unique index của playerId đã sẵn sàng.
  await Dossier.init();

  console.log("MongoDB connected");

  app.listen(port, () => {
    console.log(`API running at http://localhost:${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});