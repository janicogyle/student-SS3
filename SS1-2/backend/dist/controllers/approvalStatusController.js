"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApprovalStatus = void 0;
const approvalStatusService_1 = require("../services/approvalStatusService");
const updateApprovalStatus = async (req, res) => {
    try {
        const studentId = (0, approvalStatusService_1.validateStudentIdForStatus)(req.params.studentId);
        const body = (0, approvalStatusService_1.validateApprovalStatusBody)(req.body);
        const updated = await (0, approvalStatusService_1.upsertApprovalStatusForStudent)(studentId, body);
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
exports.updateApprovalStatus = updateApprovalStatus;
