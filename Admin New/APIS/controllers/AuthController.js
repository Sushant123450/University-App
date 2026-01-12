const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");
const { decryptText, hashPassword } = require("../utils/AES");
const mailSender = require("../config/nodemailer");
const crypto = require("crypto");
const { invitationEmailTemplate } = require("../templates/invitationMail.js");
const {
  invitationAcceptedEmailTemplate,
} = require("../templates/AcceptedInviteMail.js");
require("../config/env");

const getRoleId = async (req, res) => {
  const { roleId: userRoleId } = req.user;
  try {
    let result;
    const query = "SELECT id, name FROM Roles WHERE isActive = 1";
    result = await pool.query(query);


    if (result[0].length > 0) {
      return res.status(200).json(result[0]);
    } else {
      return res.status(404).json({ message: "Role not found" });
    }
  } catch (error) {
    console.error("Error in getRoleId:", error.message);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const getAllRoles = async (req, res) => {
  const { roleId: userRoleId } = req.user;


  try {
    const [roles] = await pool.query(`
      SELECT id , name , isActive
      FROM Roles 
      ORDER BY id
    `);

    if (roles.length === 0) {
      return res.status(200).json([]);
    }

    return res.status(200).json(roles);

  } catch (error) {
    console.error("Error in getAllRoles:", error); // Log full error
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const roleStatusUpdate = async (req, res) => {
  const { roleId } = req.params;
  const { userId } = req.user;
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [current] = await connection.query(
      `SELECT isActive FROM Roles WHERE id = ?`,
      [roleId]
    );

    if (current.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Role not found" });
    }

    const currentStatus = current[0].isActive;

    const [roleUpdate] = await connection.query(
      `UPDATE Roles 
       SET isActive = ?, modifiedBy = ?, modifiedAt = NOW()
       WHERE id = ?`,
      [!currentStatus, userId, roleId]
    );

    if (roleUpdate.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Role update failed" });
    }

    const [permUpdate] = await connection.query(
      `UPDATE PermissionsMaster 
       SET isActive = ?
       WHERE roleId = ?`,
      [!currentStatus, roleId]
    );

    const [pageRoleUpdate] = await connection.query(
      `UPDATE PageRoleMappingMaster 
       SET isActive = ?
       WHERE roleId = ?`,
      [!currentStatus, roleId]
    );

    await connection.commit();

    return res.status(200).json({
      message: "Role and related permissions updated successfully",
      details: {
        rolesUpdated: roleUpdate.affectedRows,
        permissionsUpdated: permUpdate.affectedRows,
        pageMappingsUpdated: pageRoleUpdate.affectedRows
      }
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Error updating role status:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};

const getAllSideBarMenuItems = async (req, res) => {
  const { roleId: userRoleId } = req.user;
  try {
    let result;

    const query = "SELECT id, path, label FROM SidebarMenu where path <> '' AND isActive = 1 ORDER BY sequence;"
    result = await pool.query(query);

    if (result[0].length > 0) {
      return res.status(200).json(result[0]);
    } else {
      return res.status(404).json({ message: "Role not found" });
    }
  } catch (error) {
    console.error("Error in getRoleId:", error.message);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const getAllActions = async (req, res) => {
  const { roleId: userRoleId } = req.user;
  try {
    let result;

    const query = "SELECT id, name FROM ActionMaster";
    result = await pool.query(query);

    if (result[0].length > 0) {
      return res.status(200).json(result[0]);
    } else {
      return res.status(404).json({ message: "Actions not found" });
    }
  } catch (error) {
    console.error("Error in getAllActions:", error.message);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const createRole = async (req, res) => {
  const { name, permissions } = req.body;
  const { userId, roleId: userRoleId } = req.user;
  let connection;

  try {

    connection = await pool.getConnection();

    const [existingRoles] = await connection.execute(
      "SELECT id FROM Roles WHERE name = ? LIMIT 1",
      [name]
    );

    if (existingRoles.length > 0) {
      return res.status(409).json({ message: "Role name already exists" });
    }

    await connection.beginTransaction();

    const roleQuery = "INSERT INTO Roles (name, createdBy, isActive) VALUES (?, ?, ?)";
    const [roleResult] = await connection.execute(roleQuery, [name, userId, 1]);
    const newRoleId = roleResult.insertId;

    if (!newRoleId) {
      await connection.rollback();
      return res.status(400).json({ message: "Unable to create role" });
    }

    const pageRoleQuery = "INSERT INTO PageRoleMappingMaster (roleId, pageId, createdBy, isActive) VALUES (?, ?, ?, ?)";
    const pageActionQuery = "INSERT INTO PageActionMappingMaster ( pageId, actionId, createdBy, isActive) VALUES ( ?, ?, ?, ?)";
    const permissionsQuery = "INSERT INTO PermissionsMaster ( roleId, pageActionId, createdBy, isActive) VALUES ( ?, ?, ?, ?)";

    const processedPages = new Set();

    for (const pageId of Object.keys(permissions)) {
      await connection.execute(pageRoleQuery, [newRoleId, pageId, userId, 1]);

      const actionIds = permissions[pageId];

      for (const actionId of actionIds) {
        let pageActionId;

        const [existingRows] = await connection.execute(
          `SELECT id FROM PageActionMappingMaster WHERE pageId = ? AND actionId = ? LIMIT 1`,
          [pageId, actionId]
        );

        const [parentPage] = await connection.execute(
          "SELECT parentId FROM SidebarMenu WHERE id = ? AND isActive = 1 LIMIT 1",
          [pageId]
        );

        if (parentPage.length > 0 && parentPage[0].parentId && !processedPages.has(parentPage[0].parentId)) {

          await connection.execute(pageRoleQuery, [newRoleId, parentPage[0].parentId, userId, 1]);
          processedPages.add(parentPage[0].parentId);

        }

        if (existingRows.length) {
          pageActionId = existingRows[0].id;
        } else {
          const [insertResult] = await connection.execute(
            pageActionQuery,
            [pageId, actionId, userId, 1]
          );
          pageActionId = insertResult.insertId;
        }
        if (pageActionId) {
          await connection.execute(permissionsQuery, [newRoleId, pageActionId, userId, 1]);
        }
      }
    }
    await connection.commit();
    return res.status(201).json({
      message: "Role created successfully",
      roleId: newRoleId
    });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error in createRole:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};

const getRoleDetailsById = async (req, res) => {
  const { id: roleId } = req.params;
  const { roleId: userRoleId } = req.user;

  try {

    // Get role basic info
    const [roleRows] = await pool.execute(
      "SELECT id, name FROM Roles WHERE id = ? AND isActive = 1 LIMIT 1",
      [roleId]
    );

    if (roleRows.length === 0) {
      return res.status(404).json({ message: "Role not found" });
    }

    // Get all permissions (pageId, actionId, action name) for the role
    const [permissionsRows] = await pool.execute(`
      SELECT 
        sm.id AS pageId,
        a.id AS actionId,
        a.name AS actionName
      FROM 
        PermissionsMaster p
      INNER JOIN PageActionMappingMaster pam ON p.pageActionId = pam.id
      INNER JOIN Actions a ON pam.actionId = a.id
      INNER JOIN SidebarMenu sm ON pam.pageId = sm.id
      WHERE 
        p.roleId = ? AND 
        p.isActive = 1 AND 
        pam.isActive = 1 AND 
        a.isActive = 1 AND 
        sm.isActive = 1
    `, [roleId]);

    // Group by pageId
    const permissionMap = new Map();

    for (const row of permissionsRows) {
      if (!permissionMap.has(row.pageId)) {
        permissionMap.set(row.pageId, []);
      }
      permissionMap.get(row.pageId).push({
        id: row.actionId,
        name: row.actionName
      });
    }

    const permissions = Array.from(permissionMap.entries()).map(([pageId, actions]) => ({
      pageId: parseInt(pageId),
      actions
    }));

    return res.status(200).json({
      role: roleRows[0],
      permissions
    });

  } catch (error) {
    console.error("Error in getRoleDetailsById:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


const updateRole = async (req, res) => {
  const { roleId } = req.params;
  const { name, permissions } = req.body;
  const { userId, roleId: userRoleId } = req.user;

  let connection;

  try {

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Check for role name conflict with another role
    const [existingNameCheck] = await connection.execute(
      "SELECT id FROM Roles WHERE name = ? AND id != ? LIMIT 1",
      [name, roleId]
    );

    if (existingNameCheck.length > 0) {
      return res.status(409).json({ message: "Role name already exists" });
    }

    // Update role name
    await connection.execute(
      "UPDATE Roles SET name = ? WHERE id = ?",
      [name, roleId]
    );

    // === Fetch existing mappings for this role ===
    const [existingPageRoles] = await connection.execute(
      "SELECT pageId, isActive FROM PageRoleMappingMaster WHERE roleId = ?",
      [roleId]
    );

    const [existingPermissions] = await connection.execute(
      `SELECT 
         p.id AS permissionId,
         p.isActive AS permissionActive,
         pam.pageId,
         pam.actionId,
         pam.id AS pageActionId
       FROM PermissionsMaster p
       JOIN PageActionMappingMaster pam ON p.pageActionId = pam.id
       WHERE p.roleId = ?`,
      [roleId]
    );

    const processedParentPages = new Set();

    // Build easy lookup maps
    const pageRoleMap = new Map(
      existingPageRoles.map(pr => [String(pr.pageId), pr.isActive])
    );

    const permissionMap = new Map(); // key = pageId:actionId, value = { permissionId, permissionActive, pageActionId }
    for (const row of existingPermissions) {
      permissionMap.set(`${row.pageId}:${row.actionId}`, {
        permissionId: row.permissionId,
        permissionActive: row.permissionActive,
        pageActionId: row.pageActionId
      });
    }

    // Track which page-role and permission entries are still needed
    const requiredPageIds = new Set();
    const requiredPermissionKeys = new Set();

    for (const pageId of Object.keys(permissions)) {
      requiredPageIds.add(pageId);

      // Ensure page-role mapping is active
      if (pageRoleMap.has(pageId)) {
        if (pageRoleMap.get(pageId) === 0) {
          await connection.execute(
            "UPDATE PageRoleMappingMaster SET isActive = 1 WHERE roleId = ? AND pageId = ?",
            [roleId, pageId]
          );
        }
      } else {
        await connection.execute(
          "INSERT INTO PageRoleMappingMaster (roleId, pageId, createdBy, isActive) VALUES (?, ?, ?, ?)",
          [roleId, pageId, userId, 1]
        );
      }

      // Ensure parent page is also included
      const [parentPage] = await connection.execute(
        "SELECT parentId FROM SidebarMenu WHERE id = ? AND isActive = 1 LIMIT 1",
        [pageId]
      );

      if (
        parentPage.length > 0 &&
        parentPage[0].parentId
      ) {
        const parentId = parentPage[0].parentId.toString();

        if (!processedParentPages.has(parentId)) {
          processedParentPages.add(parentId); // ✅ Mark as processed before any DB ops
          requiredPageIds.add(parentId);

          if (pageRoleMap.has(parentId)) {
            if (pageRoleMap.get(parentId) === 0) {
              await connection.execute(
                "UPDATE PageRoleMappingMaster SET isActive = 1 WHERE roleId = ? AND pageId = ?",
                [roleId, parentId]
              );
            }
          } else {
            await connection.execute(
              "INSERT INTO PageRoleMappingMaster (roleId, pageId, createdBy, isActive) VALUES (?, ?, ?, ?)",
              [roleId, parentId, userId, 1]
            );
          }
        }
      }


      // Process actions
      for (const actionId of permissions[pageId]) {
        const key = `${pageId}:${actionId}`;
        requiredPermissionKeys.add(key);

        let pageActionId;

        // Get or insert page-action mapping
        const [existingPageAction] = await connection.execute(
          "SELECT id FROM PageActionMappingMaster WHERE pageId = ? AND actionId = ? LIMIT 1",
          [pageId, actionId]
        );

        if (existingPageAction.length > 0) {
          pageActionId = existingPageAction[0].id;
        } else {
          const [insertResult] = await connection.execute(
            "INSERT INTO PageActionMappingMaster (pageId, actionId, createdBy, isActive) VALUES (?, ?, ?, ?)",
            [pageId, actionId, userId, 1]
          );
          pageActionId = insertResult.insertId;
        }

        // Get or insert permissions
        if (permissionMap.has(key)) {
          const existing = permissionMap.get(key);
          if (existing.permissionActive === 0) {
            await connection.execute(
              "UPDATE PermissionsMaster SET isActive = 1 WHERE id = ?",
              [existing.permissionId]
            );
          }
        } else {
          await connection.execute(
            "INSERT INTO PermissionsMaster (roleId, pageActionId, createdBy, isActive) VALUES (?, ?, ?, ?)",
            [roleId, pageActionId, userId, 1]
          );
        }
      }
    }

    // === DEACTIVATE old page-role mappings ===
    for (const [pageId, isActive] of pageRoleMap.entries()) {
      if (!requiredPageIds.has(pageId) && isActive === 1) {
        await connection.execute(
          "UPDATE PageRoleMappingMaster SET isActive = 0 WHERE roleId = ? AND pageId = ?",
          [roleId, pageId]
        );
      }
    }

    // === DEACTIVATE old permissions ===
    for (const [key, { permissionId, permissionActive }] of permissionMap.entries()) {
      if (!requiredPermissionKeys.has(key) && permissionActive === 1) {
        await connection.execute(
          "UPDATE PermissionsMaster SET isActive = 0 WHERE id = ?",
          [permissionId]
        );
      }
    }

    await connection.commit();

    return res.status(200).json({
      message: "Role updated successfully",
      roleId
    });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error in updateRole:", error.message);
    return res.status(500).json({ message: "Server error", error: error.message });
  } finally {
    if (connection) connection.release();
  }
};


const login = async (req, res) => {
  const { email, password } = req.body;

  const decryptedEmail = decryptText(email, process.env.SECRET_KEY);
  const decryptedPassword = decryptText(password, process.env.SECRET_KEY);

  if (!decryptedEmail || !decryptedPassword) {
    return res.status(400).json({
      success: false,
      message: "Email and Password are required.",
    });
  }

  const hashedPassword = hashPassword(decryptedPassword);
  try {
    const [rows] = await pool.query(
      `SELECT 
         id,
         roleId,
         fullName,
         email,
         isEmailVerified,
         forcePassChange,
         JSON_OBJECT(
           'id', id,
           'roleId', roleId,
           'fullName', fullName,
           'email', email,
           'isEmailVerified',isEmailVerified,
           'forcePassChange', CAST(forcePassChange AS UNSIGNED)
         ) AS user_record,
         'Login successful' AS message
       FROM Users
       WHERE email = ? AND password = ? AND isActive = 1
       LIMIT 1`,
      [decryptedEmail, hashedPassword]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const userRecord = rows[0].user_record;

    console.log(userRecord);
    if (userRecord.isEmailVerified != 1) {
      await sendVerifyEmail(
        userRecord.email,
        userRecord.fullName,
        userRecord.id
      );
      return res.status(401).json({
        success: false,
        message: "email not verified",
      });
    }

    const token = jwt.sign(
      {
        userId: userRecord.id,
        email: userRecord.email,
        name: userRecord.fullName,
        roleId: userRecord.roleId,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    if (userRecord.forcePassChange == 1) {
      return res.status(200).json({
        success: true,
        data: { token },
        message: "Login successful, Password Change Required",
        forcePassChange: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: { token },
      message: "Login successful",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred.",
      error: error.message,
    });
  }
};

const SignupUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const decryptedEmail = decryptText(email, process.env.SECRET_KEY);

    const decryptedPassword = decryptText(password, process.env.SECRET_KEY);

    const hashedPassword = hashPassword(decryptedPassword);

    if (!name || !decryptedEmail || !decryptedPassword) {
      return res
        .status(400)
        .json({ message: "All mandatory fields are required." });
    }
    const [existingUser] = await pool.execute(
      "SELECT COUNT(*) AS userCount FROM Users WHERE email = ?;",
      [decryptedEmail]
    );

    if (existingUser[0].userCount > 0) {
      return res.status(400).json({ message: "Email already exists. Please try logging in." });
    }

    const newUser = {
      fullName: name,
      email: decryptedEmail,
      isEmailVerified: 0,
      password: hashedPassword,
      roleId: 2,
    };

    const [result] = await pool.execute(
      "INSERT INTO Users (fullName, email, password, roleId, isEmailVerified)VALUES (?, ?, ?, ?, ?);",
      [
        newUser.fullName,
        newUser.email,
        newUser.password,
        newUser.roleId,
        newUser.isEmailVerified,
      ]
    );
    // console.log(result)
    const userId = result.insertId;

    if (userId) {
      await sendVerifyEmail(newUser.email, newUser.fullName, userId);
      return res.status(201).json({ message: "User created successfully.Verify email sent successfully" });
    } else {
      return res.status(400).json({ message: "user creation unsuccessful" });
    }

  } catch (error) {
    console.error("Error creating user:", error.message);
    return res.status(500).json({ message: error.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Check token validity
    const [rows] = await pool.query(
      `SELECT userId FROM VerifyToken
       WHERE token = ? AND isActive = 1 AND expiresAt > NOW()
       LIMIT 1`,
      [token]
    );

    const userId = rows.length > 0 ? rows[0].userId : null;
    const tokenValid = !!userId;

    if (!tokenValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification token",
      });
    }

    // Update the user to mark as verified
    await pool.query(`UPDATE Users SET isEmailVerified = 1 WHERE id = ?`, [
      userId,
    ]);

    // Deactivate the token to prevent reuse
    await pool.query(`UPDATE VerifyToken SET isActive = 0 WHERE token = ?`, [
      token,
    ]);

    // Return success response
    return res.status(200).json({
      success: true,
      message: "Email Verified Successfully",
    });
  } catch (error) {
    console.error("Error verifying email:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const [rows] = await pool.execute("CALL FindUser(?)", [email]);

    if (rows[0] == []) {
      return res.status(400).json({
        success: false,
        message: "Email is not registered",
      });
    }

    await sendPasswordResetEmail(email, rows[0][0].id);

    return res.status(200).json({
      success: true,
      message: "Link send",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "An unexpected error occurred.",
      error: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { newPassword, token } = req.body;

    const modifiedToken = token.token.replace(":", "");

    const [tokenResult] = await pool.execute(
      "CALL VerifyToken(?, @outputUserId, @outputTokenValid)",
      [modifiedToken]
    );

    const [result] = await pool.query(
      "SELECT @outputUserId AS userId, @outputTokenValid AS tokenValid"
    );

    if (result.length === 0 || result[0].userId === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token",
      });
    }

    const { userId, tokenValid } = result[0];

    if (!tokenValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token",
      });
    }

    const hashedPassword = hashPassword(newPassword);

    await pool.execute("CALL ResetPassword(?, ?, ?)", [
      userId,
      modifiedToken,
      hashedPassword,
    ]);

    return res.status(200).json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred",
    });
  }
};

const setPassword = async (req, res) => {
  try {
    const { password } = req.body;
    const { userId } = req.user;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Token and Password are required.",
      });
    }

    const decryptedPassword = decryptText(password);
    const hashedPassword = hashPassword(decryptedPassword);

    await pool.execute(
      "UPDATE Users SET password = ?, forcePassChange = 0 WHERE id = ?",
      [hashedPassword, userId]
    );

    return res.status(200).json({
      success: true,
      message: "Password has been set successfully",
    });
  } catch (error) {
    console.error("Error setting password:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const { userId } = req.user;

    if (oldPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Old and New password can not be same.",
      });
    }
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Old and new password are required.",
      });
    }

    const decryptedOldPassword = decryptText(oldPassword);
    const oldHashedPassword = hashPassword(decryptedOldPassword);

    // Fetch current hashed password from DB
    const [rows] = await pool.execute(
      "SELECT COUNT(*) as count FROM Users WHERE id = ? AND password = ?",
      [userId, oldHashedPassword]
    );

    if (rows[0].count === 0) {
      return res.status(404).json({
        success: false,
        message: "Old password is incorrect.",
      });
    }


    const decryptedNewPassword = decryptText(newPassword);
    const newHashedPassword = await hashPassword(decryptedNewPassword);

    await pool.execute(
      "UPDATE Users SET password = ?, forcePassChange = 0 WHERE id = ?",
      [newHashedPassword, userId]
    );

    return res.status(200).json({
      success: true,
      message: "Password has been changed successfully.",
    });
  } catch (error) {
    console.error("Error changing password:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred.",
    });
  }
};

const InviteUser = async (req, res) => {
  console.log("Invite User called");

  const { email, fullName, roleId } = req.body;
  const { userId } = req.user;

  if (!email || !fullName) {
    return res.status(400).json({ message: "Email and full name are required" });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existingUsers] = await connection.query(
      `SELECT id FROM Users WHERE email = ?`,
      [email.toLowerCase()]
    );

    let newUserId;

    if (existingUsers.length > 0) {
      const existingUserId = existingUsers[0].id;

      const [activeInvites] = await connection.query(
        `SELECT * FROM InvitationToken WHERE userId = ? AND expiresAt > NOW() AND isActive = 1`,
        [existingUserId]
      );

      if (activeInvites.length > 0) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({
          message: "An invitation has already been sent and is still active.",
        });
      }

      newUserId = existingUserId;
    } else {
      const [result] = await connection.query(
        `INSERT INTO Users (fullName, email, roleId, createdBy, isActive, isEmailVerified) VALUES (?, ?, ?, ?, 0, 0)`,
        [fullName, email, roleId, userId]
      );
      newUserId = result.insertId;

      if (!newUserId) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({ message: "Failed to create user." });
      }
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    const inviteLink = `${process.env.UI_URL}/invite/${token}?email=${encodeURIComponent(email)}`;

    try {
      console.log("Invitation Sent to", newUserId);
      await mailSender(
        email,
        "You're Invited to GGG Admin Portal!",
        invitationEmailTemplate(fullName, inviteLink)
      );
    } catch (error) {
      await connection.rollback();
      connection.release();
      console.error("Error sending email:", error);
      return res.status(400).json({ message: "Error sending the mail", error });
    }

    await connection.execute(
      `INSERT INTO InvitationToken (userId, token, expiresAt, isActive) VALUES (?, ?, ?, 1)`,
      [newUserId, token, expiry]
    );

    await connection.commit();
    res.status(201).json({ message: "Invitation sent successfully", inviteLink });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
  } finally {
    connection.release();
  }
};

const acceptInvite = async (req, res) => {
  console.log("Accept Invite called");

  const { token } = req.params;
  const { newPassword } = req.body;

  if (!token || !newPassword) return res.status(400).json({ message: "Invalid request" });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [tokens] = await connection.query(
      `SELECT * FROM InvitationToken WHERE token = ? AND expiresAt > NOW() AND isActive = 1`,
      [token]
    );

    if (tokens.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ message: "Invalid or expired token." });
    }

    const invitation = tokens[0];

    const [users] = await connection.query(`SELECT * FROM Users WHERE id = ?`, [
      invitation.userId
    ]);

    if (users.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ message: "User not found." });
    }

    const user = users[0];
    const unencyrptedNewPassword = decryptText(newPassword, process.env.SECRET_KEY);
    const hashedPassword = hashPassword(unencyrptedNewPassword);

    await connection.query(
      `UPDATE Users SET password = ?, isActive = 1, forcePassChange = 0, isEmailVerified = 1 WHERE id = ?`,
      [hashedPassword, user.id]
    );

    // try {
    //   console.log("Sending acceptance email to:", user.email);
    //   // await mailSender(
    //   //   user.email,
    //   //   "Your Invitation Has Been Accepted | GGG Admin Portal",
    //   //   invitationAcceptedEmailTemplate(user.email, user.fullName, tempPassword)
    //   // );
    // } catch (error) {
    //   await connection.rollback();
    //   connection.release();
    //   console.error("Error sending email:", error);
    //   return res.status(400).json({ message: "Error sending the mail", error });
    // }

    await connection.query(`UPDATE InvitationToken SET isActive = 0 WHERE id = ?`, [
      invitation.id
    ]);

    await connection.commit();
    return res.status(200).json({
      message: "Invitation accepted. New password has been set.",
    })

  } catch (err) {
    await connection.rollback();
    console.error("Error accepting invite:", err);
    res.status(500).json({ message: "Internal Server Error" });
  } finally {
    connection.release();
  }
};

// const acceptInvite = async (req, res) => {
//   console.log("Accept Invite called");

//   const { token } = req.params;
//   if (!token) return res.status(400).json({ message: "Invitation token is required." });

//   const connection = await pool.getConnection();
//   try {
//     await connection.beginTransaction();

//     const [tokens] = await connection.query(
//       `SELECT * FROM InvitationToken WHERE token = ? AND expiresAt > NOW() AND isActive = 1`,
//       [token]
//     );

//     if (tokens.length === 0) {
//       await connection.rollback();
//       connection.release();
//       return res.status(400).json({ message: "Invalid or expired token." });
//     }

//     const invitation = tokens[0];

//     const [users] = await connection.query(`SELECT * FROM Users WHERE id = ?`, [
//       invitation.userId
//     ]);

//     if (users.length === 0) {
//       await connection.rollback();
//       connection.release();
//       return res.status(404).json({ message: "User not found." });
//     }

//     const user = users[0];
//     const tempPassword = crypto.randomBytes(6).toString("hex");
//     const hashedPassword = hashPassword(tempPassword);

//     await connection.query(
//       `UPDATE Users SET password = ?, isActive = 1, forcePassChange = 1, isEmailVerified = 1 WHERE id = ?`,
//       [hashedPassword, user.id]
//     );

//     try {
//       console.log("Sending acceptance email to:", user.email);
//       await mailSender(
//         user.email,
//         "Your Invitation Has Been Accepted | GGG Admin Portal",
//         invitationAcceptedEmailTemplate(user.email, user.fullName, tempPassword)
//       );
//     } catch (error) {
//       await connection.rollback();
//       connection.release();
//       console.error("Error sending email:", error);
//       return res.status(400).json({ message: "Error sending the mail", error });
//     }

//     await connection.query(`UPDATE InvitationToken SET isActive = 0 WHERE id = ?`, [
//       invitation.id
//     ]);

//     await connection.commit();
//     res.status(200).json({
//       message: "Invitation accepted. Temporary password has been sent to email."
//     });
//   } catch (err) {
//     await connection.rollback();
//     console.error("Error accepting invite:", err);
//     res.status(500).json({ message: "Internal Server Error" });
//   } finally {
//     connection.release();
//   }
// };


const generateOpenInvite = async (req, res) => {
  const { maxUse, expireValue, expireUnit, roleId } = req.body;
  const { userId } = req.user;

  if (!maxUse || !expireValue || !expireUnit) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  const unitsToMilliseconds = {
    hour: 3600000,
    day: 86400000,
    week: 604800000,
    month: 2592000000, // approx 30 days
    year: 31536000000,
  };

  try {
    const [activeInvites] = await pool.execute(
      `SELECT COUNT(*) AS activeCount FROM OpenInvite 
       WHERE created_by = ? AND isActive = 1 AND expiresAt > NOW()`,
      [userId]
    );

    if (activeInvites[0].activeCount >= 5) {
      return res.status(403).json({
        message: "You can only have up to 5 active invites at a time.",
      });
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + expireValue * (unitsToMilliseconds[expireUnit] || 0)
    );

    const inviteToken = crypto.randomBytes(16).toString("hex");

    const [result] = await pool.execute(
      `INSERT INTO OpenInvite (inviteToken, maxUse, isActive, expiresAt, created_by, roleId)
       VALUES (?, ?, 1, ?, ?,?)`,
      [inviteToken, maxUse, expiresAt, userId, roleId]
    );

    if (!result || !result.insertId) {
      console.error("Insert failed, no insertId returned");
      return res.status(500).json({ message: "Invite creation failed" });
    }

    const inviteLink = `${process.env.UI_URL}/register?token=${inviteToken}`;

    res.status(200).json({
      message: "Open invite created successfully.",
      inviteLink,
      expiresAt,
    });
  } catch (err) {
    console.error("Error generating invite:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const registerUsingOpenInvite = async (req, res) => {
  const { openInviteToken } = req.params;
  const { name, email, password } = req.body;
  // console.log(name, email, password, openInviteToken);

  const connection = await pool.getConnection();

  try {
    if (!openInviteToken) {
      return res.status(400).json({ message: "Open invite token is missing." });
    }

    const decryptedEmail = decryptText(email, process.env.SECRET_KEY)
      .trim()
      .toLowerCase();
    const decryptedPassword = decryptText(password, process.env.SECRET_KEY);

    if (!name || !decryptedEmail || !decryptedPassword) {
      return res
        .status(400)
        .json({ message: "All mandatory fields are required." });
    }

    const [existingUsers] = await connection.execute(
      "SELECT id FROM Users WHERE email = ?",
      [decryptedEmail]
    );

    if (existingUsers.length > 0) {
      return res
        .status(409)
        .json({ message: "User with this email already exists." });
    }

    const [inviteRows] = await connection.execute(
      "SELECT * FROM OpenInvite WHERE inviteToken = ?  AND maxUse > 0 AND expiresAt > NOW() FOR UPDATE",
      [openInviteToken]
    );

    if (inviteRows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid or expired invite link." });
    }

    const invite = inviteRows[0];
    const hashedPassword = hashPassword(decryptedPassword);

    const newUser = {
      fullName: name,
      email: decryptedEmail,
      password: hashedPassword,
      roleId: invite.roleId || 2,
      isEmailVerified: 0,
    };

    await connection.beginTransaction();

    const [userResult] = await connection.execute(
      `INSERT INTO Users (
         fullName, email, password, isEmailVerified,
         roleId, createdBy, isActive, forcePassChange
       ) VALUES (?, ?, ?, ?, ?, 0, 1, 0);`,
      [
        newUser.fullName,
        newUser.email,
        newUser.password,
        newUser.isEmailVerified,
        newUser.roleId,
      ]
    );

    const userId = userResult.insertId;

    await connection.execute(
      "UPDATE OpenInvite SET maxUse = maxUse - 1 WHERE inviteToken = ?",
      [openInviteToken]
    );

    await connection.execute(
      "UPDATE OpenInvite SET isActive = 0 WHERE inviteToken = ? AND maxUse <= 0",
      [openInviteToken]
    );

    await connection.execute(
      `INSERT INTO OpenInviteUserMapping (openInviteId, userId) VALUES (?, ?)`,
      [invite.id, userId]
    );
    await sendVerifyEmail(newUser.email, newUser.fullName, userId);
    await connection.commit();

    // Optionally send verification email
    // await sendVerificationEmail(decryptedEmail, userId);

    return res.status(201).json({ message: "User registered successfully." });
  } catch (error) {
    await connection.rollback();
    console.error("Transaction error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  } finally {
    connection.release();
  }
};

const getOpenInviteLinks = async (req, res) => {
  const { userId } = req.user;

  try {
    await pool.execute(
      `UPDATE OpenInvite
      SET isActive = 0
      WHERE isActive = 1 AND (expiresAt < NOW() OR maxUse <= 0)`
    );
    const [rows] = await pool.execute(
      `SELECT 
          oi.id,
         oi.inviteToken,
         oi.maxUse,
         oi.expiresAt,
         r.name as roleName
       FROM OpenInvite oi
       LEFT JOIN Roles r ON oi.roleId = r.id
       WHERE oi.created_by = ? AND oi.isActive = 1`,
      [userId]
    );

    const links = rows.map((row) => ({
      id: row.id,
      openInviteLink: `${process.env.UI_URL}/register?token=${row.inviteToken}`,
      maxUse: row.maxUse,
      expiresAt: row.expiresAt,
      roleName: row.roleName,
    }));

    return res.status(200).json(links);
  } catch (error) {
    console.error("Error fetching open invite links:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const cancelOpenInviteLinks = async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;
  // console.log(req);

  if (!id || isNaN(id)) {
    return res.status(400).json({ message: "Invalid or missing invite ID." });
  }

  try {
    const [rows] = await pool.execute(
      `UPDATE OpenInvite
       SET isActive = 0, modified_by = ?, modified_at = NOW()
       WHERE id = ? AND isActive = 1`,
      [userId, id]
    );

    if (rows.affectedRows === 0) {
      return res.status(404).json({ message: "Open invite link not found or already inactive." });
    }

    return res.status(200).json({ message: "Open invite link cancelled successfully." });
  } catch (error) {
    console.error("Error cancelling open invite link:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const sendVerifyEmail = async (email, fullName, userId) => {
  try {
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    try {
      const [existingTokenRows] = await pool.query(
        `SELECT * FROM VerifyToken
         WHERE userId = ? AND isActive = 1 AND expiresAt > NOW()
         LIMIT 1`,
        [userId]
      );

      if (existingTokenRows.length > 0) {
        // If an active token exists, do not send a new token
        console.log(`User ${userId} already has an active verification token.`);
        return {
          success: false,
          message: "An active verification token already exists.",
        };
      }

      await pool.execute(
        `INSERT INTO VerifyToken (userId, token, expiresAt, isActive) VALUES (?, ?, ?, 1)`,
        [userId, token, expiresAt]
      );
    } catch (dbError) {
      console.error(
        "Database error while inserting verification token:",
        dbError
      );
      throw new Error("Database error: Failed to store verification token.");
    }

    const emailContent = `
      Hi ${fullName},
      
      Please verify your email address by clicking the link below:
      ${process.env.UI_URL}/email-verify/${token}?email=${encodeURIComponent(
      email
    )}
      
      This link will expire in 24 hours.
    `;

    try {
      await mailSender(email, "Verify Your Email", emailContent);
      console.log(`Verification email sent to ${email}`);
    } catch (emailError) {
      console.error("Email sending error:", emailError);
      throw new Error(
        "Email sending failed: Unable to send verification email."
      );
    }

    console.log(`Verification email sent to ${email}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to send verification email:", error);
    throw error;
  }
};

module.exports = {
  login,
  SignupUser,
  // signup,
  // requestOtp,
  // verifyOtp,
  resetPassword,
  forgotPassword,
  verifyEmail,
  setPassword,
  changePassword,
  InviteUser,
  acceptInvite,
  getRoleId,
  generateOpenInvite,
  registerUsingOpenInvite,
  getOpenInviteLinks,
  cancelOpenInviteLinks,
  getAllRoles,
  getAllSideBarMenuItems,
  getAllActions,
  roleStatusUpdate,
  createRole,
  getRoleDetailsById,
  updateRole
};
