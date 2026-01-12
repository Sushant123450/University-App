const { pool } = require("../../config/database");

const fetchBsbiSuitabilityStudents = async ({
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
      SELECT ${selectedColumnString} FROM BsbiSuitabilityStudents
      ${whereClause}
      ORDER BY \`${safeSortField}\` ${safeSortOrder}
      LIMIT ${lmt} OFFSET ${offset}
    `;

    const countQuery = `
      SELECT COUNT(*) AS total FROM BsbiSuitabilityStudents
      ${whereClause}
    `;

    const [students] = await pool.execute(dataQuery, params);
    const [countResult] = await pool.execute(countQuery, params);

    return {
        students,
        total: countResult[0]?.total || 0,
    };
};

module.exports = { fetchBsbiSuitabilityStudents }