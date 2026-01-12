const { pool } = require('../config/database');

const getSharePointListId = async (serviceId) => {
    try {
      const query = `
        SELECT 
          l.listId, lfm.logicalField, lfm.sharepointField
        FROM 
          ListMaster l
        JOIN 
          ServiceListMappings slm ON slm.listId = l.id
        JOIN 
          ServiceMaster sm ON sm.serviceId = ?
        JOIN 
          ListFieldsMapping lfm ON l.id = lfm.listId
        WHERE 
          slm.serviceId = sm.Id;
      `;
  
      const [rows] = await pool.execute(query, [serviceId]);
  
      if (!rows || rows.length === 0) {
        return null;
      }
  
      const listId = rows[0].listId;
      const fields = rows.map(row => ({
        [row.logicalField]: row.sharepointField
      }));
  
      return {
        listId,
        fields
      };
    } catch (error) {
      console.error("Error fetching list id:", error.message);
      return null;
    }
  };

module.exports = {getSharePointListId};
