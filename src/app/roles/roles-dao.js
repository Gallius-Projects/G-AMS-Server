import { prisma } from "../../config/prisma.js";

async function getAllRoles(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [{ role: { contains: search } }],
          }
        : {}),
    };

    const fetchedRoles = await prisma.roles.findMany({
      where,
      include: {
        accounts: {
          include: {
            employee: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        accountLogs: {
          include: {
            involvedUser: {
              include: {
                employee: { select: { firstName: true, lastName: true } },
              },
            },
          },
          orderBy: [{ updatedAt: "desc" }],
          take: 1,
        },
      },
    });

    return fetchedRoles;
  } catch (error) {
    console.error("Error fetching roles", error);
    throw error;
  }
}

async function getrolesByRefreshToken(hashedRefreshToken) {
  try {
    const refreshTokenResult = await prisma.refreshToken.findFirst({
      where: {
        tokenHash: hashedRefreshToken,
        revokedAt: null,
      },
    });

    const fetchedroles = await prisma.accounts.findUnique({
      where: {
        uuid: refreshTokenResult.rolesId,
      },
      select: {
        rolesname: true,
        role: true,
      },
    });

    return fetchedroles;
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
        rolesId: uuid,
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
  getAllRoles,
  getrolesByRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
};
