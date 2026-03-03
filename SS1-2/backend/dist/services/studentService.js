"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStudentDetailsByStudentNumber = exports.getStudentOverviewByStudentNumber = exports.validateStudentNumber = void 0;
const zod_1 = require("zod");
const db_1 = require("../config/db");
const studentNumberSchema = zod_1.z
    .string()
    .regex(/^[0-9]{9}$/, "studentNumber must be exactly 9 digits");
const validateStudentNumber = (value) => {
    return studentNumberSchema.parse(value);
};
exports.validateStudentNumber = validateStudentNumber;
const getStudentOverviewByStudentNumber = async (studentNumber) => {
    const client = await db_1.dbPool.connect();
    try {
        const query = `
      SELECT
        s.student_id,
        s.student_number,
        s.first_name,
        s.last_name,
        s.email,
        s.enrollment_date,
        p.program_name,
        d.department_name,
        a.approval_status,
        a.vpaa_approved,
        a.final_approved,
        a.remarks,
        ARRAY_REMOVE(ARRAY_AGG(DISTINCT aw.award_name), NULL) AS awards
      FROM student s
      LEFT JOIN program p ON p.program_id = s.program_id
      LEFT JOIN department d ON d.department_id = p.department_id
      LEFT JOIN approval_status a ON a.student_id = s.student_id
      LEFT JOIN student_award sa ON sa.student_id = s.student_id
      LEFT JOIN award aw ON aw.award_id = sa.award_id
      WHERE s.student_number = $1
      GROUP BY
        s.student_id,
        s.student_number,
        s.first_name,
        s.last_name,
        s.email,
        s.enrollment_date,
        p.program_name,
        d.department_name,
        a.approval_status,
        a.vpaa_approved,
        a.final_approved,
        a.remarks
    `;
        const result = await client.query(query, [studentNumber]);
        const row = result.rows[0];
        if (!row)
            return null;
        return {
            studentId: row.student_id,
            studentNumber: row.student_number,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            enrollmentDate: row.enrollment_date,
            programName: row.program_name,
            departmentName: row.department_name,
            approvalStatus: row.approval_status,
            vpaaApproved: row.vpaa_approved,
            finalApproved: row.final_approved,
            remarks: row.remarks,
            awards: row.awards ?? []
        };
    }
    finally {
        client.release();
    }
};
exports.getStudentOverviewByStudentNumber = getStudentOverviewByStudentNumber;
// For now, details == overview; you can extend later.
exports.getStudentDetailsByStudentNumber = exports.getStudentOverviewByStudentNumber;
