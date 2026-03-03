"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertApprovalStatusForStudent = exports.validateApprovalStatusBody = exports.validateStudentIdForStatus = void 0;
const zod_1 = require("zod");
const db_1 = require("../config/db");
const studentIdSchema = zod_1.z.string().uuid();
const validateStudentIdForStatus = (value) => {
    return studentIdSchema.parse(value);
};
exports.validateStudentIdForStatus = validateStudentIdForStatus;
const approvalStatusUpdateSchema = zod_1.z.object({
    approvalStatus: zod_1.z.enum(["PENDING", "APPROVED", "REJECTED"]),
    vpaaApproved: zod_1.z.boolean(),
    finalApproved: zod_1.z.boolean(),
    remarks: zod_1.z
        .string()
        .trim()
        .max(2000)
        .optional()
        .nullable()
});
const validateApprovalStatusBody = (body) => {
    return approvalStatusUpdateSchema.parse(body);
};
exports.validateApprovalStatusBody = validateApprovalStatusBody;
const upsertApprovalStatusForStudent = async (studentId, input) => {
    const client = await db_1.dbPool.connect();
    try {
        const query = `
      INSERT INTO approval_status (
        approval_id,
        student_id,
        approval_status,
        vpaa_approved,
        final_approved,
        vpaa_approved_at,
        final_approved_at,
        remarks
      )
      VALUES (
        gen_random_uuid(),
        $1,
        $2::approval_status_enum,
        $3,
        $4,
        CASE WHEN $3 THEN NOW() ELSE NULL END,
        CASE WHEN $4 THEN NOW() ELSE NULL END,
        $5
      )
      ON CONFLICT (student_id)
      DO UPDATE SET
        approval_status = EXCLUDED.approval_status,
        vpaa_approved = EXCLUDED.vpaa_approved,
        final_approved = EXCLUDED.final_approved,
        vpaa_approved_at = EXCLUDED.vpaa_approved_at,
        final_approved_at = EXCLUDED.final_approved_at,
        remarks = EXCLUDED.remarks,
        updated_at = NOW()
      RETURNING
        approval_id,
        student_id,
        approval_status,
        vpaa_approved,
        final_approved,
        vpaa_approved_at,
        final_approved_at,
        remarks;
    `;
        const result = await client.query(query, [
            studentId,
            input.approvalStatus,
            input.vpaaApproved,
            input.finalApproved,
            input.remarks ?? null
        ]);
        const row = result.rows[0];
        return {
            approvalId: row.approval_id,
            studentId: row.student_id,
            approvalStatus: row.approval_status,
            vpaaApproved: row.vpaa_approved,
            finalApproved: row.final_approved,
            vpaaApprovedAt: row.vpaa_approved_at,
            finalApprovedAt: row.final_approved_at,
            remarks: row.remarks
        };
    }
    finally {
        client.release();
    }
};
exports.upsertApprovalStatusForStudent = upsertApprovalStatusForStudent;
