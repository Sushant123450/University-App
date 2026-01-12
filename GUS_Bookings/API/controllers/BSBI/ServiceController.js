const jwt = require("jsonwebtoken");
const { pool } = require('../../config/database');
const {decryptText, hashPassword} = require("../../utils/AES");
const { getBsbiServiceId } = require("../../data/BSBI/Service");
require("../../config/env");

const getBsbiServiceID = async (req, res) => {
  const { matriculationNumber, location, isInCountry } = req.body;

  const decryptedMatriculationNumber = decryptText(matriculationNumber);

  if (!decryptedMatriculationNumber || !location || isInCountry==null) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  try {
    const result = await getBsbiServiceId(decryptedMatriculationNumber, location, isInCountry);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message:"No Service Id Found",
      });
    }
    
    return res.status(200).json({
      success: true,
      data: result,
      message: "Service Id found successfully",
    });
  } catch (error) {
    console.error('Error finding service id:', error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred.",
      error: error.message,
    });
  }
};

module.exports = {
    getBsbiServiceID
};
