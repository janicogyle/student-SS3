"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateChecklist = exports.getChecklist = void 0;
const checklistService_1 = require("../services/checklistService");
const getChecklist = async (req, res) => {
    try {
        const studentId = (0, checklistService_1.validateStudentId)(req.params.studentId);
        const items = await (0, checklistService_1.getChecklistForStudent)(studentId);
        res.json(items);
    }
    catch (error) {
        if (error instanceof Error && "issues" in error) {
            res.status(400).json({ message: "Invalid request", details: error });
            return;
        }
        throw error;
    }
};
exports.getChecklist = getChecklist;
const updateChecklist = async (req, res) => {
    try {
        const studentId = (0, checklistService_1.validateStudentId)(req.params.studentId);
        const { items } = (0, checklistService_1.validateChecklistUpdateBody)(req.body);
        const updated = await (0, checklistService_1.updateChecklistForStudent)(studentId, items);
        res.json(updated);
    }
    catch (error) {
        if (error instanceof Error && "issues" in error) {
            res.status(400).json({ message: "Invalid request", details: error });
            return;
        }
        throw error;
    }
};
exports.updateChecklist = updateChecklist;
