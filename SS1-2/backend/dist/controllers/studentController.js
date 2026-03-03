"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStudentDetails = exports.getStudentOverview = void 0;
const studentService_1 = require("../services/studentService");
const getStudentOverview = async (req, res) => {
    try {
        const studentNumber = (0, studentService_1.validateStudentNumber)(req.params.studentNumber);
        const data = await (0, studentService_1.getStudentOverviewByStudentNumber)(studentNumber);
        if (!data) {
            res.status(404).json({ message: "Student not found" });
            return;
        }
        res.json(data);
    }
    catch (error) {
        if (error instanceof Error && "issues" in error) {
            res.status(400).json({ message: "Invalid studentNumber", details: error });
            return;
        }
        throw error;
    }
};
exports.getStudentOverview = getStudentOverview;
const getStudentDetails = async (req, res) => {
    try {
        const studentNumber = (0, studentService_1.validateStudentNumber)(req.params.studentNumber);
        const data = await (0, studentService_1.getStudentDetailsByStudentNumber)(studentNumber);
        if (!data) {
            res.status(404).json({ message: "Student not found" });
            return;
        }
        res.json(data);
    }
    catch (error) {
        if (error instanceof Error && "issues" in error) {
            res.status(400).json({ message: "Invalid studentNumber", details: error });
            return;
        }
        throw error;
    }
};
exports.getStudentDetails = getStudentDetails;
