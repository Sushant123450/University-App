const express = require("express");
const { getBsbiSuitabilityStudents } = require("../../controllers/bsbi/SuitabilityStudentController.js");
const { auth } = require("../../middlewares/Auth.js");

const router = express.Router();
router.post('/', auth, getBsbiSuitabilityStudents);
module.exports = router;