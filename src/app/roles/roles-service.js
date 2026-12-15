import rolesDao from "./roles-dao.js";
import "dotenv/config";

// =====================================================

async function getAllRoles(search) {
  try {
    const roles = await rolesDao.getAllRoles(search);

    return roles;
  } catch (error) {
    throw error;
  }
}

async function getRole(id) {
  try {
    const role = await rolesDao.getRole(id);

    return role;
  } catch (error) {
    throw error;
  }
}

async function addRole(data, user) {
  try {
    const addedRole = await rolesDao.addRole(data, user);

    return addedRole;
  } catch (error) {
    throw error;
  }
}

async function updateRole(id, data, user) {
  try {
    const updatedRole = await rolesDao.updateRole(id, data, user);

    return updatedRole;
  } catch (err) {
    console.error("Error updating role", err);
    throw err;
  }
}

async function deleteRole(id, user) {
  try {
    const deletedRole = await rolesDao.deleteRole(id, user);

    return deletedRole;
  } catch (err) {
    console.error("Error with deleting role", err);
    throw err;
  }
}

export default {
  getAllRoles,
  getRole,
  addRole,
  updateRole,
  deleteRole,
};
