const { pool } = require('../config/database');

const getSidebarMenu = async (userId) => {
  try {

    const [user] = await pool.execute("Select roleId from Users WHERE id = ? AND isActive = 1;", [userId])
    const { roleId } = user[0];

    const query =
      `SELECT sm.id, sm.label, sm.icon, sm.path, sm.actionId, sm.parentId
        FROM SidebarMenu sm
        JOIN PageRoleMappingMaster pr ON pr.pageId = sm.id
        WHERE pr.roleId = ?
        AND sm.sequence IS NOT NULL
        ORDER BY sm.sequence`;
    // AND sm.isActive = 1 
    // AND pr.isActive = 1 

    const [items] = await pool.execute(query, [roleId]);

    if (!items || items.length === 0) {
      return null;
    }
    return items;
  } catch (error) {
    console.error('Error fetching menu items:', error.message);
  }
};

module.exports = { getSidebarMenu };
