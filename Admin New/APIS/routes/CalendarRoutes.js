const express = require("express");
const { getBookingCalendar } = require("../controllers/CalendarController");


const router = express.Router();
router.get('/get',getBookingCalendar);
module.exports = router;