const express = require("express");
const { getBsbiSuitabilityAppointments, updateBsbiSuitabilityAppointmentStatus, getBsbiSuitabilityAppointmentHistory } = require("../../controllers/bsbi/SuitabilityAppointmentController.js");
const { auth } = require("../../middlewares/Auth");


const router = express.Router();
router.post('/', getBsbiSuitabilityAppointments);
router.post('/update/status', auth, updateBsbiSuitabilityAppointmentStatus);
router.get('/getSuitabilityAppointmentHistory/:sno', getBsbiSuitabilityAppointmentHistory);
module.exports = router;