const express = require("express");
const {
  gismaLogin,
} = require("../../controllers/GISMA/AuthController");

const router = express.Router();


router.post('/login',gismaLogin);

module.exports = router;