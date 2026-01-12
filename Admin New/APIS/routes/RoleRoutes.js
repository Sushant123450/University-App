const express = require("express");
const {auth} = require("../middlewares/Auth");
const {
    getActiveRoles
} = require("../controllers/roleController");

const router = express.Router();

router.get("/active/get",auth, getActiveRoles);

module.exports = router;