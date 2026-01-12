const express = require("express");
const { getGismaEnrolment } = require("../../controllers/gisma/EnrolmentController");

const router = express.Router();
router.post('/', getGismaEnrolment);
module.exports = router;