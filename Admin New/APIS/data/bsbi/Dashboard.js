const { pool } = require("../../config/database");

const getAllCampusLocationFunc = async () => {
    try {
        const query = "SELECT DISTINCT Location FROM BsbiStudents";
        const [rows] = await pool.execute(query);
        const locations = rows.map((row) => row.Location);
        return locations;
    } catch (error) {
        console.error("Error fetching campus locations:", error.message);
        throw error;
    }
};

const getAllStudyProgramFunc = async () => {
    try {
        const query = "SELECT DISTINCT Application_Name FROM BsbiStudents WHERE Application_Name IS NOT NULL;";
        const [rows] = await pool.execute(query);
        const studyProgram = rows.map((row) => row.Application_Name);
        return studyProgram;
    } catch (error) {
        console.error("Error fetching Study Program:", error.message);
        throw error;
    }
}

const getAllSalesTeamFunc = async () => {
    try {
        const query = `SELECT DISTINCT Sales_Team FROM BsbiStudents WHERE Sales_Team IS NOT NULL AND Sales_Team<>"";`;
        const [rows] = await pool.execute(query);
        const salesTeam = rows.map((row) => row.Sales_Team);
        return salesTeam;
    } catch (error) {
        console.error("Error fetching Sales Teams:", error.message);
        throw error;
    }
}

const getAllAdcademicBodyFunc = async () => {
    try {
        const query = `SELECT DISTINCT Partner FROM BsbiStudents WHERE Partner IS NOT NULL AND Partner<>"";`;
        const [rows] = await pool.execute(query);
        const adcademicBody = rows.map((row) => row.Partner);
        return adcademicBody;
    } catch (error) {
        console.error("Error fetching Adcademic Body:", error.message);
        throw error;
    }
}

const getMetricsFunc = async ({ filters = {} }) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.campusLocation) {
            conditions.push("s.Location = ?");
            values.push(filters.campusLocation);
        }

        if (filters.studyProgram) {
            conditions.push("s.Application_Name = ?");
            values.push(filters.studyProgram);
        }

        if (filters.salesTeam) {
            conditions.push("s.Sales_Team = ?");
            values.push(filters.salesTeam);
        }

        if (filters.academicBody) {
            conditions.push("s.Partner = ?");
            values.push(filters.academicBody);
        }

        if (filters.studentId) {
            conditions.push("s.sno LIKE ?");
            values.push(`%${filters.studentId}%`);
        }

        const baseWhereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

        const expectedQuery = `SELECT COUNT(*) AS total FROM BsbiStudents s ${baseWhereClause}`;
        const [expectedResult] = await pool.execute(expectedQuery, values);

        const totalEnrollQuery = `
            SELECT COUNT(*) AS total 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            b.matriculationStatus LIKE '%Enrolled%'
        `;
        const [totalEnrollResult] = await pool.execute(totalEnrollQuery, values);

        const noShowQuery = `
            SELECT COUNT(*) AS total 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            b.matriculationStatus = 'No Show'
        `;
        const [noShowResult] = await pool.execute(noShowQuery, values);

        const othersQuery = `
            SELECT COUNT(*) AS total 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            b.matriculationStatus IN ('On Hold', 'Canceled', 'Duplicate', 'Deferred after enrollment')
        `;
        const [otherResult] = await pool.execute(othersQuery, values);

        const deferralQuery = `
            SELECT b.studentDeferralStatus as name, COUNT(*) AS value 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            b.studentDeferralStatus IS NOT NULL
            GROUP BY b.studentDeferralStatus
        `;
        const [deferralResultsRaw] = await pool.execute(deferralQuery, values);

        const deferralResults = deferralResultsRaw.map(item => ({
            name: item.name.replace(/^Deferred/, 'Def'),
            value: item.value
        }));

        const pending = expectedResult[0].total - totalEnrollResult[0].total < 0 ? 0 : expectedResult[0].total - totalEnrollResult[0].total;

        return {
            expected: expectedResult[0].total,
            totalEnroll: totalEnrollResult[0].total,
            noShow: noShowResult[0].total,
            others: otherResult[0].total,
            pending,
            deferralResults
        };
    } catch (error) {
        console.error("Error fetching metrics:", error.message);
        throw error;
    }
};

const getVisaStatusDataFunc = async ({ filters = {} }) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.campusLocation) {
            conditions.push("s.Location = ?");
            values.push(filters.campusLocation);
        }

        if (filters.studyProgram) {
            conditions.push("s.Application_Name = ?");
            values.push(filters.studyProgram);
        }

        if (filters.salesTeam) {
            conditions.push("s.Sales_Team = ?");
            values.push(filters.salesTeam);
        }

        if (filters.academicBody) {
            conditions.push("s.Partner = ?");
            values.push(filters.academicBody);
        }

        if (filters.studentId) {
            conditions.push("s.sno LIKE ?");
            values.push(`%${filters.studentId}%`);
        }

        const baseWhereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

        const grantedQuery = `
            SELECT COUNT(s.Visa_Status) AS granted 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            s.Visa_Status = 'Granted'
        `;

        const deniedQuery = `
            SELECT COUNT(s.Visa_Status) AS denied 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            s.Visa_Status <> 'Granted'
        `;

        const [[grantedRow]] = await pool.execute(grantedQuery, values);
        const [[deniedRow]] = await pool.execute(deniedQuery, values);

        return {
            granted: grantedRow.granted,
            denied: deniedRow.denied,
        };
    } catch (error) {
        console.error("Error fetching visa status data:", error.message);
        throw error;
    }
};

const getEnrollmentByLocationFunc = async ({ filters = {} }) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.campusLocation) {
            conditions.push("s.Location = ?");
            values.push(filters.campusLocation);
        }

        if (filters.studyProgram) {
            conditions.push("s.Application_Name = ?");
            values.push(filters.studyProgram);
        }

        if (filters.salesTeam) {
            conditions.push("s.Sales_Team = ?");
            values.push(filters.salesTeam);
        }

        if (filters.academicBody) {
            conditions.push("s.Partner = ?");
            values.push(filters.academicBody);
        }

        if (filters.studentId) {
            conditions.push("s.sno LIKE ?");
            values.push(`%${filters.studentId}%`);
        }

        const baseWhereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

        const query = `
            SELECT s.Location, COUNT(*) AS count 
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            s.Location IS NOT NULL
            GROUP BY s.Location
        `;

        const [rows] = await pool.execute(query, values);

        return rows;
    } catch (error) {
        console.error("Error fetching enrollment by location:", error.message);
        throw error;
    }
};

const getEnrollmentBySalesTeamFunc = async ({ filters = {} }) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.campusLocation) {
            conditions.push("s.Location = ?");
            values.push(filters.campusLocation);
        }

        if (filters.studyProgram) {
            conditions.push("s.Application_Name = ?");
            values.push(filters.studyProgram);
        }

        if (filters.salesTeam) {
            conditions.push("s.Sales_Team = ?");
            values.push(filters.salesTeam);
        }

        if (filters.academicBody) {
            conditions.push("s.Partner = ?");
            values.push(filters.academicBody);
        }

        if (filters.studentId) {
            conditions.push("s.sno LIKE ?");
            values.push(`%${filters.studentId}%`);
        }

        const baseWhereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

        // 1. Get distinct sales teams under base filters
        const salesTeamQuery = `
            SELECT DISTINCT s.Sales_Team 
            FROM BsbiStudents s
            ${baseWhereClause}
        `;
        const [salesTeamsResult] = await pool.execute(salesTeamQuery, values);
        const salesTeams = salesTeamsResult.map(row => row.Sales_Team || "No Info");

        // 2. Fetch enrollment data for each team
        const salesData = [];

        for (const team of salesTeams) {
            const teamConditions = [...conditions];
            const teamValues = [...values];

            // If `salesTeam` was already part of base filters, remove it (we override per team)
            const index = teamConditions.findIndex(c => c.includes("Sales_Team = ?"));
            if (index > -1) {
                teamConditions.splice(index, 1);
                teamValues.splice(index, 1);
            }

            if (team === "No Info") {
                teamConditions.push("(s.Sales_Team = 'No Info' OR s.Sales_Team = '' or s.Sales_Team IS NULL)");
            } else {
                teamConditions.push("s.Sales_Team = ?");
                teamValues.push(team);
            }

            const teamWhereClause = teamConditions.length ? `WHERE ${teamConditions.join(" AND ")}` : "";

            const totalQuery = `
                SELECT COUNT(*) AS total 
                FROM BsbiStudents s
                ${teamWhereClause}
            `;
            const [totalResult] = await pool.execute(totalQuery, teamValues);

            const enrolledQuery = `
                SELECT COUNT(*) AS total 
                FROM BsbiStudents s
                JOIN BsbiBookings b ON s.sno = b.matriculationNumber
                ${teamWhereClause ? teamWhereClause + " AND" : "WHERE"} 
                b.matriculationStatus LIKE '%Enrolled%'
            `;
            const [enrolledResult] = await pool.execute(enrolledQuery, teamValues);

            const total = totalResult[0].total || 0;
            const enrolled = enrolledResult[0].total || 0;
            const pending = Math.max(total - enrolled, 0);

            salesData.push({
                name: team,
                Enrolled: enrolled,
                Pending: pending,
            });
        }

        salesData.sort((a, b) => a.name.localeCompare(b.name));
        return salesData;
    } catch (error) {
        console.error("Error fetching enrollment by sales team:", error.message);
        throw error;
    }
};

const getMatriculationVsStudyProgramFunc = async ({ filters = {} }) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.campusLocation) {
            conditions.push("s.Location = ?");
            values.push(filters.campusLocation);
        }

        if (filters.studyProgram) {
            conditions.push("s.Application_Name = ?");
            values.push(filters.studyProgram);
        }

        if (filters.salesTeam) {
            conditions.push("s.Sales_Team = ?");
            values.push(filters.salesTeam);
        }

        if (filters.academicBody) {
            conditions.push("s.Partner = ?");
            values.push(filters.academicBody);
        }

        if (filters.studentId) {
            conditions.push("s.sno LIKE ?");
            values.push(`%${filters.studentId}%`);
        }

        const baseWhereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

        const query = `
            SELECT b.matriculationStatus AS status, s.Application_Name AS studyProgram, COUNT(*) AS count
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            b.matriculationStatus IS NOT NULL AND s.Application_Name IS NOT NULL
            GROUP BY b.matriculationStatus, s.Application_Name
        `;

        const [rows] = await pool.execute(query, values);

        const [studyProgramRows] = await pool.execute(
            `SELECT DISTINCT Application_Name FROM BsbiStudents WHERE Application_Name IS NOT NULL AND Application_Name <> ""`
        );
        const studyPrograms = studyProgramRows.map(row => row.Application_Name);

        const [statusRows] = await pool.execute(
            `SELECT DISTINCT matriculationStatus FROM BsbiBookings WHERE matriculationStatus IS NOT NULL AND matriculationStatus <> ""`
        );
        const matriculationStatuses = statusRows.map(row => row.matriculationStatus);

        const matrix = {};
        matriculationStatuses.forEach(status => {
            matrix[status] = {};
            studyPrograms.forEach(sp => matrix[status][sp] = 0);
        });

        rows.forEach(({ status, studyProgram, count }) => {
            if (matrix[status] && matrix[status][studyProgram] !== undefined) {
                matrix[status][studyProgram] = count;
            }
        });

        const headers = ["Matriculation Status", ...studyPrograms];
        const rowsMatrix = matriculationStatuses.map(status => [
            status,
            ...studyPrograms.map(sp => matrix[status][sp])
        ]);

        const totalRow = [
            "Total",
            ...studyPrograms.map(sp => {
                return matriculationStatuses.reduce((sum, status) => sum + matrix[status][sp], 0);
            })
        ];

        return {
            headers,
            rows: rowsMatrix,
            total: totalRow
        };

    } catch (error) {
        console.error("Error fetching matriculation vs study program:", error.message);
        throw error;
    }
};

const getMatriculationVsSalesTeamFunc = async ({ filters = {} }) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.campusLocation) {
            conditions.push("s.Location = ?");
            values.push(filters.campusLocation);
        }

        if (filters.studyProgram) {
            conditions.push("s.Application_Name = ?");
            values.push(filters.studyProgram);
        }

        if (filters.salesTeam) {
            conditions.push("s.Sales_Team = ?");
            values.push(filters.salesTeam);
        }

        if (filters.academicBody) {
            conditions.push("s.Partner = ?");
            values.push(filters.academicBody);
        }

        if (filters.studentId) {
            conditions.push("s.sno LIKE ?");
            values.push(`%${filters.studentId}%`);
        }

        const baseWhereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

        const query = `
            SELECT b.matriculationStatus AS status, s.Sales_Team, COUNT(*) AS count
            FROM BsbiStudents s
            JOIN BsbiBookings b ON s.sno = b.matriculationNumber
            ${baseWhereClause ? baseWhereClause + " AND" : "WHERE"} 
            b.matriculationStatus IS NOT NULL AND s.Sales_Team IS NOT NULL
            GROUP BY b.matriculationStatus, s.Sales_Team
        `;

        const [rows] = await pool.execute(query, values);

        const [salesTeamRows] = await pool.execute(
            `SELECT DISTINCT Sales_Team FROM BsbiStudents WHERE Sales_Team IS NOT NULL AND Sales_Team <> ""`
        );
        const salesTeams = salesTeamRows.map(row => row.Sales_Team || "No Info");

        const [statusRows] = await pool.execute(
            `SELECT DISTINCT matriculationStatus FROM BsbiBookings WHERE matriculationStatus IS NOT NULL AND matriculationStatus <> ""`
        );
        const matriculationStatuses = statusRows.map(row => row.matriculationStatus);

        const matrix = {};
        matriculationStatuses.forEach(status => {
            matrix[status] = {};
            salesTeams.forEach(team => matrix[status][team] = 0);
        });

        rows.forEach(({ status, Sales_Team, count }) => {
            if (matrix[status] && matrix[status][Sales_Team] !== undefined) {
                matrix[status][Sales_Team] = count;
            }
        });

        const headers = ["Matriculation Status", ...salesTeams];
        const rowsMatrix = matriculationStatuses.map(status => [
            status,
            ...salesTeams.map(team => matrix[status][team])
        ]);

        const totalRow = [
            "Total",
            ...salesTeams.map(team => {
                return matriculationStatuses.reduce((sum, status) => sum + matrix[status][team], 0);
            })
        ];

        return {
            headers,
            rows: rowsMatrix,
            total: totalRow
        };

    } catch (error) {
        console.error("Error fetching matriculation vs sales team:", error.message);
        throw error;
    }
};

module.exports = { 
    getAllCampusLocationFunc, 
    getAllStudyProgramFunc, 
    getAllSalesTeamFunc, 
    getAllAdcademicBodyFunc, 
    getMetricsFunc, 
    getVisaStatusDataFunc, 
    getEnrollmentByLocationFunc, 
    getEnrollmentBySalesTeamFunc, 
    getMatriculationVsStudyProgramFunc, 
    getMatriculationVsSalesTeamFunc 
}