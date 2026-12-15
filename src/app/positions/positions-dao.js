import { prisma } from "../../config/prisma.js";

async function getAllPositions(search) {
  try {
    const whereClause = {
      ...(search
        ? {
            OR: [{ name: { contains: search } }],
          }
        : {}),
    };

    const fetchedPositions = await prisma.positions.findMany({
      where: whereClause,
      include: {
        department: true,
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

    const positionsWithLatestLog = fetchedPositions.map((position) => {
      const latestLog = position?.accountLogs[0];

      return {
        ...position,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return positionsWithLatestLog;
  } catch (error) {
    console.error("Error fetching Positions", error);
    throw error;
  }
}

async function getPosition(id) {
  try {
    const fetchedPosition = await prisma.positions.findUnique({
      where: {
        id: parseInt(id, 10),
      },
      include: {
        department: true,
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

    const positionsWithLatestLog = {
      ...fetchedPosition,
      updatedAt: fetchedPosition?.updatedAt,
      updatedBy: fetchedPosition?.involvedUser?.employee
        ? fetchedPosition?.involvedUser?.employee.firstName +
          " " +
          fetchedPosition?.involvedUser?.employee.lastName
        : "--",
    };

    return positionsWithLatestLog;
  } catch (error) {
    console.error("Error fetching Position", error);
    throw error;
  }
}

async function addPosition(data, user) {
  try {
    const { name, departmentId } = data;

    const createdPosition = await prisma.positions.create({
      data: {
        name,
        department: {
          connect: { id: departmentId },
        },
      },
    });

    if (user) {
      await prisma.accountLogs.create({
        data: {
          activity: `Position "${name}" created`,
          updatedPosition: {
            connect: { id: createdPosition.id },
          },
          involvedUser: {
            connect: { uuid: user.uuid },
          },
        },
      });
    }

    return createdPosition;
  } catch (error) {
    console.error("Error adding position", error);
    throw error;
  }
}

async function updatePosition(id, data, user) {
  try {
    const normalizedBody = {
      ...data,
      departmentId: Number(data.departmentId),
    };

    const position = await prisma.positions.findUnique({
      where: { id },
    });

    const changes = [];

    for (const key of Object.keys(normalizedBody)) {
      if (normalizedBody[key] !== position[key]) {
        changes.push({
          field: key,
          oldValue: position[key],
          newValue: normalizedBody[key],
        });
      }
    }

    if (changes.length === 0) {
      return position;
    }

    const updatedPosition = await prisma.positions.update({
      where: { id },
      data: {
        name: normalizedBody.name,
        department: {
          connect: {
            id: normalizedBody.departmentId,
          },
        },
      },
    });

    const activity = changes
      .map(
        ({ field, oldValue, newValue }) =>
          `${field} changed from "${oldValue}" to "${newValue}"`,
      )
      .join(", ");

    if (user) {
      await prisma.accountLogs.create({
        data: {
          activity,
          updatedPosition: {
            connect: {
              id,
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

    return updatedPosition;
  } catch (error) {
    console.error("Error updating position", error);
    throw error;
  }
}

async function deletePosition(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedPosition = await tx.Positions.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.accountLogs.create({
          data: {
            activity: `Position ${deletedPosition.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedPosition;
    });
  } catch (error) {
    console.error("Error deleting Position data", error);
    throw error;
  }
}

export default {
  getAllPositions,
  getPosition,
  addPosition,
  updatePosition,
  deletePosition,
};
