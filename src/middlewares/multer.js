import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

const uploadPath = path.join(__dirname, "..", "files");

fs.mkdirSync(uploadPath, { recursive: true });

const allowedFileTypes = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },

  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,

  fileFilter: function (req, file, cb) {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = allowedFileTypes[file.mimetype];

    if (!allowedExtensions?.includes(extension)) {
      return cb(
        new Error(
          "Invalid file type. Only PNG, JPG, JPEG, PDF, DOC, and DOCX files are allowed.",
        ),
      );
    }

    cb(null, true);
  },

  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 10,
  },
});

const uploadFiles = (req, res, next) => {
  upload.array("files", 10)(req, res, function (err) {
    if (err) {
      return res.status(400).json({
        error: err.message,
      });
    }

    next();
  });
};

export default uploadFiles;
