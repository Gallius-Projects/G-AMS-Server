import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";

async function getAllEmployees(
  search,
  departmentId,
  positionId,
  officeId,
  status,
) {
  try {
    const where = {
      ...(search
        ? {
            OR: [
              { employeeId: { contains: search } },
              { firstName: { contains: search } },
              { lastName: { contains: search } },
              { middleName: { contains: search } },
              { suffix: { contains: search } },
            ],
          }
        : {}),

      ...(departmentId && String(departmentId).toLowerCase() !== "all"
        ? { departmentId: parseInt(departmentId, 10) }
        : {}),
      ...(positionId && String(positionId).toLowerCase() !== "all"
        ? { positionId: parseInt(positionId, 10) }
        : {}),
      ...(officeId && String(officeId).toLowerCase() !== "all"
        ? { officeId: parseInt(officeId, 10) }
        : {}),
      ...(status && String(status).toLowerCase() !== "all"
        ? { status: status === "ACTIVE" ? true : false }
        : {}),
    };

    const fetchedEmployees = await prisma.employees.findMany({
      where,
      include: {
        position: true,
        department: true,
        office: true,
        accounts: true,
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

    const employeesWithLatestLog = fetchedEmployees.map((employee) => {
      const latestLog = employee?.accountLogs[0];

      return {
        ...employee,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return employeesWithLatestLog;
  } catch (error) {
    console.error("Error fetching employees", error);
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
  getAllEmployees,
  getUserByRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
};
