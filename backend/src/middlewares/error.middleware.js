
const multer = require("multer");
const logger = require("../utils/logger");

function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    const isProduction = process.env.NODE_ENV === "production";

    // Multer errors
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                message: "Music file must not exceed 20 MB"
            });
        }

        return res.status(400).json({
            message: "File upload failed"
        });
    }

    // Mongoose validation errors
    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: isProduction
                ? "Invalid data provided"
                : error.message
        });
    }

    // Invalid MongoDB ID
    if (error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid ID or value"
        });
    }

    // Duplicate records
    if (error.code === 11000) {
        return res.status(409).json({
            message: "This record already exists"
        });
    }

logger.error("SERVER ERROR", {
    message: error.message,
    stack: error.stack
});

    return res.status(500).json({
        message: isProduction
            ? "Internal server error"
            : error.message || "Something went wrong"
    });
}

module.exports = errorHandler;
