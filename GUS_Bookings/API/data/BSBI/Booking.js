const { pool } = require("../../config/database");

const getBsbiBookingByMatriculationNumber = async (matriculationNumber) => {
  try {
    const query = `
    SELECT 
      b.bookingId As appointmentId,
      b.appointmentStatus,
      b.bookingStatus,
      b.itemId
    FROM 
      BsbiBookings b
    WHERE 
      b.matriculationNumber = ?
    ORDER BY 
      b.createdAt DESC
    LIMIT 1;
  `;
    const [bookings] = await pool.execute(query, [matriculationNumber]);

    if (!bookings || bookings.length === 0) {
      return null;
    }

    return bookings;
  } catch (error) {
    console.error("Error fetching bookings:", error.message);

    if (error.sqlState === "45000") {
      return null;
    }
    throw new Error("Error fetching bookings: " + error.message);
  }
};

const getBsbiBookingByAppointmentIdService = async (appointnmentId) => {

  try {
    const query = `
    SELECT 
      CONCAT(s.First_Name," ",s.Surname) as name,
      s.Email_Address as email,
      b.bookingId As id,
      b.matriculationNumber,
      b.bookingDateTime,
      b.staffAssigned,
      b.serviceId,
      b.serviceName,
      b.itemId,
      b.createdAt
    FROM 
      BsbiBookings b
    JOIN 
     BsbiStudents s ON s.sno = b.matriculationNumber
    WHERE 
      b.bookingId = ?
    ORDER BY 
      b.createdAt DESC
    LIMIT 1;
  `;
    const [bookings] = await pool.execute(query, [appointnmentId]);
    if (!bookings || bookings.length === 0) {
      return null;
    }

    return bookings;
  } catch (error) {
    console.error("Error fetching bookings:", error.message);
  }
};

const createBsbiBookingFunc = async (
  bookingId,
  matriculationNumber,
  bookingDateTime,
  staffAssigned,
  staffAssignedId,
  bookingStatus,
  serviceId,
  serviceName,
  comment,
  createdBy,
  itemId
) => {
  try {
    const query = `
     INSERT INTO BsbiBookings (
  bookingId,
  matriculationNumber,
  bookingDateTime,
  staffAssigned,
  staffAssignedId,
  bookingStatus,
  serviceId,
  serviceName,
  comment,
  createdBy,
  createdAt,
  isActive,
  itemId
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, 1, ?);
    `;
    const bookingResult = await pool.execute(query, [
      bookingId,
      matriculationNumber,
      bookingDateTime,
      staffAssigned,
      staffAssignedId,
      bookingStatus,
      serviceId,
      serviceName,
      comment || "",
      createdBy,
      itemId
    ]);

    if (bookingResult) {
      return bookingResult;
    } else {
      throw new Error("Booking creation failed: No rows affected.");
    }
  } catch (error) {
    console.error("Error creating Booking: " + error.message);
  }
};

const updateBsbiBookingStatusService = async (bookingStatus, itemId) => {

  try {

    const [previousData] = await pool.execute(
      `SELECT * FROM BsbiBookings WHERE itemId = ?`,
      [itemId]
    );


    if (previousData.length === 0) {
      throw new Error("No booking found for the given itemId.");
    }

    const historyQuery = `
     INSERT INTO BsbiBookingsHistory 
      (bookingId, matriculationNumber, bookingDateTime, staffAssigned, staffAssignedId,bookingStatus,appointmentStatus,serviceId,serviceName,comment,createdBy,modifiedBy,itemId)
      VALUES (?, ?, ?, ?, ?, ?, ?,?,?,?,?,?,?)`;

    await pool.execute(historyQuery, [
      previousData[0].bookingId,
      previousData[0].matriculationNumber,
      previousData[0].bookingDateTime,
      previousData[0].staffAssigned,
      previousData[0].staffAssignedId,
      previousData[0].bookingStatus,
      previousData[0].appointmentStatus,
      previousData[0].serviceId,
      previousData[0].serviceName,
      previousData[0].comment || " ",
      previousData[0].createdBy,
      previousData[0].modifiedBy,
      previousData[0].itemId,
    ]);

    const query = `UPDATE BsbiBookings b SET b.bookingStatus = ? WHERE b.itemId = ?`;

    const [result] = await pool.execute(query, [
      bookingStatus,
      itemId,
    ]);

    if (result.affectedRows > 0) {
      return { message: "Booking status updated successfully" };
    } else {
      throw new Error("Booking update failed or no rows affected.");
    }
  } catch (error) {
    console.error("Error updating booking:", error.message);
  }
};

const updateBsbiBookingService = async (
  bookingId,
  bookingDateTime,
  staffAssigned,
  staffAssignedId,
  comment,
  bookingStatus,
  itemId,
  serviceId,
  serviceName
) => {

  try {
    const [previousData] = await pool.execute(
      `SELECT * FROM BsbiBookings WHERE itemId = ?`,
      [itemId]
    );

    if (previousData.length === 0) {
      throw new Error("No booking found for the given itemId.");
    }

    const historyQuery = `
      INSERT INTO BsbiBookingsHistory 
      (bookingId, matriculationNumber, bookingDateTime, staffAssigned, staffAssignedId,bookingStatus,appointmentStatus,serviceId,serviceName,comment,createdBy,modifiedBy,itemId)
      VALUES (?, ?, ?, ?, ?, ?, ?,?,?,?,?,?,?)`;

    await pool.execute(historyQuery, [
      previousData[0].bookingId,
      previousData[0].matriculationNumber,
      previousData[0].bookingDateTime,
      previousData[0].staffAssigned,
      previousData[0].staffAssignedId,
      previousData[0].bookingStatus,
      previousData[0].appointmentStatus,
      previousData[0].serviceId,
      previousData[0].serviceName,
      previousData[0].comment,
      previousData[0].createdBy,
      previousData[0].modifiedBy,
      previousData[0].itemId,
    ]);

    const updateQuery = `
      UPDATE BsbiBookings 
      SET bookingId = ?, bookingDateTime = ?, staffAssigned = ?, staffAssignedId = ?, bookingStatus = ?, comment = ?, serviceId = ?, serviceName = ?
      WHERE itemId = ?`;

    const [result] = await pool.execute(updateQuery, [
      bookingId,
      bookingDateTime,
      staffAssigned,
      staffAssignedId,
      bookingStatus,
      comment || " ",
      serviceId.toString(),
      serviceName,
      itemId
    ]);

    if (result.affectedRows > 0) {
      return { message: "Booking updated successfully, previous data saved in history." };
    } else {
      throw new Error("Booking update failed or no rows affected.");
    }
  } catch (error) {
    console.error("Error updating booking:", error.message);
    throw new Error("Error updating booking: " + error.message);
  }
};

const getBsbiSharePointListId = async (serviceId) => {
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

module.exports = {
  getBsbiBookingByMatriculationNumber,
  createBsbiBookingFunc,
  updateBsbiBookingStatusService,
  getBsbiSharePointListId,
  getBsbiBookingByAppointmentIdService,
  updateBsbiBookingService
};
