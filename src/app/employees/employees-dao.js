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

async function getEmployee(id) {
  try {
    const fetchedEmployee = await prisma.employees.findUnique({
      where: { id },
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

    const latestLog = fetchedEmployee?.accountLogs[0];

    const employeeWithLatestLog = {
      ...fetchedEmployee,
      updatedAt: latestLog?.updatedAt,
      updatedBy: latestLog?.involvedUser?.employee
        ? latestLog?.involvedUser?.employee.firstName +
          " " +
          latestLog?.involvedUser?.employee.lastName
        : "--",
    };

    return employeeWithLatestLog;
  } catch (error) {
    console.error("Error creating email record", error);
    throw error;
  }
}

async function addEmployee(data, user) {
  try {
    const {
      employeeId,
      firstName,
      lastName,
      middleName,
      suffix,
      officeId,
      departmentId,
      positionId,
      status,
    } = data;

    if (
      !firstName ||
      !lastName ||
      !employeeId ||
      !officeId ||
      !departmentId ||
      !positionId
    ) {
      const error = new Error("All required employee fields must not be empty");
      error.statusCode = 400;
      throw error;
    }

    const newEmployee = await prisma.employees.create({
      data: {
        firstName,
        lastName,
        middleName,
        suffix,
        employeeId,
        status,
        office: { connect: { id: parseInt(officeId) } },
        department: { connect: { id: parseInt(departmentId) } },
        position: { connect: { id: parseInt(positionId) } },
      },
    });

    if (user.userId) {
      await prisma.accountLogs.create({
        data: {
          activity: `Employee ${firstName} ${middleName} ${lastName} created`,
          updatedEmployee: {
            connect: { id: newEmployee.id },
          },
          involvedUser: {
            connect: { uuid: user.userId },
          },
        },
      });
    }

    return newEmployee;
  } catch (error) {
    console.error("Error creating email record", error);
    throw error;
  }
}

async function updateEmployee(id, data, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const {
        firstName,
        lastName,
        middleName,
        suffix,
        officeId,
        departmentId,
        positionId,
        status,
      } = data;

      if (!firstName || !lastName) {
        const error = new Error("Employee name is required");
        error.statusCode = 400;
        throw error;
      }

      const employee = await tx.employees.findUnique({
        where: { id },
      });

      if (!employee) {
        const error = new Error("Employee not found");
        error.statusCode = 404;
        throw error;
      }

      // Fields to monitor for changes
      const fields = {
        firstName,
        lastName,
        middleName,
        suffix,
        officeId,
        departmentId,
        positionId,
        status,
      };

      const changes = [];

      // Detect modified fields
      for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined && value !== employee[key]) {
          changes.push({
            field: key,
            oldValue: employee[key],
            newValue: value,
          });
        }
      }

      if (changes.length === 0) {
        return {
          message: "No changes to update",
          changes,
        };
      }

      // Update employee
      const updatedEmployee = await tx.employees.update({
        where: { id },
        data: {
          firstName,
          lastName,
          middleName,
          suffix,
          office: {
            connect: { id: officeId },
          },
          department: {
            connect: { id: departmentId },
          },
          position: {
            connect: { id: positionId },
          },
          status,
        },
      });

      // Format changes for account logs
      const changeDetails = changes
        .map(
          ({ field, oldValue, newValue }) =>
            `- ${field}: ${oldValue ?? "Empty"} → ${newValue ?? "Empty"}`,
        )
        .join("\n");

      const fullName = [firstName, middleName, lastName, suffix]
        .filter(Boolean)
        .join(" ");

      // Create account log
      if (user?.userId) {
        await tx.accountLogs.create({
          data: {
            activity: `Employee ${fullName} updated:\n${changeDetails}`,
            updatedEmployee: {
              connect: { id: updatedEmployee.id },
            },
            involvedUser: {
              connect: { uuid: user.userId },
            },
          },
        });
      }

      return updatedEmployee;
    });
  } catch (error) {
    console.error("Error Updating Employee", error);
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
  addEmployee,
  updateEmployee,
  revokeRefreshToken,
};
