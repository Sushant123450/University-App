const CryptoJS = require('crypto-js');
require('../config/env')

const encryptText = (text) => {
  const encrypted = CryptoJS.AES.encrypt(text, process.env.SECRET_KEY).toString();
  return encrypted;
};


const decryptText = (encryptedText) => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedText, process.env.SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    if (!decrypted) {
      throw new Error('Decryption failed');
    }
    return decrypted;
  } catch (error) {
    console.error('Error during decryption:', error.message);
    throw error;
  }
};

const hashPassword = (password) => {
  return CryptoJS.PBKDF2(password, process.env.SECRET_KEY, { keySize: 256 / 32, iterations: 1000 }).toString();
};

const encryptData = (data) => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), process.env.SECRET_KEY).toString();
};

const decryptData = (encryptedData) => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, process.env.SECRET_KEY);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};

module.exports = {
  encryptText,
  decryptText,
  hashPassword,
  encryptData,
  decryptData
}

