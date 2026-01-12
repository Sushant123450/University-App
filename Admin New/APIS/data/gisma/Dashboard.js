const { pool } = require("../../config/database");

const getAllAppointmentStatusFunc = async () => {
  try {
    const query = "SELECT DISTINCT appointmentStatus FROM GismaBookings";
    const [rows] = await pool.execute(query);
    const appointmentStatus = rows.map((row) => ({
      name: row.appointmentStatus || "(Blank)",
      value: row.appointmentStatus || "(Blank)",
    }));

    return appointmentStatus;
  } catch (error) {
    console.error("Error fetching Appointment status:", error.message);
    throw error;
  }
};

const getAllBookingStatusFunc = async () => {
  try {
    const query = "SELECT DISTINCT bookingStatus FROM GismaBookings";
    const [rows] = await pool.execute(query);
    const bookingStatus = rows.map((row) => ({
      name: row.bookingStatus || "(Blank)",
      value: row.bookingStatus || "(Blank)",
    }));
    return bookingStatus;
  } catch (error) {
    console.error("Error fetching Booking status:", error.message);
    throw error;
  }
};

const getAllStaffAssignedFunc = async () => {
  try {
    const query = "SELECT DISTINCT staffAssigned FROM GismaBookings";
    const [rows] = await pool.execute(query);
    const StaffAssigned = rows.map((row) => ({
      name: row.staffAssigned || "(Blank)",
      value: row.staffAssigned || "",
    }));

    return StaffAssigned;
  } catch (error) {
    console.error("Error fetching staff Assigned:", error.message);
    throw error;
  }
};

const getAllInterviewBookingFunc = async () => {
  try {
    const query = "SELECT DISTINCT serviceName FROM GismaBookings";
    const [rows] = await pool.execute(query);
    const ServiceName = rows.map((row) => ({
      name: row.serviceName || "(Blank)",
      value: row.serviceName || "",
    }));

    return ServiceName;
  } catch (error) {
    console.error("Error fetching Interview Booking:", error.message);
    throw error;
  }
};

const getMetricsFunc = async ({ filters = {} }) => {
  try {
    const conditions = [];
    const values = [];
    let joinClause = "";

    if (filters.appointmentStatus) {
      if (filters.appointmentStatus === "(Blank)") {
        conditions.push("gb.appointmentStatus IS NULL");
      } else {
        conditions.push("gb.appointmentStatus = ?");
        values.push(filters.appointmentStatus);
      }
    }

    if (filters.bookingStatus) {
      conditions.push("gb.bookingStatus = ?");
      values.push(filters.bookingStatus);
    }

    if (filters.staffAssigned) {
      conditions.push("gb.staffAssigned = ?");
      values.push(filters.staffAssigned);
    }

    if (filters.interviewBooking) {
      conditions.push("gb.serviceName = ?");
      values.push(filters.interviewBooking);
    }

    if (filters.studentName) {
      joinClause = "LEFT JOIN GismaStudents gs ON gb.matriculationNumber = gs.sno";
      conditions.push("LOWER(gs.firstname) LIKE ?");
      values.push(`%${filters.studentName.toLowerCase().trim()}%`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const baseQuery = `
      FROM GismaBookings gb
      ${joinClause}
      ${whereClause}
    `;

    const totalBookingsQuery = `SELECT COUNT(*) AS total ${baseQuery}`;
    const [totalBookingsResult] = await pool.execute(totalBookingsQuery, values);

    const runCountQuery = async (extraCondition) => {
      const conditionString = conditions.length
        ? `WHERE ${[...conditions, extraCondition].join(" AND ")}`
        : `WHERE ${extraCondition}`;
      const query = `
        SELECT COUNT(*) AS total
        FROM GismaBookings gb
        ${joinClause}
        ${conditionString}
      `;
      return (await pool.execute(query, values))[0][0].total;
    };

    const newBookings = await runCountQuery(`gb.bookingStatus = "New"`);
    const rebooked = await runCountQuery(`gb.bookingStatus = "Rebook"`);
    const cancelled = await runCountQuery(`gb.bookingStatus = "Cancelled"`);
    const noShow = await runCountQuery(`gb.appointmentStatus = "No Show"`);
    const completed = await runCountQuery(`gb.appointmentStatus = "Completed"`);

    return {
      totalBookings: totalBookingsResult[0].total,
      newBookings,
      rebooked,
      cancelled,
      noShow,
      completed,
    };
  } catch (error) {
    console.error("Error fetching booking metrics:", error.message);
    throw error;
  }
};

const getgismaBookingDataFunc = async ({ filters = {} }) => {
  try {
    const baseConditions = [];
    const baseValues = [];
    let joinClause = "";

    if (filters.appointmentStatus) {
      if (filters.appointmentStatus === "(Blank)") {
        baseConditions.push("gb.appointmentStatus IS NULL");
      } else {
        baseConditions.push("gb.appointmentStatus = ?");
        baseValues.push(filters.appointmentStatus);
      }
    }

    if (filters.bookingStatus) {
      if (filters.bookingStatus === "(Blank)") {
        baseConditions.push("gb.bookingStatus IS NULL");
      } else {
        baseConditions.push("gb.bookingStatus = ?");
        baseValues.push(filters.bookingStatus);
      }
    }

    if (filters.staffAssigned) {
      baseConditions.push("gb.staffAssigned = ?");
      baseValues.push(filters.staffAssigned);
    }

    if (filters.interviewBooking) {
      if (filters.interviewBooking === "(Blank)") {
        baseConditions.push("gb.serviceName IS NULL");
      } else {
        baseConditions.push("gb.serviceName = ?");
        baseValues.push(filters.interviewBooking);
      }
    }

    if (filters.studentName) {
      joinClause = "LEFT JOIN GismaStudents gs ON gb.matriculationNumber = gs.sno";
      baseConditions.push("LOWER(gs.firstname) LIKE ?");
      baseValues.push(`%${filters.studentName.toLowerCase()}%`);
    }

    const whereClause = baseConditions.length
      ? `WHERE ${baseConditions.join(" AND ")}`
      : "";

    const query = `
      SELECT 
        COALESCE(gb.bookingStatus, '(Blank)') AS bookingStatus,
        COALESCE(gb.serviceName, '(Blank)') AS serviceName,
        COUNT(*) AS count
      FROM 
        GismaBookings gb
      ${joinClause}
      ${whereClause}
      GROUP BY 
        gb.bookingStatus, gb.serviceName
    `;

    const [rows] = await pool.execute(query, baseValues);

    const statusMap = new Map();

    for (const row of rows) {
      const status = row.bookingStatus;
      const service = row.serviceName;
      const count = row.count;

      if (!statusMap.has(status)) {
        statusMap.set(status, { name: status });
      }

      statusMap.get(status)[service] = count;
    }

    return Array.from(statusMap.values());
  } catch (error) {
    console.error("Error fetching Booking data:", error.message);
    throw error;
  }
};

const getserviceVsStaffChartDataFunc = async ({ filters = {} }) => {
  try {
    const conditions = [];
    const values = [];
    let joinClause = "";

    if (filters.appointmentStatus) {
      if (filters.appointmentStatus === "(Blank)") {
        conditions.push("gb.appointmentStatus IS NULL");
      } else {
        conditions.push("gb.appointmentStatus = ?");
        values.push(filters.appointmentStatus);
      }
    }

    if (filters.bookingStatus) {
      if (filters.bookingStatus === "(Blank)") {
        conditions.push("gb.bookingStatus IS NULL");
      } else {
        conditions.push("gb.bookingStatus = ?");
        values.push(filters.bookingStatus);
      }
    }

    if (filters.staffAssigned) {
      conditions.push("gb.staffAssigned = ?");
      values.push(filters.staffAssigned);
    }

    if (filters.interviewBooking) {
      if (filters.interviewBooking === "(Blank)") {
        conditions.push("gb.serviceName IS NULL");
      } else {
        conditions.push("gb.serviceName = ?");
        values.push(filters.interviewBooking);
      }
    }

    if (filters.studentName) {
      joinClause = "LEFT JOIN GismaStudents gs ON gb.matriculationNumber = gs.sno";
      conditions.push("LOWER(gs.firstname) LIKE ?");
      values.push(`%${filters.studentName.toLowerCase()}%`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const query = `
      SELECT 
        COALESCE(gb.serviceName, '(Blank)') AS serviceName,
        COALESCE(gb.staffAssigned, '(Blank)') AS staffAssigned,
        COUNT(*) AS count
      FROM 
        GismaBookings gb
      ${joinClause}
      ${whereClause}
      GROUP BY 
        gb.serviceName, gb.staffAssigned
    `;

    const [rows] = await pool.execute(query, values);

    const formatServiceVsStaffData = (rows) => {
      const serviceMap = {};

      rows.forEach(({ serviceName, staffAssigned, count }) => {
        if (!serviceMap[serviceName]) {
          serviceMap[serviceName] = { serviceName };
        }
        serviceMap[serviceName][staffAssigned] = count;
      });

      return Object.values(serviceMap);
    };

    return formatServiceVsStaffData(rows);
  } catch (error) {
    console.error("Error fetching Staff chart Data:", error.message);
    throw error;
  }
};

const getAllAppointmentDataFunc = async ({ filters = {} }) => {
  try {
    const baseConditions = [];
    const baseValues = [];
    let joinClause = "";

    if (filters.appointmentStatus) {
      if (filters.appointmentStatus === "(Blank)") {
        baseConditions.push("gb.appointmentStatus IS NULL");
      } else {
        baseConditions.push("gb.appointmentStatus = ?");
        baseValues.push(filters.appointmentStatus);
      }
    }

    if (filters.bookingStatus) {
      if (filters.bookingStatus === "(Blank)") {
        baseConditions.push("gb.bookingStatus IS NULL");
      } else {
        baseConditions.push("gb.bookingStatus = ?");
        baseValues.push(filters.bookingStatus);
      }
    }

    if (filters.staffAssigned) {
      baseConditions.push("gb.staffAssigned = ?");
      baseValues.push(filters.staffAssigned);
    }

    if (filters.interviewBooking) {
      if (filters.interviewBooking === "(Blank)") {
        baseConditions.push("gb.serviceName IS NULL");
      } else {
        baseConditions.push("gb.serviceName = ?");
        baseValues.push(filters.interviewBooking);
      }
    }

    if (filters.studentName) {
      joinClause = "LEFT JOIN GismaStudents gs ON gb.matriculationNumber = gs.sno";
      baseConditions.push("LOWER(gs.firstname) LIKE ?");
      baseValues.push(`%${filters.studentName.toLowerCase()}%`);
    }

    const whereClause = baseConditions.length
      ? `WHERE ${baseConditions.join(" AND ")}`
      : "";

    const query = `
      SELECT 
        COALESCE(gb.appointmentStatus, '(Blank)') AS appointmentStatus,
        COALESCE(gb.serviceName, '(Blank)') AS serviceName,
        COUNT(*) AS count
      FROM 
        GismaBookings gb
        ${joinClause}
      ${whereClause}
      GROUP BY 
        gb.appointmentStatus, gb.serviceName
    `;

    const [rows] = await pool.execute(query, baseValues);

    const statusMap = new Map();

    for (const row of rows) {
      const status = row.appointmentStatus;
      const service = row.serviceName;
      const count = row.count;

      if (!statusMap.has(status)) {
        statusMap.set(status, { name: status });
      }

      statusMap.get(status)[service] = count;
    }

    return Array.from(statusMap.values());
  } catch (error) {
    console.error("Error fetching Appointment data:", error.message);
    throw error;
  }
};

const getGismaAppointmentsDataFunc = async ({ filters = {} }) => {

  try {
    const conditions = ["gb.isActive = 1"];
    const values = [];
    let joinClause = "";
    let selectStudentFields = "";

    if (filters.appointmentStatus) {
      if (filters.appointmentStatus === "(Blank)") {
        conditions.push("gb.appointmentStatus IS NULL");
      } else {
        conditions.push("gb.appointmentStatus = ?");
        values.push(filters.appointmentStatus);
      }
    }

    if (filters.bookingStatus) {
      if (filters.bookingStatus === "(Blank)") {
        conditions.push("gb.bookingStatus IS NULL");
      } else {
        conditions.push("gb.bookingStatus = ?");
        values.push(filters.bookingStatus);
      }
    }

    if (filters.staffAssigned) {
      conditions.push("gb.staffAssigned = ?");
      values.push(filters.staffAssigned);
    }

    if (filters.interviewBooking) {
      if (filters.interviewBooking === "(Blank)") {
        conditions.push("gb.serviceName IS NULL");
      } else {
        conditions.push("gb.serviceName = ?");
        values.push(filters.interviewBooking);
      }
    }

    joinClause = "LEFT JOIN GismaStudents gs ON gb.matriculationNumber = gs.sno";
    selectStudentFields = `
        MAX(gs.firstname) AS firstname,
        MAX(gs.surname) AS surname,
        MAX(gs.email) AS email,
      `;

    if (filters.studentName) {
      conditions.push("LOWER(gs.firstname) LIKE ?");
      values.push(`%${filters.studentName.toLowerCase().trim()}%`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const query = `
        SELECT 
          gb.id,
          ${selectStudentFields}
          gb.matriculationNumber AS sno,
          gb.bookingDateTime,
          gb.staffAssigned,
          gb.bookingStatus,
          gb.serviceName,
          gb.appointmentStatus
        FROM GismaBookings gb
        ${joinClause}
        ${whereClause}
        GROUP BY gb.id
      `;

    const [data] = await pool.execute(query, values);

    // Format headers and rows like you do in gismaBookingData
    const headers = [
      "SNo",
      "First Name",
      "Surname",
      "Email",
      "Booking Date",
      "Booking Time",
      "Staff Assigned",
      "Booking Status",
      "Service Name",
      "Appointment Status",
    ];

    const rows = data.map((item) => {
      const bookingDate = new Date(item.bookingDateTime);
      const dateStr = bookingDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const timeStr = bookingDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      return [
        item.sno,
        item.firstname || "-",
        item.surname || "-",
        item.email || "-",
        dateStr,
        timeStr,
        item.staffAssigned || "-",
        item.bookingStatus || "-",
        item.serviceName || "-",
        item.appointmentStatus || "-",
      ];
    });

    return { headers, rows };
  } catch (error) {
    console.error("Error fetching Appointment data:", error.message);
    throw error;
  }
};

module.exports = {
  getAllAppointmentStatusFunc,
  getAllBookingStatusFunc,
  getAllStaffAssignedFunc,
  getAllInterviewBookingFunc,
  getMetricsFunc,
  getgismaBookingDataFunc,
  getserviceVsStaffChartDataFunc,
  getAllAppointmentDataFunc,
  getGismaAppointmentsDataFunc
};
