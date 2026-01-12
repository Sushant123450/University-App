const express = require("express");

const {
    getBsbiBooking,
    getBsbiServices,
    getBsbiStaffMembers,
    getBsbiServicebyServiceId,
    getBsbiStaffAvailability,
    rescheduleBsbiBookingatMicrosoft,
    cancelBsbiBooking,
    getBsbiBookingByAppointmentId,
    createBsbiBooking,
} = require("../../controllers/BSBI/BookingController");
const { auth } = require("../../middlewares/auth");

const router = express.Router();


router.post("/get", auth, getBsbiBooking);
router.get("/details", auth, getBsbiBookingByAppointmentId);
router.post("/create", auth, createBsbiBooking);
router.get("/services/get", auth, getBsbiServices);
router.get("/staffMembers/get", auth, getBsbiStaffMembers);
router.get("/servicebyId/get/:service_id", auth, getBsbiServicebyServiceId);
router.post("/staff/availability", auth, getBsbiStaffAvailability);
router.post("/reschedule/:bookingId", auth, rescheduleBsbiBookingatMicrosoft);
router.post("/cancel/:appointmentId", auth, cancelBsbiBooking);


module.exports = router;
