const { pool } = require("../config/database");

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT 
               u.id,
               u.fullName,
               u.email,
               u.roleId,
               r.name AS roleName
             FROM Users u
             JOIN Roles r ON u.roleId = r.id;`
        );

        return res.json(rows);
    } catch (error) {
        console.error("Error fetching users:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.editUser = async (req, res) => {
    const { id, fullName, email, mobile, roleId, isActive } = req.body;
    const modifiedBy = req.user?.userId || null;

    try {

        // Correct the query to match the procedure
        await pool.query(
            `UPDATE Users 
         SET fullName = ?, email = ?, mobile = ?, roleId = ?, isActive = ?, modifiedBy = ?, modifiedAt = NOW() 
         WHERE id = ?`,
            [fullName, email, mobile, roleId, isActive, modifiedBy, id]
        );

        res.json({ message: "User updated successfully" });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
