import phtimezone from "../../middlewares/phtimezone.js";

import { prisma } from "../../config/prisma.js";
const { formatToPHTime } = phtimezone;

async function getAllCategories() {
  try {
    const fetchedCategories = await prisma.categories.findMany();

    return fetchedCategories;
  } catch (error) {
    console.error("Error fetching categories", error);
    throw error;
  }
}

async function createUser(data) {
  try {
    const {
      roles,
      positions,
      dateHired,
      sign,
      initial,
      faceData,
      faceDescriptor,
      faceDataFront,
      faceDataLeft,
      faceDataRight,
      faceDataTilt,
      faceDescriptorFront,
      faceDescriptorLeft,
      faceDescriptorRight,
      faceDescriptorTilt,
      ...otherUserDetails
    } = data;

    const result = await prisma.$transaction(async (trans) => {
      const createdUser = await trans.users.create({
        data: {
          ...otherUserDetails,
          dateHired: formatToPHTime(dateHired),
        },
      });

      await trans.userroles.createMany({
        data: roles.map((roleId) => ({
          userId: createdUser.uid,
          roleId,
        })),
      });

      await trans.userpositions.createMany({
        data: positions.map((position) => ({
          userId: createdUser.uid,
          position,
        })),
      });

      // Create face recognition record if face data is provided
      if (
        faceData ||
        faceDescriptor ||
        faceDataFront ||
        faceDataLeft ||
        faceDataRight ||
        faceDataTilt ||
        faceDescriptorFront ||
        faceDescriptorLeft ||
        faceDescriptorRight ||
        faceDescriptorTilt
      ) {
        await trans.facedata.create({
          data: {
            userId: createdUser.uid,
            faceData,
            faceDescriptor,
            faceDataFront,
            faceDataLeft,
            faceDataRight,
            faceDataTilt,
            faceDescriptorFront,
            faceDescriptorLeft,
            faceDescriptorRight,
            faceDescriptorTilt,
          },
        });
      }

      return createdUser;
    });

    return result;
  } catch (error) {
    throw error;
  }
}

async function updateUser(uid, data) {
  try {
    const {
      editor,
      newPassword,
      roles,
      positions,
      dateHired,
      sign,
      initial,
      changePass,
      clearExistingFaceData,
      faceData,
      faceDescriptor,
      faceDataFront,
      faceDataLeft,
      faceDataRight,
      faceDataTilt,
      faceDescriptorFront,
      faceDescriptorLeft,
      faceDescriptorRight,
      faceDescriptorTilt,
      ...otherUserDetails
    } = data;

    // console.log(data);

    const usersRoles = await prisma.userroles.findMany({
      where: {
        userId: uid,
      },
    });

    const usersPositions = await prisma.userpositions.findMany({
      where: {
        userId: uid,
      },
    });

    const updatedUser = await prisma.$transaction(async (trans) => {
      // 1. Update the user's main data
      const updated = await trans.users.update({
        where: { uid: uid },
        data: {
          ...otherUserDetails,
          dateHired: formatToPHTime(dateHired),
          ...(changePass !== undefined && { changePass: parseInt(changePass) }),
        },
      });

      const existingRolesCount = usersRoles.length;
      const newRolesCount = roles.length;

      // 2. Update existing roles
      const minCount = Math.min(existingRolesCount, newRolesCount);
      for (let i = 0; i < minCount; i++) {
        if (usersRoles[i].userId === uid && usersRoles[i].roleId !== roles[i]) {
          await trans.userroles.update({
            where: { id: usersRoles[i].id },
            data: { roleId: roles[i] },
          });
        }
      }

      // 3. Delete extra old roles if there are more existing than new
      if (existingRolesCount > newRolesCount) {
        for (let i = newRolesCount; i < existingRolesCount; i++) {
          await trans.userroles.delete({
            where: { id: usersRoles[i].id },
          });
        }
      }

      // 4. Add new roles if there are more new than existing
      if (newRolesCount > existingRolesCount) {
        for (let i = existingRolesCount; i < newRolesCount; i++) {
          await trans.userroles.create({
            data: {
              roleId: roles[i],
              userId: uid, // Make sure to associate with the user
            },
          });
        }
      }

      // 5. Do the same for positions
      const existingPositionsCount = usersPositions.length;
      const newPositionsCount = positions.length;

      const minPositionCount = Math.min(
        existingPositionsCount,
        newPositionsCount,
      );

      for (let i = 0; i < minPositionCount; i++) {
        if (
          usersPositions[i].userId === uid &&
          usersPositions[i].position !== positions[i]
        ) {
          await trans.userpositions.update({
            where: { id: usersPositions[i].id },
            data: { position: positions[i] },
          });
        }
      }

      if (existingPositionsCount > newPositionsCount) {
        for (let i = newPositionsCount; i < existingPositionsCount; i++) {
          await trans.userpositions.delete({
            where: { id: usersPositions[i].id },
          });
        }
      }

      if (newPositionsCount > existingPositionsCount) {
        for (let i = existingPositionsCount; i < newPositionsCount; i++) {
          await trans.userpositions.create({
            data: {
              userId: uid, // Make sure to associate with the user
              position: positions[i],
            },
          });
        }
      }

      // 6. Handle face recognition data
      if (clearExistingFaceData === "true") {
        // Delete existing face recognition data
        await trans.facedata.deleteMany({
          where: { userId: uid },
        });
      } else if (
        faceData ||
        faceDescriptor ||
        faceDataFront ||
        faceDataLeft ||
        faceDataRight ||
        faceDataTilt ||
        faceDescriptorFront ||
        faceDescriptorLeft ||
        faceDescriptorRight ||
        faceDescriptorTilt
      ) {
        // Update or create face recognition data
        await trans.facedata.upsert({
          where: { userId: uid },
          update: {
            faceData,
            faceDescriptor,
            faceDataFront,
            faceDataLeft,
            faceDataRight,
            faceDataTilt,
            faceDescriptorFront,
            faceDescriptorLeft,
            faceDescriptorRight,
            faceDescriptorTilt,
          },
          create: {
            userId: uid,
            faceData,
            faceDescriptor,
            faceDataFront,
            faceDataLeft,
            faceDataRight,
            faceDataTilt,
            faceDescriptorFront,
            faceDescriptorLeft,
            faceDescriptorRight,
            faceDescriptorTilt,
          },
        });
      }

      return updated;
    });

    return updatedUser;
  } catch (error) {
    console.error("Error updating user", error);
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

async function getAllDepartments() {
  try {
    const fetchedDepartments = await prisma.departments.findMany();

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

async function getAllBrands() {
  try {
    const fetchedBrands = await prisma.brands.findMany();

    return fetchedBrands;
  } catch (error) {
    console.error("Error fetching brands", error);
    throw error;
  }
}

async function getAllLocations() {
  try {
    const fetchedLocations = await prisma.locations.findMany();

    return fetchedLocations;
  } catch (error) {
    console.error("Error fetching locations", error);
    throw error;
  }
}

async function getAllOffices() {
  try {
    const fetchedOffices = await prisma.offices.findMany();

    return fetchedOffices;
  } catch (error) {
    console.error("Error fetching offices", error);
    throw error;
  }
}

async function getAllSuppliers() {
  try {
    const fetchedSupplierss = await prisma.suppliers.findMany();

    return fetchedSupplierss;
  } catch (error) {
    console.error("Error fetching suppliers", error);
    throw error;
  }
}

export default {
  getAllCategories,
  createUser,
  updateUser,
  getAllUsers,
  getAllDepartments,
  getUserById,
  deleteUserById,
  getAllBrands,
  getAllLocations,
  getAllOffices,
  getAllSuppliers,
};
