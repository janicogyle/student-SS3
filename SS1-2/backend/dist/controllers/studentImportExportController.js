"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.importStudents = exports.exportStudents = exports.importUploadMiddleware = void 0;
const multer_1 = __importDefault(require("multer"));
const studentImportExportService_1 = require("../services/studentImportExportService");
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    }
});
exports.importUploadMiddleware = upload.single("file");
const exportStudents = async (req, res) => {
    const programName = typeof req.query.programName === "string" ? req.query.programName : undefined;
    const departmentName = typeof req.query.departmentName === "string"
        ? req.query.departmentName
        : undefined;
    const csv = await (0, studentImportExportService_1.exportStudentsToCsv)({ programName, departmentName });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="students.csv"');
    res.status(200).send(csv);
};
exports.exportStudents = exportStudents;
const importStudents = async (req, res) => {
    const file = req.file;
    if (!file?.buffer) {
        res.status(400).json({ message: "Missing CSV file (field name: file)" });
        return;
    }
    const parsed = (0, studentImportExportService_1.parseStudentsCsv)(file.buffer);
    const summary = await (0, studentImportExportService_1.upsertStudents)(parsed.rows);
    res.json({
        ...summary,
        errors: [...parsed.errors, ...summary.errors]
    });
};
exports.importStudents = importStudents;
