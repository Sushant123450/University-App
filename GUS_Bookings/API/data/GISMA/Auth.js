const { pool } = require("../../config/database");

async function gismaLoginService(matriculationNumber, dateOfBirth) {
    try {
      const [rows] = await pool.execute(
        `SELECT id, CONCAT(firstname, ' ', surname) AS name, email, \`interview type\` AS serviceName
        FROM GismaStudents
        WHERE sno = ? AND \`date of birth\` = ?
        LIMIT 1`,
        [matriculationNumber, dateOfBirth]
      );
      
      if (rows.length > 0) {
        const user = rows[0];
        const serviceName = rows[0].serviceName;
        const serviceId = await getServiceId(serviceName);
        
        return {
          userRecord: {
            id: user.id,
            matriculationNumber,
            dateOfBirth,
            serviceId,  
            email: user.email,
            name: user.name
          }
        };
      } else {
        return { message: 'Invalid matriculation number or date of birth', userRecord: null };
      }
    } catch (error) {
      console.error('Error during login:', error);
      return { message: 'An unexpected error occurred during login.', userRecord: null };
    }
  }

  async function getServiceId(serviceName) {
    try {
      const [rows] = await pool.execute(
        'select serviceId from ServiceMaster where serviceName = ?;',
        [serviceName]
      );
      return rows[0].serviceId || null;
    } catch (error) {
      console.error('Error fetching service ID:', error);
      return null;
    }
  }

  module.exports = {gismaLoginService}