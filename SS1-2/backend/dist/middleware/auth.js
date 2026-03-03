"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRegistrarRole = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const AUTH_HEADER_PREFIX = "Bearer ";
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }
    return secret;
};
const authMiddleware = (req, res, next) => {
    const header = req.header("Authorization");
    if (!header || !header.startsWith(AUTH_HEADER_PREFIX)) {
        res.status(401).json({ message: "Unauthorized" });
        return;
    }
    const token = header.substring(AUTH_HEADER_PREFIX.length).trim();
    try {
        const decoded = jsonwebtoken_1.default.verify(token, getJwtSecret());
        req.user = decoded;
        next();
    }
    catch {
        res.status(401).json({ message: "Invalid token" });
    }
};
exports.authMiddleware = authMiddleware;
const requireRegistrarRole = (req, res, next) => {
    const user = req.user;
    if (!user) {
        res.status(401).json({ message: "Unauthorized" });
        return;
    }
    const allowedRoles = new Set(["ADMIN"]);
    if (!allowedRoles.has(user.role)) {
        res.status(403).json({ message: "Forbidden" });
        return;
    }
    next();
};
exports.requireRegistrarRole = requireRegistrarRole;
