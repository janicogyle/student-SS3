"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateChecklistForStudent = exports.getChecklistForStudent = exports.validateChecklistUpdateBody = exports.validateStudentId = void 0;
const zod_1 = require("zod");
const db_1 = require("../config/db");
const studentIdSchema = zod_1.z.string().uuid();
const validateStudentId = (value) => {
    return studentIdSchema.parse(value);
};
exports.validateStudentId = validateStudentId;
const checklistItemUpdateSchema = zod_1.z.object({
    documentTypeId: zod_1.z.string().uuid(),
    status: zod_1.z.enum(["PENDING", "SUBMITTED", "APPROVED", "REJECTED"]),
    remarks: zod_1.z
        .string()
        .trim()
        .max(1000)
        .optional()
        .nullable()
});
const validateChecklistUpdateBody = (body) => {
    const schema = zod_1.z.object({
        items: zod_1.z.array(checklistItemUpdateSchema).min(1)
    });
    return schema.parse(body);
};
exports.validateChecklistUpdateBody = validateChecklistUpdateBody;
const getChecklistForStudent = async (studentId) => {
    const client = await db_1.dbPool.connect();
    try {
        const query = `
      SELECT
        dt.document_type_id,
        dt.code,
        dt.name,
        dt.description,
        dt.is_required,
        sd.student_document_id,
        COALESCE(sd.status::text, 'PENDING') AS status,
        sd.file_url,
        sd.submitted_at,
        sd.verified_at,
        sd.remarks
      FROM document_type dt
      LEFT JOIN student_document sd
        ON sd.document_type_id = dt.document_type_id
       AND sd.student_id = $1
      ORDER BY dt.name;
    `;
        const result = await client.query(query, [studentId]);
        const rows = result.rows;
        return rows.map((row) => ({
            documentTypeId: row.document_type_id,
            code: row.code,
            name: row.name,
            description: row.description,
            isRequired: row.is_required,
            status: row.status,
            studentDocumentId: row.student_document_id ?? null,
            fileUrl: row.file_url ?? null,
            submittedAt: row.submitted_at,
            verifiedAt: row.verified_at,
            remarks: row.remarks ?? null
        }));
    }
    finally {
        client.release();
    }
};
exports.getChecklistForStudent = getChecklistForStudent;
const updateChecklistForStudent = async (studentId, items) => {
    const client = await db_1.dbPool.connect();
    try {
        await client.query("BEGIN");
        const upsertQuery = `
      INSERT INTO student_document (
        student_document_id,
        student_id,
        document_type_id,
        status,
        remarks,
        submitted_at,
        verified_at
      )
      VALUES (
        gen_random_uuid(),
        $1,
        $2,
        $3::document_status_enum,
        $4,
        CASE
          WHEN $3 IN ('SUBMITTED', 'APPROVED', 'REJECTED') THEN NOW()
          ELSE NULL
        END,
        CASE
          WHEN $3 IN ('APPROVED', 'REJECTED') THEN NOW()
          ELSE NULL
        END
      )
      ON CONFLICT (student_id, document_type_id)
      DO UPDATE SET
        status = EXCLUDED.status,
        remarks = EXCLUDED.remarks,
        submitted_at = EXCLUDED.submitted_at,
        verified_at = EXCLUDED.verified_at,
        updated_at = NOW();
    `;
        for (const item of items) {
            await client.query(upsertQuery, [
                studentId,
                item.documentTypeId,
                item.status,
                item.remarks ?? null
            ]);
        }
        await client.query("COMMIT");
        // Return the updated checklist
        const updated = await (0, exports.getChecklistForStudent)(studentId);
        return updated;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
exports.updateChecklistForStudent = updateChecklistForStudent;
