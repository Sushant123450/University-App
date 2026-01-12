const { pool } = require("../../config/database");
const csv = require('csv-parser');
const { formatDate } = require("../../utils/dateFormatter");

const fetchBsbiStudents = async ({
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

  const whereConditions = [];
  const params = [];

  if (sno && allowedColumns.includes('sno')) {
    whereConditions.push('sno LIKE ?');
    params.push(`%${sno.trim()}%`);
  }
  if (email && allowedColumns.includes('Email_Address')) {
    whereConditions.push('Email_Address LIKE ?');
    params.push(`%${email.trim()}%`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  const selectedColumnString = selectedColumns.map(col => `\`${col}\``).join(', ');

  const dataQuery = `
      SELECT ${selectedColumnString} FROM BsbiStudents
      ${whereClause}
      ORDER BY \`${safeSortField}\` ${safeSortOrder}
      LIMIT ${lmt} OFFSET ${offset}
    `;

  const countQuery = `
      SELECT COUNT(*) AS total FROM BsbiStudents
      ${whereClause}
    `;

  const [students] = await pool.execute(dataQuery, params);
  const [countResult] = await pool.execute(countQuery, params);

  return {
    students,
    total: countResult[0]?.total || 0,
  };
};

const processCsvData = async (json, userId) => {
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

    console.log("Parsed JSON length:", parsedData.length);

    const insertData = [];

    for (const record of parsedData) {
      insertData.push([
        record.sno,
        record.First_Name,
        record.Surname,
        formatDate(record.Date_Of_birth),
        record.Email_Address,
        record.Mobile,
        record.Location,
        record.Partner,
        record.Application_Name,
        record.Visa_Status,
        record.Sales_Team,
        userId,
        userId
      ]);
    }

    await handleBatchOperations(insertData, userId);
  } catch (error) {
    console.error("Error saving CSV data:", error.message);
    throw new Error(`Error saving CSV data: ${error.message}`);
  }
};

const handleBatchOperations = async (insertData, user_id) => {
  const connection = await pool.getConnection();
  console.log('Acquired database connection for batch operations');

  try {
    await connection.beginTransaction();
    console.log('Transaction started');

    const selectQuery = 'SELECT sno, First_Name, Surname, Date_Of_birth, Email_Address, Mobile, Location, Partner, Application_name, Visa_Status, Sales_Team, Created_By, Modified_By FROM BsbiStudents';
    const [existingRecords] = await connection.query(selectQuery);

    if (existingRecords.length > 0) {
      console.log(`Backing up ${existingRecords.length} existing records`);

      const backupQuery = `
        INSERT INTO BsbiStudentsBackup 
        (sno, First_Name, Surname, Date_Of_birth, Email_Address, Mobile, Location, 
         Partner, Application_name, Visa_Status, Sales_Team, Created_By, Modified_By) 
        VALUES ?`;
      const backupData = existingRecords.map(record => [
        record.sno,
        record.First_Name,
        record.Surname,
        record.Date_Of_birth,
        record.Email_Address,
        record.Mobile,
        record.Location,
        record.Partner,
        record.Application_Name,
        record.Visa_Status,
        record.Sales_Team,
        record.Created_By,
        user_id,
      ]);
      await connection.query(backupQuery, [backupData]);
    }

    if (insertData.length > 0) {
      console.log(`Inserting ${insertData.length} new records`);
      const insertQuery = `
        REPLACE INTO BsbiStudents 
        (sno, First_Name, Surname, Date_Of_birth, Email_Address, Mobile, Location, 
         Partner, Application_name, Visa_Status, Sales_Team, Created_By, Modified_By)
        VALUES ?`;
      await connection.query(insertQuery, [insertData]);
      console.log(`${insertData.length} new records inserted successfully`);
    }

    await connection.commit();
    console.log('Transaction committed successfully');
  } catch (error) {
    await connection.rollback();
    console.error('Transaction failed, rolled back:', error.message);
    throw error;
  } finally {
    connection.release();
    console.log('Database connection released');
  }
};


module.exports = { fetchBsbiStudents, processCsvData }
