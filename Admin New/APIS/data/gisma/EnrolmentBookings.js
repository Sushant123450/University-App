const { pool } = require("../../config/database");
const { getToken } = require("../../utils/helper/token");
const { SharepointListUpdateURL } = require("../../utils/helper/global");
const axios = require("axios");
const { getSharePointListId } = require("../List");

const fetchGismaEnrolmentBookings = async ({
    sno,
    email,
    currentPage = 1,
    limit,
    sortField = 'createdAt',
    sortOrder = 'DESC',
}) => {
    const lmt = Math.max(parseInt(limit) || 10, 1);
    const offset = Math.max((parseInt(currentPage, 10) - 1) * lmt, 0);

    const [columnsResult] = await pool.execute(`SHOW COLUMNS FROM GismaEnrolmentBookings`);
    const allColumns = columnsResult.map(col => col.Field);
    const excludedColumns = ['id', 'created_at', 'modified_at'];
    const selectedColumns = allColumns.filter(col => !excludedColumns.includes(col));
    const allowedColumns = selectedColumns;

    const safeSortField = allowedColumns.includes(sortField) ? sortField : allowedColumns[0];
    const safeSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    const whereConditions = ['gb.isActive = 1'];
    const params = [];

    if (sno) {
        whereConditions.push('matriculationNumber LIKE ?');
        params.push(`%${sno.trim()}%`);
    }
    if (email) {
        whereConditions.push('email LIKE ?');
        params.push(`%${email.trim()}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const selectedColumnString = selectedColumns.map(col => `\`${col}\``).join(', ');

    const dataQuery = `
  SELECT 
  gb.id,
  MAX(gs.firstname) AS firstname,
  MAX(gs.surname) AS surname,
  MAX(gs.email) AS email,
  gb.matriculationNumber AS sno,
  gb.bookingDateTime,
  gb.staffAssigned,
  gb.bookingStatus,
  gb.serviceName,
  gb.serviceId,
  gb.comment,
  gb.appointmentStatus,
  gb.itemId
FROM GismaEnrolmentBookings gb
LEFT JOIN GismaEnrolmentStudents gs ON gs.sno = gb.matriculationNumber
${whereClause}
GROUP BY gb.id
ORDER BY \`${safeSortField}\` ${safeSortOrder}
LIMIT ${lmt} OFFSET ${offset};
  `;

    const countQuery = `
  SELECT COUNT(DISTINCT gb.id) AS total 
  FROM GismaEnrolmentBookings gb
  LEFT JOIN GismaEnrolmentStudents gs ON gs.sno = gb.matriculationNumber
  ${whereClause}
`;

    const [bookings] = await pool.execute(dataQuery, params);
    const [countResult] = await pool.execute(countQuery, params);

    return {
        bookings,
        total: countResult[0]?.total || 0,
    };
};

const updateGismaEnrolmentBookingsStatusFunc = async ({
    id,
    appointmentStatus,
    comment,
    userId,
}) => {
    try {

        const updateQuery = `
      UPDATE GismaEnrolmentBookings
      SET appointmentStatus = ?, comment = ?, modifiedBy = ?
      WHERE id = ? 
    `;

        const updateParams = [appointmentStatus, comment, userId, id];

        const [result] = await pool.execute(updateQuery, updateParams);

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

const updateSharePointGismaEnrolmentBookings = async ({
    serviceId,
    itemId,
    appointmentStatus,
    comment,
}) => {
    try {
        const accessToken = await getToken();

        const ListData = await getSharePointListId(serviceId);

        if (!ListData) {
            return { success: false, message: "Service ID not found in SharePoint mapping." };
        }

        const { listId, fields } = ListData;


        const sharePointUpdateUrl = SharepointListUpdateURL.replace("{site-id}", process.env.GISMA_SITE_ID).replace("{list-id}", listId).replace("{item-id}", itemId.toString());



        const payload = {};
        fields.forEach((fieldMap) => {
            const [logicalField, sharepointField] = Object.entries(fieldMap)[0];
            if (logicalField === "AppointmentStatus") {
                payload[sharepointField] = appointmentStatus;
            }
            if (logicalField === "Comments") {
                payload[sharepointField] = comment;
            }
        });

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
            console.warn("Unexpected status from SharePoint:", response.status);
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

const getGismaEnrolmentBookingsHistoryFunc = async ({ sno }) => {
    try {
        const fields = [
            'matriculationNumber AS sno',
            'bookingDateTime',
            'staffAssigned',
            'bookingStatus',
            'appointmentStatus',
            'serviceName',
            'comment',
            'modifiedAt',
        ];
        console.log(sno);

        const query = `
      SELECT ${fields.join(', ')}
      FROM GismaEnrolmentBookingsHistory
      WHERE matriculationNumber = ? order by createdAt desc
    `;

        const [rows] = await pool.execute(query, [sno]);
        console.log(rows);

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
        console.error("Database Error (Gisma Enrolment Booking History):", error.message);
        return {
            success: false,
            message: "Failed to fetch appointment history",
            error: error.message
        };
    }
};


module.exports = {
    fetchGismaEnrolmentBookings,
    updateGismaEnrolmentBookingsStatusFunc,
    updateSharePointGismaEnrolmentBookings,
    getGismaEnrolmentBookingsHistoryFunc
};
