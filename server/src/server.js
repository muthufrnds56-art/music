import dotenv from "dotenv";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";

dotenv.config();

const port = process.env.PORT || 5000;
const app = createApp();

app.listen(port, () => {
  console.log(`AudioVault API running on port ${port}`);
});

connectDatabase().catch((error) => {
  console.error("Database connection failed; favorites are unavailable:", error.message);
});
