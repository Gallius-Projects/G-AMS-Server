import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";
const { formatToPHTime } = phtimezone;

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

    const fetchedDepartments = await prisma.departments.findMany({
      where,
      include: {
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

    const departmentsWithLatestLog = fetchedDepartments.map((department) => {
      const latestLog = department?.accountLogs[0];

      return {
        ...department,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return departmentsWithLatestLog;
  } catch (error) {
    console.error("Error fetching departments", error);
    throw error;
  }
}

async function getDepartment(id) {
  try {
    const fetchedDepartment = await prisma.departments.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    return fetchedDepartment;
  } catch (error) {
    console.error("Error fetching Department's Data", error);
    throw error;
  }
}

async function addDepartment(data, user) {
  try {
    const { name, abbreviation } = data;

    const createdDepartment = await prisma.departments.create({
      data: {
        name,
        abbreviation: abbreviation?.toUpperCase(),
      },
    });

    if (user?.uuid) {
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
    }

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
      data: { name, abbreviation: abbreviation?.toUpperCase() },
    });

    if (user?.uuid) {
      await prisma.accountLogs.create({
        data: {
          activity: `Department ${name} created`,
          updatedDepartment: {
            connect: { id: updatedDepartment?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return updatedDepartment;
  } catch (error) {
    console.error("Error updating department", error);
    throw error;
  }
}

async function deleteDepartment(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedDepartment = await tx.departments.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.accountLogs.create({
          data: {
            activity: `Department ${deletedDepartment.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedDepartment;
    });
  } catch (error) {
    console.error("Error deleting department data", error);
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

    const fetchedCategories = await prisma.categories.findMany({
      where,
      include: {
        adminLogs: {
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

    const categoriesWithLatestLog = fetchedCategories.map((category) => {
      const latestLog = category?.adminLogs[0];

      return {
        ...category,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee?.firstName +
            " " +
            latestLog?.involvedUser?.employee?.lastName
          : "--",
      };
    });

    return categoriesWithLatestLog;
  } catch (error) {
    console.error("Error fetching categories", error);
    throw error;
  }
}

async function getCategory(id) {
  try {
    const fetchedCategory = await prisma.categories.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    return fetchedCategory;
  } catch (error) {
    console.error("Error fetching Category's Data", error);
    throw error;
  }
}

async function addCategory(data, user) {
  try {
    const { name, abbreviation, quantity } = data;

    const createdCategory = await prisma.categories.create({
      data: {
        name,
        abbreviation: abbreviation?.toUpperCase(),
        quantity: parseInt(quantity, 10),
      },
    });

    if (user?.uuid) {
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
    }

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
      data: {
        name,
        abbreviation: abbreviation?.toUpperCase(),
        quantity: parseInt(quantity, 10),
      },
    });

    if (user?.uuid) {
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
    }

    return updatedCategory;
  } catch (error) {
    console.error("Error updating Category", error);
    throw error;
  }
}

async function deleteCategory(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedCategory = await tx.categories.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.adminLogs.create({
          data: {
            activity: `Category ${deletedCategory.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedCategory;
    });
  } catch (error) {
    console.error("Error deleting category data", error);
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

    const fetchedBrands = await prisma.brands.findMany({
      where,
      include: {
        adminLogs: {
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

    const brandsWithLatestLog = fetchedBrands.map((brand) => {
      const latestLog = brand?.adminLogs[0];

      return {
        ...brand,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return brandsWithLatestLog;
  } catch (error) {
    console.error("Error fetching brands", error);
    throw error;
  }
}

async function getBrand(id) {
  try {
    const fetchedBrand = await prisma.brands.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    return fetchedBrand;
  } catch (error) {
    console.error("Error fetching Brand's Data", error);
    throw error;
  }
}

async function addBrand(data, user) {
  try {
    const { name, abbreviation, quantity } = data;

    const createdBrand = await prisma.brands.create({
      data: {
        name,
        abbreviation: abbreviation?.toUpperCase(),
        quantity,
      },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Brand ${name} created`,
          updatedBrand: {
            connect: { id: createdBrand?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return createdBrand;
  } catch (error) {
    throw error;
  }
}

async function updateBrand(id, data, user) {
  try {
    const { name } = data;

    const updatedBrand = await prisma.brands.update({
      where: { id },
      data: { name },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Brand ${name} updated`,
          updatedBrand: {
            connect: { id: updatedBrand?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return updatedBrand;
  } catch (error) {
    console.error("Error updating Brand", error);
    throw error;
  }
}

async function deleteBrand(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedBrand = await tx.brands.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.adminLogs.create({
          data: {
            activity: `Brand ${deletedBrand.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedBrand;
    });
  } catch (error) {
    console.error("Error deleting brand data", error);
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

    const fetchedLocations = await prisma.locations.findMany({
      where,
      include: {
        adminLogs: {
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

    const locationsWithLatestLog = fetchedLocations.map((location) => {
      const latestLog = location?.adminLogs[0];

      return {
        ...location,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return locationsWithLatestLog;
  } catch (error) {
    console.error("Error fetching locations", error);
    throw error;
  }
}

async function getLocation(id) {
  try {
    const fetchedLocation = await prisma.locations.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    return fetchedLocation;
  } catch (error) {
    console.error("Error fetching Location's Data", error);
    throw error;
  }
}

async function addLocation(data, user) {
  try {
    const { name, abbreviation } = data;

    const createdLocation = await prisma.locations.create({
      data: {
        name,
        abbreviation: abbreviation?.toUpperCase(),
      },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Location ${name} created`,
          updatedLocation: {
            connect: { id: createdLocation?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return createdLocation;
  } catch (error) {
    throw error;
  }
}

async function updateLocation(id, data, user) {
  try {
    const { name, abbreviation } = data;

    const updatedLocation = await prisma.locations.update({
      where: { id },
      data: { name, abbreviation: abbreviation?.toUpperCase() },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Location ${name} updated`,
          updatedLocation: {
            connect: { id: updatedLocation?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return updatedLocation;
  } catch (error) {
    console.error("Error updating Location", error);
    throw error;
  }
}

async function deleteLocation(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedLocation = await tx.locations.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.adminLogs.create({
          data: {
            activity: `Location ${deletedLocation.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedLocation;
    });
  } catch (error) {
    console.error("Error deleting location data", error);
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

    const fetchedOffices = await prisma.offices.findMany({
      where,
      include: {
        adminLogs: {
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

    const officesWithLatestLog = fetchedOffices.map((office) => {
      const latestLog = office?.adminLogs[0];

      return {
        ...office,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return officesWithLatestLog;
  } catch (error) {
    console.error("Error fetching offices", error);
    throw error;
  }
}

async function getOffice(id) {
  try {
    const fetchedOffice = await prisma.offices.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    return fetchedOffice;
  } catch (error) {
    console.error("Error fetching Office's Data", error);
    throw error;
  }
}

async function addOffice(data, user) {
  try {
    const { name, abbreviation } = data;

    const createdOffice = await prisma.offices.create({
      data: {
        name,
        abbreviation: abbreviation?.toUpperCase(),
      },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Office ${name} created`,
          updatedOffice: {
            connect: { id: createdOffice?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return createdOffice;
  } catch (error) {
    throw error;
  }
}

async function updateOffice(id, data, user) {
  try {
    const { name, abbreviation } = data;

    const updatedOffice = await prisma.offices.update({
      where: { id },
      data: { name, abbreviation: abbreviation?.toUpperCase() },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Office ${name} updated`,
          updatedOffice: {
            connect: { id: updatedOffice?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return updatedOffice;
  } catch (error) {
    console.error("Error updating Office", error);
    throw error;
  }
}

async function deleteOffice(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedOffice = await tx.offices.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.adminLogs.create({
          data: {
            activity: `Office ${deletedOffice.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedOffice;
    });
  } catch (error) {
    console.error("Error deleting Office data", error);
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

    const fetchedSuppliers = await prisma.suppliers.findMany({
      where,
      include: {
        adminLogs: {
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

    const suppliersWithLatestLog = fetchedSuppliers.map((office) => {
      const latestLog = office?.adminLogs[0];

      return {
        ...office,
        updatedAt: latestLog?.updatedAt,
        updatedBy: latestLog?.involvedUser?.employee
          ? latestLog?.involvedUser?.employee.firstName +
            " " +
            latestLog?.involvedUser?.employee.lastName
          : "--",
      };
    });

    return suppliersWithLatestLog;
  } catch (error) {
    console.error("Error fetching suppliers", error);
    throw error;
  }
}

async function getSupplier(id) {
  try {
    const fetchedSupplier = await prisma.suppliers.findUnique({
      where: {
        id: parseInt(id),
      },
    });

    return fetchedSupplier;
  } catch (error) {
    console.error("Error fetching Supplier's Data", error);
    throw error;
  }
}

async function addSupplier(data, user) {
  try {
    const { name, contactPerson, contactNumber, email, address } = data;

    const createdSupplier = await prisma.suppliers.create({
      data: {
        name,
        contactPerson,
        contactNumber,
        email,
        address,
      },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Supplier ${name} created`,
          updatedSupplier: {
            connect: { id: createdSupplier?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return createdSupplier;
  } catch (error) {
    throw error;
  }
}

async function updateSupplier(id, data, user) {
  try {
    const { name, contactPerson, contactNumber, email, address } = data;

    const updatedSupplier = await prisma.suppliers.update({
      where: { id },
      data: { name, contactPerson, contactNumber, email, address },
    });

    if (user?.uuid) {
      await prisma.adminLogs.create({
        data: {
          activity: `Supplier ${name} updated`,
          updatedSupplier: {
            connect: { id: updatedSupplier?.id },
          },
          involvedUser: {
            connect: { uuid: user?.uuid },
          },
        },
      });
    }

    return updatedSupplier;
  } catch (error) {
    console.error("Error updating Supplier", error);
    throw error;
  }
}

async function deleteSupplier(id, user) {
  try {
    return await prisma.$transaction(async (tx) => {
      const deletedSupplier = await tx.suppliers.delete({
        where: {
          id: parseInt(id),
        },
      });

      if (user?.uuid) {
        await tx.adminLogs.create({
          data: {
            activity: `Supplier ${deletedSupplier.name} deleted`,
            involvedUser: {
              connect: { uuid: user.uuid },
            },
          },
        });
      }

      return deletedSupplier;
    });
  } catch (error) {
    console.error("Error deleting Supplier data", error);
    throw error;
  }
}

export default {
  getAllDepartments,
  getDepartment,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getAllCategories,
  getCategory,
  addCategory,
  updateCategory,
  deleteCategory,
  getAllBrands,
  getBrand,
  addBrand,
  updateBrand,
  deleteBrand,
  getAllLocations,
  getLocation,
  addLocation,
  updateLocation,
  deleteLocation,
  getAllOffices,
  getOffice,
  addOffice,
  updateOffice,
  deleteOffice,
  getAllSuppliers,
  getSupplier,
  addSupplier,
  updateSupplier,
  deleteSupplier,
};
