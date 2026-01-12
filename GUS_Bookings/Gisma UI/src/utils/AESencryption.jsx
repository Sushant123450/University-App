import CryptoJS from "crypto-js";
import { secret_key } from "../helper/global";


const encryptText = (text) => {
  const encrypted = CryptoJS.AES.encrypt(text, secret_key).toString();
  return encrypted;
};

const encryptData = (data) => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), secret_key).toString();
};

const decryptData = (encryptedData) => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, secret_key);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};

export { encryptText,encryptData,decryptData };
