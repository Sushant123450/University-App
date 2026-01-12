const express = require("express");
const {
  bsbiLogin,
} = require("../../controllers/BSBI/AuthController");

const router = express.Router();
router.post('/login',bsbiLogin);


module.exports = router;