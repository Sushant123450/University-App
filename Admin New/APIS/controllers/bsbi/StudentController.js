const csv = require("csvtojson");
const {
  fetchBsbiStudents,
  processCsvData,
} = require("../../data/bsbi/Student");

const getBsbiStudents = async (req, res) => {
  try {
    const {
      sno,
      email,
      currentPage = 1,
      limit,
      sortField = "id",
      sortOrder = "DESC",
    } = req.body;

    const { students, total } = await fetchBsbiStudents({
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

const uploadCsvData = async (req, res) => {
  try {
    const file = req.file;
    const userId = req.user.userId;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!userId) {
      return res.status(400).json({ message: "No User ID found" });
    }

    const filePath = file.path;
    const students = await csv().fromFile(filePath);

    if (!students || students.length === 0) {
      return res.status(400).json({ message: "CSV file is empty or invalid." });
    }

    const expectedHeaders = [
      "sno", "First_Name", "Surname", "Date_Of_birth",
      "Email_Address", "Mobile", "Location", "Partner",
      "Application_Name", "Visa_Status", "Sales_Team"
    ];

    const csvHeaders = Object.keys(students[0]);

    const headersValid = expectedHeaders.every(header => csvHeaders.includes(header));

    if (!headersValid) {
      return res.status(400).json({ message: "CSV file must contain all required headers." });
    }

    const hasData = students.some(student => Object.values(student).some(value => value));

    if (!hasData) {
      return res.status(400).json({ message: "CSV file contains no data rows." });
    }

    try {
      const studentsJSON = JSON.stringify(students);
      await processCsvData(studentsJSON, userId);
    } catch (err) {
      console.error(`Error processing CSV data: ${err.message}`);
      return res.status(500).json({ message: `Error processing data: ${err.message}` });
    }

    res.status(200).json({
      message: "File processed and data inserted/updated successfully",
    });
  } catch (error) {
    console.error("Error uploading CSV:", error.message);
    return res.status(500).json({ message: `Error processing file: ${error.message}` });
  }
};

module.exports = { getBsbiStudents, uploadCsvData }
