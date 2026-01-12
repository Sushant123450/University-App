const express = require("express");
const { getGismaAppointments, updateGismaAppointmentStatus, getGismaAppointmentHistory } = require("../../controllers/gisma/AppointmentController");
// const { upload } = require("../middlewares/multer");
const { auth } = require("../../middlewares/Auth");

const router = express.Router();
router.post('/', getGismaAppointments);
router.post('/update/status', auth, updateGismaAppointmentStatus);
router.get('/getAppointmentHistory/:sno', getGismaAppointmentHistory);
module.exports = router;