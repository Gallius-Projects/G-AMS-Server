console.log("Starting the server...");

import express from "express";
const app = express();
// const { PrismaClient } = require("@prisma/client");
// const prisma = new PrismaClient();
import { prisma } from "./src/config/prisma.js";
import Routes from "./src/middlewares/routes-config.js";
import clear from "clear";
import fs from "fs";
// import path from "path";
import https from "https";
import http from "http";
import "dotenv/config";
import { Server } from "socket.io";
import "./cron/index.js";

// Security Packages
import cors from "cors";
import cookieParser from "cookie-parser";

// Handle errors from the PrismaClient
prisma.$on("error", (error) => {
  console.error("PrismaClient error:", error);
});

const port = process.env.PORT || 8020;
const host = process.env.HOST || "localhost";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://192.168.130.64:3000",
];

// Log middleware execution
// Handle options credentials check - before CORS!
// and fetch cookies credentials requirement
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Credentials", true);

    res.setHeader(
      "Content-Security-Policy",
      `default-src 'self'; img-src 'self' http://${host}:${port} data: blob:; script-src 'self'; style-src 'self';`,
    );
    // Remove the restrictive COEP header that's causing image loading issues
    // res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  }
  next();
});

// Cross Origin Resource Sharing (CORS config)
app.use(
  cors({
    origin: (origin, callback) => {
      if (allowedOrigins.includes(origin) || !origin) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true, // if you use cookies or HTTP auth
  }),
);

app.use(cookieParser());

// app.use((req, res, next) => {
//   res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
//   res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
//   res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
//   next();
// });

app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

Routes(app);

let server;

// =========== production ===========
if (process.env.NODE_ENV === "production") {
  const options = {
    key: fs.readFileSync(
      "/etc/letsencrypt/live/hrms.depedimuscity.com/privkey.pem",
    ),
    cert: fs.readFileSync(
      "/etc/letsencrypt/live/hrms.depedimuscity.com/fullchain.pem",
    ),
  };

  server = https.createServer(options, app);
}

// =========== development ===========
else {
  server = http.createServer(app);
}

const io = new Server(server, {
  cors: {
    origin: "*", // Adjust this based on your frontend's origin
  },
});

function getAllRooms() {
  const rooms = io.sockets.adapter.rooms; // All rooms and their users
  const sids = io.sockets.adapter.sids; // Individual socket connections

  const roomData = [];

  for (const [roomName, users] of rooms) {
    // Ignore rooms that are individual socket IDs and those with no users
    if (!sids.has(roomName) && users.size > 0) {
      roomData.push({ roomName, userCount: users.size });
    }
  }

  return roomData;
}

// Socket.IO logic
io.on("connection", (socket) => {
  socket.on("joinRoom", (roomName, userId) => {
    socket.join(roomName);

    // Emit updated room data
    const roomData = getAllRooms();
    io.emit("allRoomData", roomData);
  });

  socket.on("leaveRoom", (roomName) => {
    socket.leave(roomName);

    // Emit updated room data
    const roomData = getAllRooms();
    io.emit("allRoomData", roomData);

    // socket.disconnect(true);
  });

  socket.on("allRoomData", () => {
    const roomData = getAllRooms(); // Get current room data
    // console.log("Current Room Data:", roomData);
    socket.emit("allRoomData", roomData);
  });

  socket.on("disconnect", () => {
    const roomData = getAllRooms(); // Refresh the room data
    // console.log("Updated Room Data:", roomData);
    io.emit("allRoomData", roomData); // Emit the updated room data to all clients
  });
});

// Attach the Socket.IO instance to the app for later use
app.set("socketio", io);

async function testDatabaseConnection() {
  try {
    console.log("[DB] Connecting to MySQL...");

    console.time("Database connection");
    await prisma.$connect();
    console.timeEnd("Database connection");

    console.log("[DB] Executing test query...");

    console.time("Test query");
    const result = await prisma.$queryRaw`SELECT 1`;
    console.timeEnd("Test query");

    console.log("[DB] Connection successful:", result);
  } catch (error) {
    console.error("[DB] Connection failed:", error);
  }
}

server.listen(port, () => {
  clear(); // Clear the terminal when the server starts
  console.log(`Server running on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);

  // testDatabaseConnection();
});

export default { prisma };
