const { auth } = require("../middlewares/Auth");
const express = require("express");
const {
  login,
  SignupUser,
  resetPassword,
  forgotPassword,
  verifyEmail,
  // sendEmailVerification,
  setPassword,
  InviteUser,
  acceptInvite,
  getRoleId,
  generateOpenInvite,
  registerUsingOpenInvite,
  getOpenInviteLinks,
  cancelOpenInviteLinks,
  changePassword,
  getAllRoles,
  getAllSideBarMenuItems,
  getAllActions,
  roleStatusUpdate,
  createRole,
  getRoleDetailsById,
  updateRole
} = require("../controllers/AuthController");

const router = express.Router();

// router.post('/signup', signup);
router.post('/login', login);
router.post('/signup', SignupUser);
//router.post('/signup', signup)
// router.post('/request-otp', requestOtp);
// router.post('/verify-otp', verifyOtp);
router.put('/reset-password', resetPassword);
router.post('/forgot-password', forgotPassword);
router.post('/verify-email/:token', verifyEmail);
router.post('/invite', auth, InviteUser);
router.post('/accept-invite/:token', acceptInvite);
router.post('/generateOpenInvite', auth, generateOpenInvite);
router.post('/registerUsingOpenInvite/:openInviteToken', registerUsingOpenInvite);
router.get('/getOpenInviteLinks', auth, getOpenInviteLinks);
router.put('/cancelOpenInviteLinks/:id', auth, cancelOpenInviteLinks);
router.get('/getRolesList', auth, getRoleId);
router.get('/getAllRoles', auth, getAllRoles);
router.get('/getAllSideBarMenuItems', auth, getAllSideBarMenuItems);
router.get('/getAllActions', auth, getAllActions)
router.patch('/role/:roleId/status', auth, roleStatusUpdate);
router.post('/role/createRole', auth, createRole);
router.get('/role/getRoleDetailsById/:id', auth, getRoleDetailsById);
router.put('/role/updateRole/:roleId', auth, updateRole);




router.put('/set-password', auth, setPassword)
router.put('/change-password', auth, changePassword)
// router.post('/send-email-verification/:email', sendEmailVerification);  

module.exports = router;