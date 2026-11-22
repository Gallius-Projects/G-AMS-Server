import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";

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
        ...item,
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

async function getUserByRefreshToken(hashedRefreshToken) {
  try {
    const refreshTokenResult = await prisma.refreshToken.findFirst({
      where: {
        tokenHash: hashedRefreshToken,
        revokedAt: null,
      },
    });

    const fetcheduser = await prisma.accounts.findUnique({
      where: {
        uuid: refreshTokenResult.userId,
      },
      select: {
        username: true,
        role: true,
      },
    });

    return fetcheduser;
  } catch (error) {
    console.error("Error Authentication", error);
    throw error;
  }
}

async function saveRefreshToken(uuid, hashedToken) {
  try {
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);

    // Save to database
    await prisma.refreshToken.create({
      data: {
        userId: uuid,
        tokenHash: hashedToken,
        expiresAt,
      },
    });
  } catch (error) {
    console.error("Error Updating Refresh Token", error);
    throw error;
  }
}

async function revokeRefreshToken(hashedRefreshToken) {
  try {
    const result = await prisma.refreshToken.updateMany({
      where: {
        tokenHash: hashedRefreshToken,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return result.count > 0;
  } catch (error) {
    console.error("Error Revoking Refresh Token", error);
    throw error;
  }
}

export default {
  getAllAssets,
  getUserByRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
};
