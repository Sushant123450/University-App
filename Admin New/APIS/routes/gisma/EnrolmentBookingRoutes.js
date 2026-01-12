const express = require("express");
const { getGismaEnrolmentBookings, updateGismaEnrolmentBookingsStatus, getGismaEnrolmentBookingsHistory } = require("../../controllers/gisma/EnrolmentBookingsHistoryController.js");
const { auth } = require("../../middlewares/Auth");

const router = express.Router();
router.post('/', getGismaEnrolmentBookings);
router.post('/update/status', auth, updateGismaEnrolmentBookingsStatus);
router.get('/getEnrolmentBookingHistory/:sno', getGismaEnrolmentBookingsHistory);
module.exports = router;