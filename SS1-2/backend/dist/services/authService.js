"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserById = exports.authenticateUser = exports.validateLoginInput = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const db_1 = require("../config/db");
const loginSchema = zod_1.z.object({
    username: zod_1.z.string().trim().min(1),
    password: zod_1.z.string().min(8)
});
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }
    return secret;
};
const validateLoginInput = (input) => {
    return loginSchema.parse(input);
};
exports.validateLoginInput = validateLoginInput;
const authenticateUser = async (input) => {
    const client = await db_1.dbPool.connect();
    try {
        const query = `
      SELECT user_id, username, password_hash, role, status
      FROM user_account
      WHERE username = $1
    `;
        const result = await client.query(query, [input.username]);
        const row = result.rows[0];
        if (!row) {
            return null;
        }
        if (row.status !== "ACTIVE") {
            return null;
        }
        const passwordsMatch = await bcryptjs_1.default.compare(input.password, row.password_hash);
        if (!passwordsMatch) {
            return null;
        }
        const payload = {
            userId: row.user_id,
            role: row.role
        };
        const token = jsonwebtoken_1.default.sign(payload, getJwtSecret(), {
            expiresIn: "8h"
        });
        return token;
    }
    finally {
        client.release();
    }
};
exports.authenticateUser = authenticateUser;
const getUserById = async (userId) => {
    const client = await db_1.dbPool.connect();
    try {
        const query = `
      SELECT user_id, username, role
      FROM user_account
      WHERE user_id = $1
    `;
        const result = await client.query(query, [userId]);
        const row = result.rows[0];
        if (!row) {
            return null;
        }
        return {
            userId: row.user_id,
            username: row.username,
            role: row.role
        };
    }
    finally {
        client.release();
    }
};
exports.getUserById = getUserById;
