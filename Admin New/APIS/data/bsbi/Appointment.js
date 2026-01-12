const { pool } = require("../../config/database");
const { getToken } = require("../../utils/helper/token");
const { SharepointListUpdateURL } = require("../../utils/helper/global");
const axios = require("axios");
const { getSharePointListId } = require("../List");

const fetchBsbiAppointments = async ({
  sno,
  email,
  currentPage = 1,
  limit,
  sortField = 'id',
  sortOrder = 'DESC',
}) => {
  const lmt = Math.max(parseInt(limit) || 10, 1);
  const offset = Math.max((parseInt(currentPage, 10) - 1) * lmt, 0);

  const [columnsResult] = await pool.execute(`SHOW COLUMNS FROM BsbiStudents`);
  const allColumns = columnsResult.map(col => col.Field);
  const excludedColumns = ['id', 'created_at', 'modified_at'];
  const selectedColumns = allColumns.filter(col => !excludedColumns.includes(col));
  const allowedColumns = selectedColumns;

  const safeSortField = allowedColumns.includes(sortField) ? sortField : allowedColumns[0];
  const safeSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

  const whereConditions = ['b.isActive = 1'];
  const params = [];

  if (sno) {
    whereConditions.push('sno LIKE ?');
    params.push(`%${sno.trim()}%`);
  }
  if (email) {
    whereConditions.push('Email_Address LIKE ?');
    params.push(`%${email.trim()}%`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  const selectedColumnString = selectedColumns.map(col => `\`${col}\``).join(', ');

  const dataQuery = `
    SELECT b.id, s.First_Name as firstname, s.Surname as surname, s.Email_Address as email, b.matriculationNumber as sno, b.bookingDateTime, b.staffAssigned, b.bookingStatus, b.serviceName,b.serviceId, b.comment, b.matriculationStatus, b.studentDeferralStatus, b.itemId FROM BsbiBookings b
   LEFT JOIN BsbiStudents s on s.sno = b.matriculationNumber ${whereClause} 
    ORDER BY \`${safeSortField}\` ${safeSortOrder}
    LIMIT ${lmt} OFFSET ${offset}
  `;

  const countQuery = `
   SELECT COUNT(*) AS total 
    FROM BsbiBookings b
    LEFT JOIN BsbiStudents s ON s.sno = b.matriculationNumber
    ${whereClause}
  `;

  const [bookings] = await pool.execute(dataQuery, params);

  const [countResult] = await pool.execute(countQuery, params);

  return {
    bookings,
    total: countResult[0]?.total || 0,
  };
};

const updateBsbiAppointmentStatusFunc = async ({
  id,
  matriculationStatus,
  studentDeferralStatus,
  comment,
  userId,
}) => {
  try {
    const fields = [];
    const values = [];

    if (matriculationStatus && matriculationStatus.trim() !== "") {
      fields.push("matriculationStatus = ?");
      values.push(matriculationStatus);
    }

    if (studentDeferralStatus && studentDeferralStatus.month && studentDeferralStatus.year) {
      const deferralStatus = `Def to ${studentDeferralStatus.month} ${studentDeferralStatus.year}`;
      fields.push("studentDeferralStatus = ?");
      values.push(deferralStatus);
    }

    if (comment !== undefined) {
      fields.push("comment = ?");
      values.push(comment);
    }

    // Always include modifiedBy and id
    fields.push("modifiedBy = ?");
    values.push(userId);

    values.push(id); // for WHERE clause

    const updateQuery = `
      UPDATE BsbiBookings
      SET ${fields.join(", ")}
      WHERE id = ?
    `;

    const [result] = await pool.execute(updateQuery, values);

    if (result.affectedRows === 0) {
      return {
        success: false,
        message: "No record updated. Check if ID is valid.",
      };
    }

    return {
      success: true,
      message: "Appointment updated successfully.",
    };
  } catch (error) {
    console.error("Error updating appointment:", error);
    return {
      success: false,
      message: "An error occurred while updating the appointment.",
      error: error.message,
    };
  }
};

const updateSharePointAppointment = async ({
  serviceId,
  itemId,
  matriculationStatus,
  studentDeferralStatus,
  comment,
}) => {
  try {
    const accessToken = await getToken();

    const ListData = await getSharePointListId(serviceId);

    if (!ListData) {
      return { success: false, message: "Service ID not found in SharePoint mapping." };
    }

    const { listId, fields } = ListData;
    const sharePointUpdateUrl = SharepointListUpdateURL
      .replace("{site-id}", process.env.BSBI_SITE_ID)
      .replace("{list-id}", listId)
      .replace("{item-id}", itemId.toString());

    const payload = {};

    fields.forEach((fieldMap) => {
      const [logicalField, sharepointField] = Object.entries(fieldMap)[0];

      if (logicalField === "AppointmentStatus" && matriculationStatus && matriculationStatus.trim() !== "") {
        payload[sharepointField] = matriculationStatus;
      }

      if (
        logicalField === "DeferralStatus" &&
        studentDeferralStatus &&
        studentDeferralStatus.month &&
        studentDeferralStatus.year
      ) {
        payload[sharepointField] = `Def to ${studentDeferralStatus.month} ${studentDeferralStatus.year}`;
      }

      if (logicalField === "Comments" && comment !== undefined) {
        payload[sharepointField] = comment;
      }
    });

    if (Object.keys(payload).length === 0) {
      return { success: true, message: "No SharePoint fields to update." };
    }

    const response = await axios.patch(sharePointUpdateUrl, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (response.status >= 200 && response.status < 300) {
      return {
        success: true,
        message: "SharePoint record updated successfully",
        data: response.data,
      };
    } else {
      return {
        success: false,
        message: `Unexpected status code: ${response.status}`,
      };
    }
  } catch (error) {
    console.error("Error updating SharePoint:", error.response?.data || error.message);
    return {
      success: false,
      message: "Failed to update SharePoint record",
      error: error.response?.data || error.message,
    };
  }
};

const getBsbiAppointmentHistoryFunc = async ({ sno }) => {
  try {
    const fields = [
      'matriculationNumber AS sno',
      'bookingDateTime',
      'staffAssigned',
      'bookingStatus',
      'matriculationStatus',
      'serviceName',
      'comment',
      'modifiedAt',
    ];

    const query = `
      SELECT ${fields.join(', ')}
      FROM BsbiBookingsHistory
      WHERE matriculationNumber = ?
      ORDER BY createdAt desc
    `;

    const [rows] = await pool.execute(query, [sno]);
    const formattedRows = rows.map(row => {
      const bookingDate = new Date(row.bookingDateTime);
      const modifiedDate = new Date(row.modifiedAt);

      const formattedRow = {
        ...row,
        bookingDate: bookingDate.toLocaleDateString('en-US', {
          year: 'numeric',   // e.g., "2025"
          month: 'long',     // e.g., "April"
          day: 'numeric'     // e.g., "14"
        }),
        bookingTime: bookingDate.toLocaleTimeString('en-US', {
          hour: '2-digit',   // e.g., "02"
          minute: '2-digit', // e.g., "45"
          second: '2-digit', // e.g., "30"
          hour12: true       // e.g., "AM/PM"
        }),
        modifiedDate: modifiedDate.toLocaleDateString('en-US', {
          year: 'numeric',   // e.g., "2025"
          month: 'long',     // e.g., "April"
          day: 'numeric'     // e.g., "14"
        }),
        modifiedTime: modifiedDate.toLocaleTimeString('en-US', {
          hour: '2-digit',   // e.g., "02"
          minute: '2-digit', // e.g., "45"
          second: '2-digit', // e.g., "30"
          hour12: true       // e.g., "AM/PM"
        })
      };

      // Remove the original bookingDateTime and modifiedAt fields
      delete formattedRow.bookingDateTime;
      delete formattedRow.modifiedAt;

      return formattedRow;
    });

    return {
      success: true,
      message: "History fetched successfully",
      data: formattedRows
    };
  } catch (error) {
    console.error("Database Error (BSBI Appointment History):", error.message);
    return {
      success: false,
      message: "Failed to fetch appointment history",
      error: error.message
    };
  }
};


module.exports = {
  fetchBsbiAppointments, updateBsbiAppointmentStatusFunc, updateSharePointAppointment, getBsbiAppointmentHistoryFunc
};
