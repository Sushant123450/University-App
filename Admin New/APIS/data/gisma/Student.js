const { pool } = require("../../config/database");
const { getRedshiftClient } = require("../../config/redshiftConfig");

const fetchGismaStudents = async ({
  sno,
  email,
  currentPage = 1,
  limit,
  sortField = 'id',
  sortOrder = 'DESC',
}) => {
  const lmt = Math.max(parseInt(limit) || 10, 1);
  const offset = Math.max((parseInt(currentPage, 10) - 1) * lmt, 0);

  const [columnsResult] = await pool.execute(`SHOW COLUMNS FROM GismaStudents`);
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
  if (email && allowedColumns.includes('email')) {
    whereConditions.push('email LIKE ?');
    params.push(`%${email.trim()}%`);
  }


  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  const selectedColumnString = selectedColumns.map(col => `\`${col}\``).join(', ');

  const dataQuery = `
    SELECT ${selectedColumnString} FROM GismaStudents
    ${whereClause}
    ORDER BY \`${safeSortField}\` ${safeSortOrder}
    LIMIT ${lmt} OFFSET ${offset}
  `;

  const countQuery = `
    SELECT COUNT(*) AS total FROM GismaStudents
    ${whereClause}
  `;


  const [students] = await pool.execute(dataQuery, params);
  const [countResult] = await pool.execute(countQuery, params);

  return {
    students,
    total: countResult[0]?.total || 0,
  };
};


const fetchRedshiftData = async () => {
  const client = getRedshiftClient();
  await client.connect();

  try {
    const result = await client.query(`
      SELECT DISTINCT 
        sno, 
        firstname, 
        surname, 
        "date of birth", 
        email, 
        MAX("interview type") AS "interview type"
      FROM public."ghs_report_redshift_report_2025_"
      WHERE scheduled = 'TBC'
        AND ("interview result" = '' OR "interview result" IS NULL)
      GROUP BY sno, firstname, surname, "date of birth", email;
    `);
    return result.rows;
  } catch (error) {
    console.error("Error fetching Redshift data:", error);
    return [];
  } finally {
    await client.end();
  }
};


const checkExistingRecords = async (sno) => {
  try {
    const [existingRows] = await pool.execute(
      `SELECT * FROM GismaStudents WHERE sno = ?`,
      [sno]
    );
    return existingRows.length > 0;
  } catch (error) {
    console.error("Error checking existing records:", error);
    return false;
  }
};

const backupExistingData = async (row) => {
  try {
    const values = [
      row["sno"],
      row["firstname"],
      row["surname"],
      row["date of birth"],
      row["email"],
      row["interview type"],
    ].map(val => val ?? null);

    await pool.execute(
      `INSERT INTO GismaStudentsBackup (
        sno, 
        firstname, 
        surname,      
        \`date of birth\`,                
        email,               
        \`interview type\`    
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      values
    );
  } catch (error) {
    console.error("Error backing up data:", error);
  }
};


const updateExistingData = async (row) => {
  try {
    const values = [
      row["firstname"],
      row["surname"],
      row["date of birth"],
      row["email"],
      row["interview type"],
      row["sno"] // WHERE condition
    ].map(val => val ?? null);

    await pool.execute(
      `UPDATE GismaStudents
       SET 
         firstname = ?, 
         surname = ?, 
         \`date of birth\` = ?, 
         email = ?, 
         \`interview type\` = ?
       WHERE sno = ?`,
      values
    );
  } catch (error) {
    console.error("Error updating data:", error);
  }
};


const insertNewData = async (row) => {
  try {
    const values = [
      row["sno"],
      row["firstname"],
      row["surname"],
      row["date of birth"],
      row["email"],
      row["interview type"]
    ].map(val => val ?? null);

    await pool.execute(
      `INSERT INTO GismaStudents (
        sno, 
        firstname, 
        surname,      
        \`date of birth\`,                
        email,                     
        \`interview type\`    
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      values
    );
  } catch (error) {
    console.error("Error inserting new data:", error);
  }
};

module.exports = {
  fetchGismaStudents,
  fetchRedshiftData,
  checkExistingRecords,
  backupExistingData,
  updateExistingData,
  insertNewData
};
