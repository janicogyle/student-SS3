import { Request, Response } from "express";
import multer from "multer";
import {
  exportStudentsToCsv,
  parseStudentsCsv,
  upsertStudents
} from "../services/studentImportExportService";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

export const importUploadMiddleware = upload.single("file");

export const exportStudents = async (
  req: Request,
  res: Response
): Promise<void> => {
  const programName =
    typeof req.query.programName === "string" ? req.query.programName : undefined;
  const departmentName =
    typeof req.query.departmentName === "string"
      ? req.query.departmentName
      : undefined;

  const csv = await exportStudentsToCsv({ programName, departmentName });

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="students.csv"');
  res.status(200).send(csv);
};

export const importStudents = async (
  req: Request,
  res: Response
): Promise<void> => {
  const file = req.file;

  if (!file?.buffer) {
    res.status(400).json({ message: "Missing CSV file (field name: file)" });
    return;
  }

  const parsed = parseStudentsCsv(file.buffer);

  const summary = await upsertStudents(parsed.rows);

  res.json({
    ...summary,
    errors: [...parsed.errors, ...summary.errors]
  });
};

