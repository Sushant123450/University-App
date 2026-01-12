const express = require("express");
const { getBsbiServiceID } = require("../../controllers/BSBI/ServiceController");

const router = express.Router();
router.post('/id',getBsbiServiceID);


module.exports = router;