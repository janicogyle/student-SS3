"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertStudents = exports.parseStudentsCsv = exports.exportStudentsToCsv = void 0;
const sync_1 = require("csv-parse/sync");
const zod_1 = require("zod");
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const studentNumberSchema = zod_1.z
    .string()
    .trim()
    .regex(/^[0-9]{9}$/, "student_number must be exactly 9 digits");
const enrollmentDateSchema = zod_1.z
    .string()
    .trim()
    .regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, "enrollment_date must be YYYY-MM-DD");
const studentCsvRowSchema = zod_1.z.object({
    student_number: studentNumberSchema,
    first_name: zod_1.z.string().trim().min(1),
    last_name: zod_1.z.string().trim().min(1),
    middle_name: zod_1.z.string().trim().optional().nullable(),
    email: zod_1.z.string().trim().toLowerCase().email(),
    enrollment_date: enrollmentDateSchema,
    program_name: zod_1.z.string().trim().min(1)
});
const escapeCsvValue = (value) => {
    if (value.includes('"')) {
        value = value.replace(/"/g, '""');
    }
    if (/[",\n\r]/.test(value)) {
        return `"${value}"`;
    }
    return value;
};
const toCsvLine = (fields) => {
    return fields.map((f) => escapeCsvValue(f)).join(",");
};
const exportStudentsToCsv = async (filters = {}) => {
    const client = await db_1.dbPool.connect();
    try {
        const whereParts = [];
        const values = [];
        if (filters.programName) {
            values.push(filters.programName.trim());
            whereParts.push(`LOWER(p.program_name) = LOWER($${values.length})`);
        }
        if (filters.departmentName) {
            values.push(filters.departmentName.trim());
            whereParts.push(`LOWER(d.department_name) = LOWER($${values.length})`);
        }
        const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";
        const query = `
      SELECT
        s.student_number,
        s.first_name,
        s.last_name,
        s.middle_name,
        s.email,
        s.enrollment_date,
        p.program_name
      FROM student s
      JOIN program p ON p.program_id = s.program_id
      JOIN department d ON d.department_id = p.department_id
      ${whereClause}
      ORDER BY s.student_number ASC
    `;
        const result = await client.query(query, values);
        const rows = result.rows;
        const header = toCsvLine([
            "student_number",
            "first_name",
            "last_name",
            "middle_name",
            "email",
            "enrollment_date",
            "program_name"
        ]);
        const lines = rows.map((row) => toCsvLine([
            String(row.student_number ?? ""),
            String(row.first_name ?? ""),
            String(row.last_name ?? ""),
            String(row.middle_name ?? ""),
            String(row.email ?? ""),
            row.enrollment_date
                ? String(row.enrollment_date).slice(0, 10)
                : "",
            String(row.program_name ?? "")
        ]));
        return [header, ...lines].join("\n") + "\n";
    }
    finally {
        client.release();
    }
};
exports.exportStudentsToCsv = exportStudentsToCsv;
const parseStudentsCsv = (csvBuffer) => {
    const text = csvBuffer.toString("utf8");
    const records = (0, sync_1.parse)(text, {
        columns: true,
        skip_empty_lines: true,
        trim: true
    });
    const rows = [];
    const errors = [];
    for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNumber = i + 2; // header is line 1
        const parsed = studentCsvRowSchema.safeParse(record);
        if (!parsed.success) {
            errors.push({
                rowNumber,
                message: parsed.error.issues.map((iss) => iss.message).join("; ")
            });
            continue;
        }
        rows.push(parsed.data);
    }
    return { rows, errors };
};
exports.parseStudentsCsv = parseStudentsCsv;
const getProgramIdByName = async (client, programName) => {
    const query = `
    SELECT program_id
    FROM program
    WHERE LOWER(program_name) = LOWER($1)
    LIMIT 1
  `;
    const result = await client.query(query, [programName]);
    const row = result.rows[0];
    return row?.program_id ?? null;
};
const tryUpsertByStudentNumber = async (client, row, programId) => {
    const query = `
    INSERT INTO student (
      student_id,
      program_id,
      first_name,
      last_name,
      middle_name,
      email,
      student_number,
      enrollment_date
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (student_number)
    DO UPDATE SET
      program_id = EXCLUDED.program_id,
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      middle_name = EXCLUDED.middle_name,
      email = EXCLUDED.email,
      enrollment_date = EXCLUDED.enrollment_date,
      updated_at = NOW()
    RETURNING (xmax = 0) AS inserted;
  `;
    const result = await client.query(query, [
        (0, uuid_1.v4)(),
        programId,
        row.first_name,
        row.last_name,
        row.middle_name ?? null,
        row.email,
        row.student_number,
        row.enrollment_date
    ]);
    const inserted = Boolean(result.rows[0]?.inserted);
    return inserted ? "inserted" : "updated";
};
const updateByEmail = async (client, row, programId) => {
    const query = `
    UPDATE student
    SET
      student_number = $1,
      program_id = $2,
      first_name = $3,
      last_name = $4,
      middle_name = $5,
      enrollment_date = $6,
      updated_at = NOW()
    WHERE email = $7
    RETURNING student_id;
  `;
    const result = await client.query(query, [
        row.student_number,
        programId,
        row.first_name,
        row.last_name,
        row.middle_name ?? null,
        row.enrollment_date,
        row.email
    ]);
    return (result.rowCount ?? 0) > 0;
};
const upsertStudents = async (rows) => {
    const client = await db_1.dbPool.connect();
    const summary = {
        insertedCount: 0,
        updatedCount: 0,
        skippedCount: 0,
        errors: []
    };
    try {
        await client.query("BEGIN");
        const programNameToId = new Map();
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const rowNumber = i + 2;
            const cacheKey = row.program_name.toLowerCase();
            let programId = programNameToId.get(cacheKey) ?? null;
            if (!programId) {
                const found = await getProgramIdByName(client, row.program_name);
                if (!found) {
                    summary.errors.push({
                        rowNumber,
                        message: `Unknown program_name: ${row.program_name}`
                    });
                    summary.skippedCount++;
                    continue;
                }
                programId = found;
                programNameToId.set(cacheKey, programId);
            }
            try {
                const result = await tryUpsertByStudentNumber(client, row, programId);
                if (result === "inserted") {
                    summary.insertedCount++;
                }
                else {
                    summary.updatedCount++;
                }
            }
            catch (error) {
                const pgError = error;
                // Handle unique email conflicts by falling back to update-by-email
                if (pgError.code === "23505") {
                    try {
                        const updated = await updateByEmail(client, row, programId);
                        if (updated) {
                            summary.updatedCount++;
                            continue;
                        }
                    }
                    catch {
                        // fall through to error reporting below
                    }
                }
                summary.errors.push({
                    rowNumber,
                    message: error instanceof Error ? error.message : "Failed to upsert row"
                });
                summary.skippedCount++;
            }
        }
        await client.query("COMMIT");
        return summary;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
exports.upsertStudents = upsertStudents;
