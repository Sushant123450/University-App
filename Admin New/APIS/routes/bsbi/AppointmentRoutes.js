const express = require("express");
const { getBsbiAppointments, updateBsbiAppointmentStatus, getBsbiAppointmentHistory } = require("../../controllers/bsbi/AppointmentController");
// const { upload } = require("../middlewares/multer");
const { auth } = require("../../middlewares/Auth");


const router = express.Router();
router.post('/', getBsbiAppointments);
router.post('/update/status', auth, updateBsbiAppointmentStatus);
router.get('/getAppointmentHistory/:sno', getBsbiAppointmentHistory);
module.exports = router;