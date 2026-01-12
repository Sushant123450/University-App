const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require('../../config/database');
const {decryptText, hashPassword} = require("../../utils/AES");
const { gismaLoginService } = require("../../data/GISMA/Auth");
require("../../config/env");

const gismaLogin = async (req, res) => {
  const { matriculationNumber, dateOfBirth } = req.body;
  const decryptedMatriculationNumber = decryptText(matriculationNumber);
  const decryptedDateOfBirth = decryptText(dateOfBirth);

  if (!decryptedMatriculationNumber || !decryptedDateOfBirth) {
    return res.status(400).json({
      success: false,
      message: "Matriculation number and date of birth are required.",
    });
  }

  try {
    const { userRecord, message } = await gismaLoginService(decryptedMatriculationNumber, decryptedDateOfBirth);
    
    if (!userRecord) {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    const token = jwt.sign(
      {
        userId: userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
        matriculationNumber: userRecord.matriculationNumber,
        dateOfBirth: userRecord.dateOfBirth,
        serviceId: userRecord.serviceId,
      },    
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );  
    
    return res.status(200).json({
      success: true,
      data: { token },
      message: "Login successful",
    });
  } catch (error) {
    console.error('Error during login:', error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred.",
      error: error.message,
    });
  }
};

module.exports = {
  gismaLogin
};
