const express = require("express");

const {
    getGismaBooking,
    getGismaServices,
    getGismaStaffMembers,
    getGismaServicebyServiceId,
    getGismaStaffAvailability,
    rescheduleGismaBookingatMicrosoft,
    cancelGismaBooking,
    getGismaBookingByAppointmentId,
    createGismaBooking,
} = require("../../controllers/GISMA/BookingController");
const { auth } = require("../../middlewares/auth");

const router = express.Router();


router.post("/get", auth, getGismaBooking);
router.get("/details", auth, getGismaBookingByAppointmentId);
router.post("/create", auth, createGismaBooking);
router.get("/services/get", auth, getGismaServices);
router.get("/staffMembers/get", auth, getGismaStaffMembers);
router.get("/servicebyId/get/:service_id", auth, getGismaServicebyServiceId);
router.post("/staff/availability", auth, getGismaStaffAvailability);
router.post("/reschedule/:bookingId", auth, rescheduleGismaBookingatMicrosoft);
router.post("/cancel/:appointmentId", auth, cancelGismaBooking);


module.exports = router;
