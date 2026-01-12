const {
  getAllAppointmentStatusFunc,
  getAllBookingStatusFunc,
  getAllStaffAssignedFunc,
  getAllInterviewBookingFunc,
  getMetricsFunc,
  getgismaBookingDataFunc,
  getserviceVsStaffChartDataFunc,
  getAllAppointmentDataFunc,
  getGismaAppointmentsDataFunc
} = require("../../data/gisma/Dashboard");

const getAllAppointmentStatus = async (req, res) => {
  try {
    const response = await getAllAppointmentStatusFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No Appointment status found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch Appointment status:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllBookingStatus = async (req, res) => {
  try {
    const response = await getAllBookingStatusFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No Booking status found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch Booking status:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllStaffAssigned = async (req, res) => {
  try {
    const response = await getAllStaffAssignedFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No Staff Assigned found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch staff assigned:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllInterviewBooking = async (req, res) => {
  try {
    const response = await getAllInterviewBookingFunc();

    if (!response || response.length === 0) {
      return res.status(404).json({ message: "No Interview Booking found." });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch interview Booking:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getMetrics = async (req, res) => {
  try {
    const filters = req.query;

    const response = await getMetricsFunc({ filters });
    if (!response) {
      return res.status(404).json({
        message: "Unable to fetch metrics",
      });
    }
    let data = [
      { name: "Total Booking", value: response.totalBookings, icon: "LuUsers" },
      { name: "New Booking", value: response.newBookings, icon: "BiBookAdd" },
      { name: "Rebooked", value: response.rebooked, icon: "IoMdRepeat" },
      { name: "Cancelled", value: response.cancelled, icon: "MdOutlineCancel" },
      { name: "Completed", value: response.completed, icon: "MdUpdate" },
      { name: "No Show", value: response.noShow, icon: "LuUserX" },
    ];
    res.status(200).json(data);
  } catch (error) {
    console.error("Failed to fetch bookings status:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getgismaBookingData = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getgismaBookingDataFunc({ filters });

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch gismaBookingData status:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getAllAppointmentData = async (req, res) => {
  try {
    const filters = req.query;

    const response = await getAllAppointmentDataFunc({ filters });

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch All Appointment data found:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getserviceVsStaffChartData = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getserviceVsStaffChartDataFunc({ filters });

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch gismaBookingData status:", error.message);
    res.status(500).json({ error: "Internal Server Error", message: error });
  }
};

const getGismaAppointmentsData = async (req, res) => {
  try {
    const filters = req.query;
    const response = await getGismaAppointmentsDataFunc({ filters });

    res.status(200).json(response);
  } catch (error) {
    console.error("Failed to fetch Gisma Appointment for Matric:", error.message);
    res.status(500).json({ error: "Internal Server Error", message: error });
  }
};


module.exports = {
  getAllAppointmentStatus,
  getAllBookingStatus,
  getAllStaffAssigned,
  getAllInterviewBooking,
  getMetrics,
  getgismaBookingData,
  getAllAppointmentData,
  getserviceVsStaffChartData,
  getGismaAppointmentsData
};
