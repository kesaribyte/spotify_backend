
const usermodel = require("../model/user.model");
const JWT = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction
        ? (process.env.COOKIE_SAME_SITE || "lax")
        : "lax",
    path: "/"
};

async function registerUser(req, res, next) {
    try {
        const { username, email, password } = req.body || {};

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Username, email and password are required"
            });
        }

        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (normalizedUsername.length < 3 || normalizedUsername.length > 30) {
            return res.status(400).json({
                message: "Username must be between 3 and 30 characters"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Invalid email format"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await usermodel.findOne({
            $or: [
                { username: normalizedUsername },
                { email: normalizedEmail }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const user = await usermodel.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hash,
            role: "user"
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        return next(error);
    }
}

async function loginUser(req, res, next) {
    try {
        const { username, email, password } = req.body || {};

        if (
            (username !== undefined && typeof username !== "string") ||
            (email !== undefined && typeof email !== "string") ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid input type"
            });
        }

        const normalizedUsername = username ? username.trim() : "";
        const normalizedEmail = email ? email.trim().toLowerCase() : "";

        if ((!normalizedUsername && !normalizedEmail) || !password) {
            return res.status(400).json({
                message: "Email or username and password are required"
            });
        }

        const user = await usermodel.findOne({
            $or: [
                ...(normalizedUsername ? [{ username: normalizedUsername }] : []),
                ...(normalizedEmail ? [{ email: normalizedEmail }] : [])
            ]
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = JWT.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie("token", token, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return next(error);
    }
}

async function getCurrentUser(req, res) {
    return res.status(200).json({
        message: "User authenticated",
        user: req.user
    });
}

async function logoutUser(req, res) {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
        message: "Logged out successfully"
    });
}

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser
};
