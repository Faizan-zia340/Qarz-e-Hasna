// Creates or promotes an admin user. Run with: npm run seed:admin
// Reads ADMIN_NAME / ADMIN_EMAIL / ADMIN_CNIC / ADMIN_PASSWORD from .env, falling back to defaults.
import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.js";

// Work around ISPs/networks that block the DNS SRV queries mongodb+srv:// needs.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const NAME = process.env.ADMIN_NAME || "Admin";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const CNIC = process.env.ADMIN_CNIC || "00000-0000000-0";
const PASSWORD = process.env.ADMIN_PASSWORD;

async function run() {
  if (!PASSWORD || PASSWORD.length < 12) { console.error("Set ADMIN_PASSWORD (12+ characters) in .env"); process.exit(1); }
  if (!process.env.MONGODBURI) {
    console.error("MONGODBURI is not set in .env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODBURI);
  console.log("Connected to MongoDB");

  const hashedPassword = await bcrypt.hash(PASSWORD, 10);
  let user = await User.findOne({ email: EMAIL });

  if (user) {
    user.role = "admin";
    user.password = hashedPassword; // reset password too, in case it was forgotten
    await user.save();
    console.log(`Existing user "${EMAIL}" promoted to admin and password reset.`);
    console.log(`  Email:    ${EMAIL}`);
    console.log(`  Password: ${PASSWORD}`);
  } else {
    user = await User.create({
      name: NAME,
      email: EMAIL,
      cnic: CNIC,
      password: hashedPassword,
      role: "admin",
    });
    console.log(`Admin user created.`);
    console.log(`  Email:    ${EMAIL}`);
    console.log(`  Password: ${PASSWORD}`);
    console.log("Log in with these credentials, then change the password from your account.");
  }

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Failed to seed admin:", err.message);
  process.exit(1);
});