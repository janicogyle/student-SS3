"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const studentRoutes_1 = __importDefault(require("./routes/studentRoutes"));
const studentImportExportRoutes_1 = __importDefault(require("./routes/studentImportExportRoutes"));
const errorHandler_1 = require("./middleware/errorHandler");
dotenv_1.default.config({ path: ".env.dev" });
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN ?? "*"
}));
app.use(express_1.default.json());
app.use("/auth", authRoutes_1.default);
// Mount import/export routes first to keep paths explicit
app.use("/students", studentImportExportRoutes_1.default);
app.use("/students", studentRoutes_1.default);
app.use(errorHandler_1.errorHandler);
exports.default = app;
