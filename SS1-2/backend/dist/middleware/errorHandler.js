"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorHandler = (err, _req, res, _next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    if (err instanceof zod_1.ZodError) {
        res.status(400).json({
            message: "Validation error",
            issues: err.issues
        });
        return;
    }
    res.status(500).json({
        message: "Internal server error"
    });
};
exports.errorHandler = errorHandler;
