import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";
const { formatToPHTime } = phtimezone;

async function addDepartment(data, user) {
  try {
    const { name, abbreviation } = data;

    const createdDepartment = await prisma.departments.create({
      data: {
        name,
        abbreviation,
      },
    });

    await prisma.accountLogs.create({
      data: {
        activity: `Department ${name} created`,
        updatedDepartment: {
          connect: { id: createdDepartment?.id },
        },
        involvedUser: {
          connect: { uuid: user?.uuid },
        },
      },
    });

    return createdDepartment;
  } catch (error) {
    throw error;
  }
}

async function updateDepartment(id, data, user) {
  try {
    const { name, abbreviation } = data;

    const updatedDepartment = await prisma.departments.update({
      where: { id },
      data: { name, abbreviation },
    });

    await prisma.accountLogs.create({
      data: {
        activity: `Department ${name} updated`,
        updatedDepartment: {
          connect: { id: updatedDepartment?.id },
        },
        involvedUser: {
          connect: { uuid: user?.uuid },
        },
      },
    });

    return updatedDepartment;
  } catch (error) {
    console.error("Error updating department", error);
    throw error;
  }
}

async function getAllCategories(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { abbreviation: { contains: search } },
            ],
          }
        : {}),
    };

    const fetchedCategories = await prisma.categories.findMany({ where });

    return fetchedCategories;
  } catch (error) {
    console.error("Error fetching categories", error);
    throw error;
  }
}

async function addCategory(data, user) {
  try {
    const { name, abbreviation, quantity } = data;

    const createdCategory = await prisma.categories.create({
      data: {
        name,
        abbreviation,
        quantity,
      },
    });

    await prisma.adminLogs.create({
      data: {
        activity: `Category ${name} created`,
        updatedCategory: {
          connect: { id: createdCategory?.id },
        },
        involvedUser: {
          connect: { uuid: user?.uuid },
        },
      },
    });

    return createdCategory;
  } catch (error) {
    throw error;
  }
}

async function updateCategory(id, data, user) {
  try {
    const { name, abbreviation, quantity } = data;

    const updatedCategory = await prisma.categories.update({
      where: { id },
      data: { name, abbreviation, quantity },
    });

    await prisma.adminLogs.create({
      data: {
        activity: `Category ${name} updated`,
        updatedCategory: {
          connect: { id: updatedCategory?.id },
        },
        involvedUser: {
          connect: { uuid: user?.uuid },
        },
      },
    });

    return updatedCategory;
  } catch (error) {
    console.error("Error updating Category", error);
    throw error;
  }
}

async function getAllUsers() {
  try {
    const allUsers = await prisma.users.findMany({
      include: {
        roles: { include: { role: true } },
        positions: true,
        unit: true,
        school: true,
        userHRHead: true,
        userHRHeadSubordinates: true,
        userHRAssociate: true,
        userHRAssociateSubordinates: true,
        supervisor: true,
        subordinates: true,
        subUnitHead: true,
        approvingAuthority: true,
        approvingSubordinates: true,
      },
    });

    return allUsers;
  } catch (error) {
    console.error("Error fetching Users' Data", error);
    throw error;
  }
}

async function getAllDepartments(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { abbreviation: { contains: search } },
            ],
          }
        : {}),
    };

    const fetchedDepartments = await prisma.departments.findMany({ where });

    return fetchedDepartments;
  } catch (error) {
    console.error("Error fetching departments", error);
    throw error;
  }
}

async function getUserById(uid) {
  try {
    const fetchedUser = await prisma.users.findUnique({
      where: {
        uid: parseInt(uid),
      },
    });

    return fetchedUser;
  } catch (error) {
    console.error("Error fetching User's Data", error);
    throw error;
  }
}

async function deleteUserById(uid) {
  try {
    const deletedUser = await prisma.users.delete({
      where: {
        uid: parseInt(uid),
      },
    });

    return deletedUser;
  } catch (error) {
    console.error("Error deleting Users Data", error);
    throw error;
  }
}

async function getAllBrands(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [{ name: { contains: search } }],
          }
        : {}),
    };

    const fetchedBrands = await prisma.brands.findMany({ where });

    return fetchedBrands;
  } catch (error) {
    console.error("Error fetching brands", error);
    throw error;
  }
}

async function getAllLocations(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { abbreviation: { contains: search } },
            ],
          }
        : {}),
    };

    const fetchedLocations = await prisma.locations.findMany({ where });

    return fetchedLocations;
  } catch (error) {
    console.error("Error fetching locations", error);
    throw error;
  }
}

async function getAllOffices(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { abbreviation: { contains: search } },
            ],
          }
        : {}),
    };
    const fetchedOffices = await prisma.offices.findMany({ where });

    return fetchedOffices;
  } catch (error) {
    console.error("Error fetching offices", error);
    throw error;
  }
}

async function getAllSuppliers(search) {
  try {
    const where = {
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { contactPerson: { contains: search } },
              { contactNumber: { contains: search } },
              { email: { contains: search } },
              { address: { contains: search } },
            ],
          }
        : {}),
    };

    const fetchedSuppliers = await prisma.suppliers.findMany({ where });

    return fetchedSuppliers;
  } catch (error) {
    console.error("Error fetching suppliers", error);
    throw error;
  }
}

export default {
  addDepartment,
  updateDepartment,
  getAllUsers,
  getAllDepartments,
  getAllCategories,
  addCategory,
  updateCategory,
  getUserById,
  deleteUserById,
  getAllBrands,
  getAllLocations,
  getAllOffices,
  getAllSuppliers,
};
