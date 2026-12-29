import express from "express";
import morgan from "morgan";
import cors from "cors";
import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import authRoutes from "./routers/Auth.mjs";
import loanRoutes from "./routers/loans.js";
import { securityHeaders, corsOptions, rejectUnsafeKeys, rateLimit } from "./middleware/security.js";

// Some ISPs/networks block the DNS SRV queries that mongodb+srv:// needs.
// Forcing Node to resolve via Google/Cloudflare DNS works around that.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
const PORT = process.env.PORT || 4000;

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(securityHeaders);
app.use(cors(corsOptions()));
app.use(express.json({ limit: "32kb" }));
app.use(rejectUnsafeKeys);
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));
app.use(morgan("tiny"));

if (!process.env.MONGODBURI) {
  console.error("MONGODBURI is not set. Add it to your .env file (see .env.example).");
}

mongoose.set("strictQuery", true);

mongoose
  .connect(process.env.MONGODBURI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.error("MongoDB connection error:", error.message));

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected");
});
mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected");
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/loans", loanRoutes);

app.get("/", (req, res) => {
  res.send("Qarz-e-Hasna API is running");
});

// Health check reports live DB connection state
app.get("/api/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    database: states[mongoose.connection.readyState] || "unknown",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.type === "entity.too.large" ? 413 : 500).json({ message: err.type === "entity.too.large" ? "Request too large" : "Something went wrong" });
});

app.listen(PORT, () => console.log(`Server is running on PORT ${PORT}`));