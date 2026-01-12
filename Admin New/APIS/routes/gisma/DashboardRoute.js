const express = require("express");
const { auth } = require("../../middlewares/Auth");
const {
  getAllAppointmentStatus,
  getAllBookingStatus,
  getAllStaffAssigned,
  getAllInterviewBooking,
  getMetrics,
  getgismaBookingData,
  getAllAppointmentData,
  getserviceVsStaffChartData,
  getGismaAppointmentsData
} = require("../../controllers/gisma/DashboardController");

const router = express.Router();
router.get("/getAllAppointmentStatus", auth, getAllAppointmentStatus);
router.get("/getAllBookingStatus", auth, getAllBookingStatus);
router.get("/getAllStaffAssigned", auth, getAllStaffAssigned);
router.get("/getAllInterviewBooking", auth, getAllInterviewBooking);

router.get("/getMetrics", auth, getMetrics);

router.get("/getgismaBookingData", getgismaBookingData);
router.get("/getAllAppointmentData", getAllAppointmentData);
router.get("/getserviceVsStaffChartData", auth, getserviceVsStaffChartData);
router.get("/getGismaAppointmentsData", auth, getGismaAppointmentsData);


module.exports = router;
