const { log } = require('winston');
const { pool } = require('../config/database');

const getAllActiveRoles = async () => {
  try {
    const query = 'CALL GetRoles ()';



    const [rows] = await pool.execute(query);

    const roles = rows[0];

    if (!roles || roles.length === 0) {
      return null;
    }


    return roles;
  } catch (error) {
    console.error('Error fetching roles:', error.message);

    if (error.sqlState === '45000') {
      return null;
    }
    throw new Error('Error fetching roles: ' + error.message);
  }
};

module.exports = { getAllActiveRoles };
