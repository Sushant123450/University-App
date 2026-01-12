const express = require('express');
const { getAllUsers, editUser } = require('../controllers/UserController.js');
const { auth } = require("../middlewares/Auth");
const router = express.Router();

router.get("/all", auth, getAllUsers);
router.put("/edit", auth, editUser);
module.exports = router;