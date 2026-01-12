// routes/menuRoutes.js
const express = require("express");
const { auth } = require("../middlewares/Auth");
const { getSidebarMenuItems } = require("../controllers/menuController");

const router = express.Router();

router.get("/items", auth, getSidebarMenuItems); 

module.exports = router;