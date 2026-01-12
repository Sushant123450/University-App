const jwt = require("jsonwebtoken");
require('../config/env')

exports.auth = (req, res, next) => {

  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {

    if (err) {
      console.log(err);
      return res.status(401).json({ message: 'Unauthorized.' });
    }

    req.user = decoded;

    next();
  });
};