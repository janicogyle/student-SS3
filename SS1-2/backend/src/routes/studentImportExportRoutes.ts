import { Router } from "express";
import {
  exportStudents,
  importStudents,
  importUploadMiddleware
} from "../controllers/studentImportExportController";
import { authMiddleware, requireRegistrarRole } from "../middleware/auth";

const router = Router();

router.use(authMiddleware, requireRegistrarRole);

router.get("/export", exportStudents);
router.post("/import", importUploadMiddleware, importStudents);

export default router;

