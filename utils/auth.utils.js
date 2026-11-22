import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const ACCESS_JWT_SECRET =
  process.env.ACCESS_JWT_SECRET || "super-secret-inventory-token-key";

// Generate JWT token
export function generateAccessToken(payload) {
  return jwt.sign(payload, ACCESS_JWT_SECRET, { expiresIn: "30s" });
}

export function generateRefreshToken() {
  return crypto.randomBytes(64).toString("hex");
}

// Hash refresh token before database storage
export function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// export function generateRefreshToken(payload) {
//   return jwt.sign(payload, JWT_SECRET, { expiresIn: "60s" });
// }

// Verify JWT token
export function verifyToken(token) {
  try {
    return jwt.verify(token, ACCESS_JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Extract and verify user from Request Authorization header
export function getAuthUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.split(" ")[1];

  // console.log(token);

  // return token;
  return verifyToken(token);
}

// Hash password
export function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

// Compare password and hash
export function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

export function generateRandomPassword(length = 10) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    password += chars[randomIndex];
  }
  return password;
}
