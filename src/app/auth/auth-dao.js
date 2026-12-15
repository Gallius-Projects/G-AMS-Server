import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";

async function getUserByUsername(username) {
  try {
    // console.log({ username });

    const fetcheduser = await prisma.accounts.findUnique({
      where: {
        username,
      },
      select: {
        uuid: true,
        username: true,
        passwordHash: true,
        role: true,
        employee: {
          select: {
            firstName: true,
            lastName: true,
            middleName: true,
            employeeId: true,
          },
        },
      },
    });

    return fetcheduser;
  } catch (error) {
    console.error("Error Authentication", error);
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
        uuid: true,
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
  getUserByUsername,
  getUserByRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
};
