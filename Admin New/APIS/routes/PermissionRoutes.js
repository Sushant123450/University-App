// routes/menuRoutes.js
const express = require("express");
const { auth } = require("../middlewares/Auth");
const { getPermissions } = require("../controllers/permissionController");

const router = express.Router();

router.get("/", auth, getPermissions); 

module.exports = router;