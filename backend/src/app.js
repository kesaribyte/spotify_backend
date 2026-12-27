
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");

const authRoute = require("./routes/auth.routes");
const musicRouter = require("./routes/music.routes");
const adminRouter = require("./routes/admin.routes");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

app.use(helmet());

app.use(cors({
    origin: allowedOrigin,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    return res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "OK" : "Database disconnected",
        server: "Running",
        database: databaseConnected ? "Connected" : "Disconnected"
    });
});

// API routes
app.use("/api/auth", authRoute);
app.use("/api/music", musicRouter);
app.use("/api/admin", adminRouter);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Error handler
app.use(errorHandler);

module.exports = app;
