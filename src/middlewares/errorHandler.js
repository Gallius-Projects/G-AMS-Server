export default function errorHandler(err, req, res, next) {
  console.error("Application Error:", err);

  // Helper: Check whether the error is a specific Prisma error
  const isPrismaError = (name) => err?.name === name;

  // 1. Prisma Known Request Errors
  // P2002 = Unique constraint violation
  if (
    isPrismaError("PrismaClientKnownRequestError") ||
    (typeof err?.code === "string" && /^P\d{4}$/.test(err.code))
  ) {
    if (err.code === "P2002") {
      const targetRaw = err.meta?.target;
      const target = Array.isArray(targetRaw)
        ? targetRaw.join(", ")
        : targetRaw || "field";

      return res.status(409).json({
        success: false,
        message: `A record with the same ${target} already exists.`,
        code: err.code,
      });
    }

    // Database connection / pool errors
    if (err.code === "P2039") {
      return res.status(503).json({
        success: false,
        message:
          "Unable to establish a database connection. Please try again later.",
        code: err.code,
      });
    }

    // Other known Prisma request errors
    return res.status(400).json({
      success: false,
      message: "A database error occurred.",
      code: err.code,
    });
  }

  // 2. Prisma Validation Errors
  if (isPrismaError("PrismaClientValidationError")) {
    return res.status(400).json({
      success: false,
      message: "Invalid input data. Please check your request.",
    });
  }

  // 3. Prisma Initialization Errors
  if (isPrismaError("PrismaClientInitializationError")) {
    return res.status(503).json({
      success: false,
      message: "Failed to initialize the database connection.",
    });
  }

  // 4. Prisma Engine Panic Errors
  if (isPrismaError("PrismaClientRustPanicError")) {
    return res.status(500).json({
      success: false,
      message: "Internal database engine error. Please try again later.",
    });
  }

  // 5. Prisma Unknown Request Errors
  if (isPrismaError("PrismaClientUnknownRequestError")) {
    return res.status(500).json({
      success: false,
      message: "An unknown error occurred while accessing the database.",
    });
  }

  // 6. JWT Errors
  if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }

  // 7. Validation Errors
  if (err?.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  // 8. Custom Application Errors
  if (err?.statusCode && err?.message) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // 9. Other Runtime Errors
  if (err instanceof Error) {
    return res.status(err.status || 500).json({
      success: false,
      message:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Internal Server Error.",
    });
  }

  // 10. Fallback for unexpected errors
  return res.status(500).json({
    success: false,
    message: "Something went wrong.",
  });
}
