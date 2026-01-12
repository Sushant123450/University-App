const express = require("express");
const { getBsbiStudents, uploadCsvData } = require("../../controllers/bsbi/StudentController");
const { upload } = require("../../middlewares/multer");
const { auth } = require("../../middlewares/Auth");

const router = express.Router();
router.post('/', getBsbiStudents);
router.post('/create', auth , upload.single("document"), uploadCsvData);
module.exports = router;