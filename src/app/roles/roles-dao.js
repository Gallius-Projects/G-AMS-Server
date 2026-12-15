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

    const rolesWithLatestLog = fetchedRoles.map((role) => {
      const latestLog = role?.accountLogs[0];

      return {
        ...role,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return rolesWithLatestLog;
  } catch (error) {
    console.error("Error fetching roles", error);
    throw error;
  }
}

async function getRole(id) {
  try {
    const fetchedRole = await prisma.roles.findUnique({
      where: {
        id: parseInt(id, 10),
      },
    });

    return fetchedRole;
  } catch (error) {
    console.error("Error fetching role", error);
    throw error;
  }
}

async function addRole(data, user) {
  try {
    const createdRole = await prisma.roles.create({
      data,
    });

    if (user) {
      await prisma.accountLogs.create({
        data: {
          activity: `Role "${createdRole.role}" created`,
          updatedRole: {
            connect: {
              id: createdRole.id,
            },
          },
          involvedUser: {
            connect: {
              uuid: user.uuid,
            },
          },
        },
      });
    }

    return createdRole;
  } catch (error) {
    console.error("Error adding role", error);
    throw error;
  }
}

async function updateRole(id, data, user) {
  try {
    const result = await prisma.roles.update({
      where: {
        id,
      },
      data,
    });

    if (user) {
      await prisma.accountLogs.create({
        data: {
          activity: `Role "${result.role}" updated`,
          updatedRole: {
            connect: {
              id: result.id,
            },
          },
          involvedUser: {
            connect: {
              uuid: user.uuid,
            },
          },
        },
      });
    }

    return result;
  } catch (error) {
    console.error("Error updating role", error);
    throw error;
  }
}

async function deleteRole(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedRole = await tx.roles.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.accountLogs.create({
          data: {
            activity: `Role ${deletedRole.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedRole;
    });
  } catch (error) {
    console.error("Error deleting role data", error);
    throw error;
  }
}

export default {
  getAllRoles,
  getRole,
  addRole,
  updateRole,
  deleteRole,
};
