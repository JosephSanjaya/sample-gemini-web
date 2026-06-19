import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import type { UploadedFile } from "../../shared/types.js";

const router = Router();

// Store uploads in a local temp directory (swap for cloud storage in production)
const UPLOAD_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB per file
  fileFilter: (_req, file, cb) => {
    const allowed = [".pdf", ".csv", ".xlsx", ".xls", ".txt"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} is not supported`));
    }
  },
});

router.post(
  "/",
  upload.array("files", 10),
  (req: Request, res: Response): void => {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      res.status(400).json({ error: "No files uploaded" });
      return;
    }

    const uploaded: UploadedFile[] = files.map((f) => ({
      id: path.basename(f.filename, path.extname(f.filename)),
      name: f.originalname,
      size: f.size,
      type: f.mimetype,
      uploadedAt: new Date().toISOString(),
    }));

    res.json({ files: uploaded });
  }
);

router.delete("/:id", (req: Request, res: Response): void => {
  const { id } = req.params;
  // Find file by UUID prefix in uploads directory
  const entries = fs.readdirSync(UPLOAD_DIR);
  const match = entries.find((e) => e.startsWith(id ?? ""));

  if (!match) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  fs.unlinkSync(path.join(UPLOAD_DIR, match));
  res.json({ ok: true });
});

export { UPLOAD_DIR };
export default router;
