const {
  getAllCampusLocationFunc,
  getAllStudyProgramFunc,
  getAllSalesTeamFunc,
  getAllAdcademicBodyFunc,
  getMetricsFunc,
  getVisaStatusDataFunc,
  getEnrollmentByLocationFunc,
  getEnrollmentBySalesTeamFunc,
  getMatriculationVsStudyProgramFunc,
  getMatriculationVsSalesTeamFunc,
} = require("../../data/bsbi/Dashboard");

const getAllCampusLocation = async (req, res) => {
  try {
    const response = await getAllCampusLocationFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No campus locations found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch campus locations:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllStudyProgram = async (req, res) => {
  try {
    const response = await getAllStudyProgramFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No study program found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch study programs:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllSalesTeam = async (req, res) => {
  try {
    const response = await getAllSalesTeamFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No sales team found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch sales team:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllAdcademicBody = async (req, res) => {
  try {
    const response = await getAllAdcademicBodyFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No academic body found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch academic body:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getMetrics = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getMetricsFunc({ filters });

    if (!response) {
      return res.status(404).json({ message: "No metric data found." });
    }

    let data = [
      { name: "Expected", value: response.expected, icon: "LuUsers" },
      {
        name: "Pending",
        value: response.pending,
        icon: "MdPendingActions",
      },
      { name: "Total Bookings", value: response.totalEnroll, icon: "FaTasks" },
      {
        name: "In Progress Bookings",
        value: response.nullResult || "-",
        icon: "MdPendingActions",
      },
      {
        title: "Booked",
        data: [
          { name: "Total Enrolled", value: response.totalEnroll },
          { name: "No Show", value: response.noShow },
          { name: "Other", value: response.others },
        ],
      },
      {
        title: "Defferals",
        data: response.deferralResults
      },
    ];
    res.status(200).json(data);
  } catch (error) {
    console.error("Failed to fetch campus locations:", error.message);
    res.status(500).json({ error: "Internal Server Error", message: error });
  }
};

const getVisaStatusData = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getVisaStatusDataFunc({ filters });

    const visaStatusArray = [
      { name: "Granted", value: response.granted },
      { name: "Not Granted", value: response.denied },
    ];
    res.status(200).json(visaStatusArray);
  } catch (error) {
    console.error("Failed to fetch visa status data:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getEnrollmentByLocation = async (req, res) => {

  try {
    const filters = req.query;
    const response = await getEnrollmentByLocationFunc({ filters });

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch visa status data:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getEnrollmentBySalesTeam = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getEnrollmentBySalesTeamFunc({ filters });

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch visa status data:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getMatriculationVsStudyProgram = async (req, res) => {

  try {
    const filters = req.query;
    const response = await getMatriculationVsStudyProgramFunc({ filters });

    if (!response) {
      return res.status(404).json({ message: "No data found." });
    }
    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch visa status data:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getMatriculationVsSalesTeam = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getMatriculationVsSalesTeamFunc({ filters });

    if (!response) {
      return res.status(404).json({ message: "No data found." });
    }
    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch visa status data:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  getAllCampusLocation,
  getAllStudyProgram,
  getAllSalesTeam,
  getAllAdcademicBody,
  getMetrics,
  getVisaStatusData,
  getEnrollmentByLocation,
  getEnrollmentBySalesTeam,
  getMatriculationVsStudyProgram,
  getMatriculationVsSalesTeam,
};
