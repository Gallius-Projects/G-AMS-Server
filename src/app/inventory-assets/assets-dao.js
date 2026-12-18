import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";

import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const uploadPath = path.resolve(__dirname, "../../files");

async function getAllAssets(
  requestedPage = 0,
  limit = 0,
  search = "",
  status,
  categoryId,
  officeId,
) {
  try {
    // Convert pagination parameters to integers
    requestedPage = parseInt(requestedPage, 10) || 0;
    limit = parseInt(limit, 10) || 0;

    // Disable pagination when both parameters are 0
    const isUnpaginated = requestedPage === 0 && limit === 0;

    // Validate pagination parameters only when enabled
    if (!isUnpaginated) {
      requestedPage = Math.max(1, requestedPage);
      limit = Math.min(100, Math.max(1, limit || 10));
    }

    // Search conditions
    const searchTerm = search?.trim();

    const where = {
      ...(searchTerm
        ? {
            OR: [
              { name: { contains: searchTerm } },
              { serialNumber: { contains: searchTerm } },
              { oldAssetTag: { contains: searchTerm } },
              { newAssetTag: { contains: searchTerm } },
              { hostname: { contains: searchTerm } },
              { description: { contains: searchTerm } },
              { remarks: { contains: searchTerm } },
            ],
          }
        : {}),

      ...(categoryId && String(categoryId).toLowerCase() !== "all"
        ? { categoryId: parseInt(categoryId, 10) }
        : {}),

      ...(officeId && String(officeId).toLowerCase() !== "all"
        ? { officeId: parseInt(officeId, 10) }
        : {}),

      ...(status && status.toLowerCase() !== "all"
        ? { status: status.toUpperCase() }
        : {}),
    };

    // Fetch total matching records
    const totalRecords = await prisma.inventoryItems.count({
      where,
    });

    const totalPages = Math.ceil(totalRecords / limit);

    // Prevent requesting a page beyond available records
    const page = Math.min(requestedPage, Math.max(1, totalPages));

    // Fetch paginated inventory records
    const assets = await prisma.inventoryItems.findMany({
      where,
      include: {
        category: true,
        brand: true,
        location: true,
        office: true,
        supplier: true,
        files: true,
        assignedEmp: {
          include: {
            department: true,
          },
        },
        inventoryLogs: {
          include: {
            involvedUser: {
              include: {
                employee: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
          orderBy: {
            updatedAt: "desc",
          },
          take: 5,
        },

        deployedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },

      ...(!isUnpaginated
        ? {
            skip: (page - 1) * limit,
            take: limit,
          }
        : {}),

      orderBy: {
        id: "desc",
      },
    });

    const itemsWithLatestLog = assets.map((asset) => {
      const latestLog = asset?.inventoryLogs[0];

      return {
        ...asset,
        inventoryLogs: asset?.inventoryLogs,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return {
      data: itemsWithLatestLog,
      pagination: {
        page,
        limit,
        totalRecords,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  } catch (error) {
    console.error("Error fetching inventory assets:", error);
    throw error;
  }
}

async function getAsset(id) {
  try {
    const fetchedAsset = await prisma.inventoryItems.findFirst({
      where: {
        id,
      },
      include: {
        category: true,
        brand: true,
        location: true,
        office: true,
        supplier: true,
        files: true,
        assignedEmp: {
          include: {
            department: true,
          },
        },
        inventoryLogs: {
          include: {
            involvedUser: {
              include: {
                employee: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
          orderBy: {
            updatedAt: "desc",
          },
          take: 5,
        },

        deployedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return fetchedAsset;
  } catch (error) {
    console.error("Error Asset", error);
    throw error;
  }
}

async function generateAssetTag(officeId, categoryId, locationId) {
  try {
    const lastRelatedItem = await prisma.inventoryItems.findFirst({
      where: {
        categoryId: parseInt(categoryId),
        officeId: parseInt(officeId),
        locationId: parseInt(locationId),
      },
      orderBy: [{ createdAt: "desc" }],
    });

    const office = await prisma.offices.findUnique({
      where: { id: parseInt(officeId) },
    });

    const category = await prisma.categories.findUnique({
      where: { id: parseInt(categoryId) },
    });

    const location = await prisma.locations.findUnique({
      where: { id: parseInt(locationId) },
    });

    const slicedYear = new Date().getFullYear().toString().slice(-2);

    const officeCode = office?.abbreviation || "--";
    const locationCode = location?.abbreviation || "--";
    const categoryCode = category?.abbreviation || "--";

    let nextItemNumber = "0001";

    if (lastRelatedItem) {
      const lastAssetTag = lastRelatedItem?.newAssetTag || "0000";

      const lastFour = lastAssetTag.slice(-4);

      const nextNum = parseInt(lastFour) + 1;
      nextItemNumber = String(nextNum).padStart(4, "0");
    }

    let generatedAssetTag;
    if (location?.name === "PEZA") {
      generatedAssetTag = `${officeCode}-OA-${locationCode}${slicedYear}-${categoryCode}${nextItemNumber}`;
    } else {
      generatedAssetTag = `${officeCode}-${locationCode}-${slicedYear}-${categoryCode}${nextItemNumber}`;
    }

    // const sameAssetTag = await prisma.inventoryItems.findUnique({
    //   where: { newAssetTag: generatedAssetTag },
    // });

    // if (sameAssetTag) {
    // }

    return generatedAssetTag;
  } catch (error) {
    console.error("Error Generating Asset tag", error);
    throw error;
  }
}

async function addAsset(assetDetails, user) {
  try {
    const {
      name,
      oldAssetTag,
      newAssetTag,
      serialNumber,
      hostname,
      status,
      categoryId,
      brandId,
      locationId,
      officeId,
      supplierId,
      deployedById,
      datePurchased,
      dateDeployed,
      invoiceNo,
      assetCondition,
      isNew,
      assignedTo,
      purchasePrice,
      warrantyExpiry,
      description,
      remarks,
    } = assetDetails;

    if (hostname) {
      const duplicatedHostname = await prisma.inventoryItems.findFirst({
        where: { hostname: hostname || "" },
      });

      if (duplicatedHostname) {
        throw Object.assign(new Error("Hostname already exists"), {
          statusCode: 409,
        });
      }
    }

    if (oldAssetTag) {
      const duplicatedOldAssetTag = await prisma.inventoryItems.findFirst({
        where: { oldAssetTag },
      });

      if (duplicatedOldAssetTag) {
        throw Object.assign(new Error("Old Asset Tag already exists"), {
          statusCode: 409,
        });
      }
    }

    const newItem = await prisma.inventoryItems.create({
      data: {
        name,
        oldAssetTag: oldAssetTag || null,
        newAssetTag: newAssetTag || null,
        serialNumber: serialNumber || null,
        description: description || null,
        hostname: hostname || null,
        remarks: remarks || null,
        status: status || "SPARE",
        datePurchased: datePurchased || null,
        dateDeployed: dateDeployed || null,
        invoiceNo: invoiceNo || null,
        assetCondition: assetCondition || "GOOD",
        isNew: isNew ? isNew : false,
        purchasePrice: Number(parseFloat(purchasePrice).toFixed(2)),
        warrantyExpiry,
        ...(brandId ? { brand: { connect: { id: parseInt(brandId) } } } : {}),
        category: {
          connect: { id: parseInt(categoryId) },
        },
        location: {
          connect: { id: parseInt(locationId) },
        },
        office: {
          connect: { id: parseInt(officeId) },
        },
        supplier: {
          connect: { id: parseInt(supplierId) },
        },
        ...(assignedTo
          ? { assignedEmp: { connect: { id: parseInt(assignedTo) } } }
          : {}),
        ...(deployedById
          ? { deployedBy: { connect: { id: parseInt(deployedById) } } }
          : {}),
      },
    });

    await prisma.inventoryLogs.create({
      data: {
        actionCode: status,
        activity: `Item ${name} created`,
        updatedItem: { connect: { id: newItem?.id } },
        involvedUser: {
          connect: { uuid: user?.uuid },
        },
      },
    });

    return newItem;
  } catch (error) {
    console.error("Error adding asset", error);
    throw error;
  }
}

async function updateAsset(id, assetDetails, user) {
  try {
    const {
      name,
      oldAssetTag,
      newAssetTag,
      serialNumber,
      hostname,
      status,
      categoryId,
      brandId,
      locationId,
      officeId,
      supplierId,
      deployedById,
      datePurchased,
      dateDeployed,
      invoiceNo,
      assetCondition,
      isNew,
      assignedTo,
      purchasePrice,
      warrantyExpiry,
      description,
      remarks,
    } = assetDetails;

    if (hostname) {
      const duplicatedHostname = await prisma.inventoryItems.findFirst({
        where: { hostname: hostname || "" },
      });

      if (duplicatedHostname) {
        throw Object.assign(new Error("Hostname already exists"), {
          statusCode: 409,
        });
      }
    }

    if (oldAssetTag) {
      const duplicatedOldAssetTag = await prisma.inventoryItems.findFirst({
        where: { oldAssetTag },
      });

      if (duplicatedOldAssetTag) {
        throw Object.assign(new Error("Old Asset Tag already exists"), {
          statusCode: 409,
        });
      }
    }

    const newItem = await prisma.inventoryItems.update({
      where: { id },
      data: {
        name,
        oldAssetTag: oldAssetTag || null,
        newAssetTag: newAssetTag || null,
        serialNumber: serialNumber || null,
        description: description || null,
        hostname: hostname || null,
        remarks: remarks || null,
        status: status || "SPARE",
        datePurchased: datePurchased || null,
        dateDeployed: dateDeployed || null,
        invoiceNo: invoiceNo || null,
        assetCondition: assetCondition || "GOOD",
        isNew: isNew ? isNew : false,
        purchasePrice: Number(parseFloat(purchasePrice).toFixed(2)),
        warrantyExpiry,
        ...(brandId ? { brand: { connect: { id: parseInt(brandId) } } } : {}),
        category: {
          connect: { id: parseInt(categoryId) },
        },
        location: {
          connect: { id: parseInt(locationId) },
        },
        office: {
          connect: { id: parseInt(officeId) },
        },
        supplier: {
          connect: { id: parseInt(supplierId) },
        },
        ...(assignedTo
          ? { assignedEmp: { connect: { id: parseInt(assignedTo) } } }
          : {}),
        ...(deployedById
          ? { deployedBy: { connect: { id: parseInt(deployedById) } } }
          : {}),
      },
    });

    await prisma.inventoryLogs.create({
      data: {
        actionCode: status,
        activity: `Item ${name} updated`,
        updatedItem: { connect: { id: newItem?.id } },
        involvedUser: {
          connect: { uuid: user?.uuid },
        },
      },
    });

    return newItem;
  } catch (error) {
    console.error("Error adding asset", error);
    throw error;
  }
}

async function uploadFiles(assetId, files, user) {
  try {
    const filesUploadTransaction = await prisma.$transaction(async (tx) => {
      const uploadedFiles = files.map((file) => ({
        originalName: file.originalname,
        fileName: file.filename,
        mimeType: file.mimetype,
        size: file.size,
        assetId: parseInt(assetId),
      }));

      await tx.files.createMany({
        data: uploadedFiles,
      });

      if (user?.uuid) {
        await tx.inventoryLogs.create({
          data: {
            actionCode: "UPLOAD",
            activity: `Uploaded ${files.map((file) => file.originalname).join(", ")} on asset with assetId ${assetId}`,
            updatedItem: { connect: { id: assetId } },
            involvedUser: {
              connect: { uuid: user?.uuid },
            },
          },
        });
      }

      return uploadedFiles;
    });

    return filesUploadTransaction;
  } catch (error) {
    console.error("Error uploading files", error);
    throw error;
  }
}

async function getFile(fileId) {
  const file = await prisma.files.findUnique({
    where: { id: fileId },
  });

  return file;
}

async function deleteUnnecessaryFiles() {
  const files = await prisma.files.findMany({
    select: {
      fileName: true,
    },
  });

  const registeredFiles = new Set(files.map((file) => file.fileName));

  // Retrieve physical files from the directory
  const directoryFiles = await fs.readdir(uploadPath, {
    withFileTypes: true,
  });

  const unnecessaryFiles = directoryFiles
    .filter((file) => file.isFile() && !registeredFiles.has(file.name))
    .map((file) => file.name);

  const deletedFiles = [];
  const failedFiles = [];

  if (!dryRun) {
    for (const fileName of unnecessaryFiles) {
      try {
        await fs.unlink(path.join(uploadPath, fileName));

        deletedFiles.push(fileName);
      } catch (error) {
        failedFiles.push({
          fileName,
          error: error.message,
        });
      }
    }
  }

  return {
    dryRun,
    totalRegisteredFiles: registeredFiles.size,
    totalPhysicalFiles: directoryFiles.filter((file) => file.isFile()).length,
    totalUnnecessaryFiles: unnecessaryFiles.length,
    totalDeletedFiles: deletedFiles.length,
    unnecessaryFiles,
    deletedFiles,
    failedFiles,
  };
}

async function getAllTransactions(
  requestedPage = 0,
  limit = 0,
  search = "",
  actionCode,
) {
  try {
    // Convert pagination parameters to integers
    requestedPage = parseInt(requestedPage, 10) || 0;
    limit = parseInt(limit, 10) || 0;

    // Disable pagination when both parameters are 0
    const isUnpaginated = requestedPage === 0 && limit === 0;

    // Validate pagination parameters only when enabled
    if (!isUnpaginated) {
      requestedPage = Math.max(1, requestedPage);
      limit = Math.min(100, Math.max(1, limit || 10));
    }

    // Search conditions
    const searchTerm = search?.trim();

    const where = {
      ...(searchTerm
        ? {
            OR: [
              { actionCode: { contains: searchTerm } },
              { activity: { contains: searchTerm } },
            ],
          }
        : {}),

      ...(actionCode && actionCode.toLowerCase() !== "all"
        ? { actionCode: actionCode.toUpperCase() }
        : {}),
    };

    // Fetch total matching records
    const totalRecords = await prisma.inventoryLogs.count({
      where,
    });

    const totalPages = Math.ceil(totalRecords / limit);

    // Prevent requesting a page beyond available records
    const page = Math.min(requestedPage, Math.max(1, totalPages));

    // Fetch paginated inventory records
    const inventoryLogs = await prisma.inventoryLogs.findMany({
      where,
      include: {
        updatedItem: true,
        involvedUser: {
          select: {
            employee: true,
          },
        },
      },

      ...(!isUnpaginated
        ? {
            skip: (page - 1) * limit,
            take: limit,
          }
        : {}),

      orderBy: {
        id: "desc",
      },
    });

    // console.log({ inventoryLogs });
    return {
      data: inventoryLogs,
      pagination: {
        page,
        limit,
        totalRecords,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  } catch (error) {
    console.error("Error fetching inventory assets:", error);
    throw error;
  }
}

export default {
  getAllAssets,
  getAsset,
  generateAssetTag,
  addAsset,
  updateAsset,
  uploadFiles,
  getFile,
  deleteUnnecessaryFiles,
  getAllTransactions,
};
