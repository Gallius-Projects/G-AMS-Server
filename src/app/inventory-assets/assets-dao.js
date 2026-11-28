import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

async function getAllAssets(requestedPage = 1, limit = 10, search = "") {
  try {
    // Validate pagination parameters
    requestedPage = Math.max(1, parseInt(requestedPage, 10) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    // Search conditions
    const where = search?.trim()
      ? {
          OR: [
            { name: { contains: search.trim() } },
            { serialNumber: { contains: search.trim() } },
            { oldAssetTag: { contains: search.trim() } },
            { newAssetTag: { contains: search.trim() } },
            { hostname: { contains: search.trim() } },
            { description: { contains: search.trim() } },
            { remarks: { contains: search.trim() } },
          ],
        }
      : {};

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

      skip: (page - 1) * limit,
      take: limit,

      orderBy: {
        id: "desc",
      },
    });

    const itemsWithLatestLog = assets.map((asset) => {
      const latestLog = asset?.inventoryLogs[0];

      return {
        ...asset,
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

async function getAssetById(id) {
  try {
    const fetchedAsset = await prisma.inventoryItems.findFirst({
      where: {
        id,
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
    const lastLog = await prisma.inventoryLogs.findFirst({
      where: {
        updatedItem: {
          categoryId: parseInt(categoryId),
          officeId: parseInt(officeId),
          locationId: parseInt(locationId),
        },
      },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        updatedItem: true,
      },
    });

    const lastRelatedItem = lastLog?.updatedItem;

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
      generatedAssetTag = `${officeCode}-${locationCode}${slicedYear}-${categoryCode}${nextItemNumber}`;
    }

    return generatedAssetTag;
  } catch (error) {
    console.error("Error Updating Refresh Token", error);
    throw error;
  }
}

async function addAsset(assetDetails) {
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
      updatedBy,
      description,
      remarks,
    } = assetDetails;

    if (hostname) {
      const duplicatedHostname = await prisma.inventoryItems.findFirst({
        where: { hostname: hostname || "" },
      });

      if (duplicatedHostname) {
        throw new Error({ error: "Hostname already exists" }, { status: 400 });
      }
    }

    if (oldAssetTag) {
      const duplicatedOldAssetTag = await prisma.inventoryItems.findFirst({
        where: { oldAssetTag },
      });

      if (duplicatedOldAssetTag) {
        throw new Error(
          { error: "Old Asset Tag already exists" },
          { status: 400 },
        );
      }
    }

    const newItem = await prisma.inventoryItems.create({
      data: {
        name,
        oldAssetTag: oldAssetTag || null,
        newAssetTag: newAssetTag || null,
        serialNumber: serialNumber || "",
        description: description || "",
        hostname: hostname || "",
        remarks: remarks || "",
        status: status || "SPARE",
        datePurchased: datePurchased || null,
        dateDeployed: dateDeployed || null,
        invoiceNo: invoiceNo || "",
        assetCondition: assetCondition || "GOOD",
        isNew: isNew ? isNew : false,
        purchasePrice: Number(parseFloat(purchasePrice).toFixed(2)),
        warrantyExpiry,
        brand: {
          connect: { id: parseInt(brandId) },
        },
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
        activity: `Item ${name} created`,
        updatedItem: { connect: { id: newItem?.id } },
        involvedUser: {
          connect: { uuid: updatedBy },
        },
      },
    });

    return newItem;
  } catch (error) {
    console.error("Error adding asset", error);
    throw error;
  }
}

export default {
  getAllAssets,
  getAssetById,
  generateAssetTag,
  addAsset,
};
