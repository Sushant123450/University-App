const express = require("express");
const { auth } = require("../../middlewares/Auth");
const { getAllCampusLocation, getAllStudyProgram, getAllSalesTeam, getAllAdcademicBody, getMetrics, getVisaStatusData, getEnrollmentByLocation, getEnrollmentBySalesTeam, getMatriculationVsStudyProgram, getMatriculationVsSalesTeam } = require("../../controllers/bsbi/DashboardController");

const router = express.Router();
router.get('/getAllCampusLocation', auth, getAllCampusLocation);
router.get('/getAllStudyProgram', auth, getAllStudyProgram);
router.get('/getAllSalesTeam', auth, getAllSalesTeam);
router.get('/getAllAcademicBody', auth, getAllAdcademicBody);

router.get("/getMetrics", auth, getMetrics)

router.get('/getVisaStatusData', auth, getVisaStatusData);
router.get('/getEnrollmentByLocation', auth, getEnrollmentByLocation);
router.get('/getEnrollmentBySalesTeam', auth, getEnrollmentBySalesTeam);
router.get('/getMatriculationVsStudyProgram', auth, getMatriculationVsStudyProgram);
router.get('/getMatriculationVsSalesTeam', auth, getMatriculationVsSalesTeam);

module.exports = router;

