const { pool } = require('../config/database');

const GetPermissions = async (userId, path) => {
  try {
    const [user] = await pool.execute("Select roleId from Users WHERE id = ? AND isActive = 1;", [userId])
    const { roleId } = user[0];
    const query = 'SELECT pam.actionId FROM PermissionsMaster pm JOIN PageActionMappingMaster pam ON pm.pageActionId = pam.id JOIN SidebarMenu sbm ON pam.pageId = sbm.id WHERE pm.roleId = ? and sbm.path=? and pam.isActive = ? and pm.isActive = 1 and sbm.isActive = 1';
    const [rows] = await pool.execute(query, [roleId, path, 1]);
    if (rows.length === 0) {
      return [];
    }
    return rows;
  } catch (error) {
    console.error('Error fetching roles:', error.message);
  }
};

module.exports = { GetPermissions };