import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";
const { formatToPHTime } = phtimezone;

async function getUserByUsername(username) {
  try {
    // console.log({ username });

    const fetchedAccount = await prisma.accounts.findUnique({
      where: {
        username,
      },
      select: {
        username: true,
        employee: {
          select: {
            firstName: true,
            lastName: true,
            middleName: true,
            employeeId: true,
          },
        },
        role: true,
      },
    });

    return fetchedAccount;
  } catch (error) {
    console.error("Error fetching account", error);
    throw error;
  }
}

async function createAccount(data, user) {
  try {
    const { username, password, roleId, employeeId, status } = data;

    const createdUser = await prisma.accounts.create({
      data: {
        username,
        passwordHash: password,
        role: {
          connect: { id: roleId },
        },
        employee: {
          connect: {
            id: employeeId,
          },
        },
        status,
      },
    });

    if (user?.userId) {
      await tx.accountLogs.create({
        data: {
          activity: `Account ${account.username} created`,
          changes,
          involvedUser: {
            connect: { uuid: user.userId },
          },
        },
      });
    }

    return createdUser;
  } catch (error) {
    throw error;
  }
}

async function updateAccount(uuid, data, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const { username, password, roleId, employeeId, status } = data;

      const select = {
        uuid: true,
        username: true,
        roleId: true,
        employeeId: true,
        status: true,
        createdAt: true,
        role: true,
        employee: true,
      };

      const account = await tx.accounts.findUnique({
        where: { uuid },
        select,
      });

      if (!account) {
        throw new Error("Account not found");
      }

      const fields = {
        username,
        roleId,
        employeeId,
        status,
      };

      const changes = [];

      // Detect modified fields
      for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined && value !== account[key]) {
          changes.push({
            field: key,
            oldValue: account[key],
            newValue: value,
          });
        }
      }

      // Track password changes without exposing the password
      if (password) {
        changes.push({
          field: "password",
          oldValue: "Hidden",
          newValue: "Changed",
        });
      }

      if (changes.length === 0) {
        return account;
      }

      const updatedUser = await tx.accounts.update({
        where: { uuid },
        data: {
          ...(username !== undefined && { username }),

          ...(password && { passwordHash: password }),

          ...(roleId !== undefined && {
            role:
              roleId === null
                ? { disconnect: true }
                : { connect: { id: roleId } },
          }),

          ...(employeeId !== undefined && {
            employee:
              employeeId === null
                ? { disconnect: true }
                : { connect: { id: employeeId } },
          }),

          ...(status !== undefined && { status }),
        },
        select,
      });

      const activity = changes
        .map(
          ({ field, oldValue, newValue }) =>
            `${field} changed from "${oldValue}" to "${newValue}"`,
        )
        .join(", ");

      // Create account log
      if (user?.userId) {
        await tx.accountLogs.create({
          data: {
            activity,
            involvedUser: {
              connect: { uuid: user.userId },
            },
          },
        });
      }

      return updatedUser;
    });
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}

async function updateUserStatus(uid, status) {
  try {
    const updated = await prisma.users.update({
      where: { uid: uid },
      data: {
        status,
      },
    });

    return updated;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}

async function changePassword(id, data) {
  try {
    const { editor, newPassword, changePass, ...otherUserDetails } = data;

    const updatedUser = await prisma.users.update({
      where: {
        uid: id,
      },
      data: {
        ...otherUserDetails,
        ...(changePass !== undefined && { changePass: parseInt(changePass) }),
      },
    });

    return updatedUser;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}

async function getAllAccounts(search, status) {
  try {
    const where = {
      ...(search
        ? {
            OR: [{ username: { contains: search } }],
          }
        : {}),

      ...(status && String(status).toLowerCase() !== "all"
        ? { status: status === "ACTIVE" ? true : false }
        : {}),
    };

    const allAccounts = await prisma.accounts.findMany({
      where,
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            middleName: true,
            employeeId: true,
          },
        },
        role: true,
      },
    });

    return allAccounts;
  } catch (error) {
    console.error("Error fetching Users' Data", error);
    throw error;
  }
}

async function getAllPositions() {
  try {
    const allPositions = await prisma.userpositions.findMany({
      include: {
        user: {
          select: {
            uid: true,
            firstName: true,
            middleIntl: true,
            lastName: true,
          },
        },
      },
    });

    return allPositions;
  } catch (error) {
    console.error("Error fetching Users' Data", error);
    throw error;
  }
}

async function getAccount(uuid) {
  try {
    const fetchedAccount = await prisma.accounts.findUnique({
      where: {
        uuid: parseInt(uuid),
      },
    });

    return fetchedAccount;
  } catch (error) {
    console.error("Error fetching Account's Data", error);
    throw error;
  }
}

export default {
  getUserByUsername,
  createAccount,
  updateAccount,
  updateUserStatus,
  changePassword,
  getAllAccounts,
  getAccount,
  getAllPositions,
};
