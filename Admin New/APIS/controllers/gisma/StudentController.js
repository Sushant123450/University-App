
const { pool } = require("../../config/database");
const { fetchGismaStudents, fetchRedshiftData, backupExistingData, updateExistingData, insertNewData } = require("../../data/gisma/Student");

const getGismaStudents = async (req, res) => {
  try {
    const {
      sno,
      email,
      currentPage = 1,
      limit,
      sortField = 'id',
      sortOrder = 'DESC',
    } = req.body;

    const { students, total } = await fetchGismaStudents({
      sno,
      email,
      currentPage,
      limit,
      sortField,
      sortOrder,
    });

    res.json({ students, total });
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const transferData = async () => {
  const results = {
    success: true,
    message: "Data transfer completed.",
    processed: 0,
    inserted: 0,
    updated: 0,
    skipped: 0,
    failed: [],
  };

  try {
    const redshiftData = await fetchRedshiftData();
    console.log(`Fetched ${redshiftData.length} records from Redshift.`);

    for (const row of redshiftData) {
      results.processed += 1;

      try {
        const [existingData] = await pool.execute(
          `SELECT * FROM GismaStudents WHERE sno = ?`,
          [row.sno]
        );

        if (existingData.length > 0) {
          const existingRecord = existingData[0];
          const hasChanges = Object.keys(row).some(
            (key) => row[key] !== existingRecord[key]
          );

          if (hasChanges) {
            try {
              await Promise.all([
                backupExistingData(existingRecord),
                updateExistingData(row),
              ]);
              results.updated += 1;
              console.log(`Updated and backed up record: ${row.sno}`);
            } catch (updateErr) {
              console.error(`Error updating or backing up record: ${row.sno}`, updateErr);
              results.failed.push({ sno: row.sno, error: updateErr.message });
              results.success = false;
            }
          } else {
            results.skipped += 1;
            console.log(`No changes found for record: ${row.sno}, skipping.`);
          }
        } else {
          try {
            await insertNewData(row);
            results.inserted += 1;
            console.log(`Inserted new record: ${row.sno}`);
          } catch (insertErr) {
            console.error(`Error inserting new record: ${row.sno}`, insertErr);
            results.failed.push({ sno: row.sno, error: insertErr.message });
            results.success = false;
          }
        }
      } catch (recordError) {
        console.error(`Error processing record ID: ${row.sno}`, recordError);
        results.failed.push({ sno: row.sno, error: recordError.message });
        results.success = false;
      }
    }

    return results;
  } catch (error) {
    console.error("Critical error during data transfer:", error);
    return {
      success: false,
      message: "Critical error during data transfer.",
      error: error.message,
      ...results
    };
  }
};


module.exports = { getGismaStudents, transferData };
