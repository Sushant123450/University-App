const { pool } = require("../config/database");
const { getAllBookingFun } = require("./Booking");

const processCSVDatatoTable = async (json, userId) => {
  try {
    if (!userId || isNaN(userId)) {
      throw new Error("Invalid userId provided.");
    }

    if (!json || json.length === 0) {
      throw new Error("Provided JSON data is empty or undefined.");
    }

    let parsedData;
    try {
      parsedData = JSON.parse(json);
    } catch (parseError) {
      throw new Error("Invalid JSON format: " + parseError.message);
    }

    if (!Array.isArray(parsedData) || parsedData.length === 0) {
      throw new Error("JSON data is not a valid array or is empty.");
    }

    

    const query = "CALL InsertAndBackupBsbiStudents(?, ?)";
    

    const [rows] = await pool.execute(query, [json, userId]);

    

    if (!rows || rows.affectedRows === 0) {
      console.warn(
        "Warning: No rows were inserted. Check if the procedure ran correctly."
      );
    }
  } catch (error) {
    console.error("Error saving CSV data:", error.message);
    throw new Error(`Error saving CSV data: ${error.message}`);
  }
};

const getBSBIStudentsService = async (filters) => {
  try {
    const query = "CALL GetBsbiStudents(?)";
    const [rows] = await pool.execute(query, [filters]);
    const students = rows[0];
    const total = rows[1]?.[0]?.total || 0;

    if (!students || students.length === 0) {
      return { students: [], total: 0 };
    }

    return { students, total };
  } catch (error) {
    console.error("Error fetching students:", error.message);

    if (error.sqlState === "45000") {
      return { students: [], totalPages: 0 };
    }
    throw new Error("Error fetching students: " + error.message);
  }
};

const getAllBsbiBookingFun = async (filters) => {
  try {
    const query = "CALL GetAllBsbiBookings(?)";
    const [rows] = await pool.execute(query, [filters]);

    const bookings = rows[0];
    const total = rows[1]?.[0]?.total || 0;

    if (!bookings || bookings.length === 0) {
      return { bookings: [], total: 0 };
    }
    return { bookings, total };
  } catch (error) {
    console.error("Error fetching bookings:", error.message);

    if (error.sqlState === "45000") {
      return null;
    }
    throw new Error("Error fetching bookings: " + error.message);
  }
};

module.exports = {
  processCSVDatatoTable,
  getBSBIStudentsService,
  getAllBsbiBookingFun,
};
