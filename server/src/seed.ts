import "dotenv/config";
import mongoose from "mongoose";
import { Profile } from "./models/Profile.js";

const profiles = [
  {
    name: "Minh Anh",
    bio: "Thích du lịch, chụp ảnh và khám phá quán cà phê.",
  },
  {
    name: "Gia Hân",
    bio: "Yêu âm nhạc, thích đọc sách và đi dạo.",
  },
  {
    name: "Hoàng Nam",
    bio: "Thích thể thao, công nghệ và nấu ăn.",
  },
];

async function seed(): Promise<void> {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error("Missing MONGODB_URI in server/.env");
  }

  try {
    await mongoose.connect(mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });

    for (const profile of profiles) {
      await Profile.updateOne(
        { name: profile.name },
        { $setOnInsert: profile },
        { upsert: true },
      );
    }

    console.log("Sample profiles are ready");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error("Failed to seed profiles:", error);
  process.exitCode = 1;
});