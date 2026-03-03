"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentUser = exports.login = void 0;
const authService_1 = require("../services/authService");
const login = async (req, res) => {
    try {
        const input = (0, authService_1.validateLoginInput)(req.body);
        const token = await (0, authService_1.authenticateUser)(input);
        if (!token) {
            res.status(401).json({ message: "Invalid credentials" });
            return;
        }
        res.json({ token });
    }
    catch (error) {
        if (error instanceof Error && "issues" in error) {
            res.status(400).json({ message: "Invalid request", details: error });
            return;
        }
        throw error;
    }
};
exports.login = login;
const getCurrentUser = async (req, res) => {
    const user = req.user;
    if (!user) {
        res.status(401).json({ message: "Unauthorized" });
        return;
    }
    const dbUser = await (0, authService_1.getUserById)(user.userId);
    if (!dbUser) {
        res.status(404).json({ message: "User not found" });
        return;
    }
    res.json(dbUser);
};
exports.getCurrentUser = getCurrentUser;
