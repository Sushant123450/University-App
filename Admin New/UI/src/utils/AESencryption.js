import CryptoJS from "crypto-js";

export const secret_key = import.meta.env.VITE_SECRET_KEY;

const encryptText = (text) => {
  const encrypted = CryptoJS.AES.encrypt(text, secret_key).toString();
  return encrypted;
};

const decryptText = (encryptedText) => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedText, secret_key);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    if (!decrypted) { 
      throw new Error('Decryption failed');
    }

    return decrypted;
  } catch (error) {
    console.error('Error during decryption:', error.message);
  }
}

const encryptData = (data) => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), secret_key).toString();
};

const decryptData = (encryptedData) => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, secret_key);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};

export { encryptText, decryptText,encryptData, decryptData };
