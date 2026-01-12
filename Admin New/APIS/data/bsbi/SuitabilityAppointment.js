const { pool } = require("../../config/database");
const { getToken } = require("../../utils/helper/token");
const { SharepointListUpdateURL } = require("../../utils/helper/global");
const axios = require("axios");
const { getSharePointListId } = require("../List");

const fetchBsbiSuitabilityAppointments = async ({
    sno,
    email,
    currentPage = 1,
    limit,
    sortField = 'id',
    sortOrder = 'DESC',
}) => {
    const lmt = Math.max(parseInt(limit) || 10, 1);
    const offset = Math.max((parseInt(currentPage, 10) - 1) * lmt, 0);

    const [columnsResult] = await pool.execute(`SHOW COLUMNS FROM BsbiSuitabilityStudents`);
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
        whereConditions.push('email LIKE ?');
        params.push(`%${email.trim()}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const dataQuery = `
    SELECT b.id, s.firstname as firstname, s.surname as surname, s.email as email, b.matriculationNumber as sno, b.bookingDateTime, b.staffAssigned, b.bookingStatus, b.serviceName,b.serviceId, b.comment, b.appointmentStatus, b.itemId FROM BsbiSuitabilityBookings b
   LEFT JOIN BsbiSuitabilityStudents s on s.sno = b.matriculationNumber ${whereClause} 
    ORDER BY \`${safeSortField}\` ${safeSortOrder}
    LIMIT ${lmt} OFFSET ${offset}
  `;

    const countQuery = `
    SELECT COUNT(*) AS total 
    FROM BsbiSuitabilityBookings b
    LEFT JOIN BsbiSuitabilityStudents s ON s.sno = b.matriculationNumber
    ${whereClause}
  `;

    const [bookings] = await pool.execute(dataQuery, params);

    const [countResult] = await pool.execute(countQuery, params);

    return {
        bookings,
        total: countResult[0]?.total || 0,
    };
};

const updateBsbiSuitabilityAppointmentStatusFunc = async ({
    id,
    appointmentStatus,
    studentDeferralStatus,
    comment,
    userId,
}) => {
    try {
        const fields = [];
        const values = [];

        if (appointmentStatus && appointmentStatus.trim() !== "") {
            fields.push("appointmentStatus = ?");
            values.push(appointmentStatus);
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
      UPDATE BsbiSuitabilityBookings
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

const updateSharePointSuitabilityAppointment = async ({
    serviceId,
    itemId,
    appointmentStatus,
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

            if (logicalField === "AppointmentStatus" && appointmentStatus && appointmentStatus.trim() !== "") {
                payload[sharepointField] = appointmentStatus;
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

const getBsbiSuitabilityAppointmentHistoryFunc = async ({ sno }) => {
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

        const query = `
      SELECT ${fields.join(', ')}
      FROM BsbiSuitabilityBookingsHistory
      WHERE matriculationNumber = ?
      ORDER BY createdAt desc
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


module.exports = { fetchBsbiSuitabilityAppointments, updateSharePointSuitabilityAppointment, updateBsbiSuitabilityAppointmentStatusFunc, getBsbiSuitabilityAppointmentHistoryFunc } 
