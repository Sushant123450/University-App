const express = require("express");
const { getGismaStudents, transferData } = require("../../controllers/gisma/StudentController");
// const { upload } = require("../middlewares/multer");

const router = express.Router();
router.post('/', getGismaStudents);
router.post('/transfer-data',transferData)
module.exports = router;