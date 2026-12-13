import employeeDao from "./employees-dao.js";

// =====================================================

async function getAllEmployees(
  search,
  departmentId,
  positionId,
  officeId,
  status,
) {
  try {
    const fetchedEmployees = await employeeDao.getAllEmployees(
      search,
      departmentId,
      positionId,
      officeId,
      status,
    );

    return fetchedEmployees;
  } catch (error) {
    throw error;
  }
}

async function addEmployee(data, user) {
  try {
    const newlyCreatedEmployee = await employeeDao.addEmployee(data, user);

    return newlyCreatedEmployee;
  } catch (error) {
    throw error;
  }
}

async function updateEmployee(id, data, user) {
  try {
    const updatedEmployee = await employeeDao.updateEmployee(id, data, user);

    return updatedEmployee;
  } catch (err) {
    console.error("Error with refresh", err);
    throw err;
  }
}

async function revokeRefreshToken(refreshToken) {
  try {
    const hashedRefreshToken = hashRefreshToken(refreshToken);

    const revoked = await employeeDao.revokeRefreshToken(hashedRefreshToken);

    return revoked;
  } catch (err) {
    console.error("Error with refresh", err);
    throw err;
  }
}

export default {
  getAllEmployees,
  addEmployee,
  updateEmployee,
  revokeRefreshToken,
};
