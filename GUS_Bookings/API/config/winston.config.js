const winston = require('winston');
const fs = require('fs');
const path = require('path');

// Create log directories if they don't exist
const logDir = path.join(__dirname, 'logs');
const successDir = path.join(logDir, 'success');
const errorDir = path.join(logDir, 'error');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}
if (!fs.existsSync(successDir)) {
  fs.mkdirSync(successDir);
}
if (!fs.existsSync(errorDir)) {
  fs.mkdirSync(errorDir);
}

// Create a custom transport
class CustomTransport extends winston.Transport {
  constructor(opts) {
    super(opts);
  }

  log(info, callback) {
    setImmediate(() => {
      this.emit('logged', info);
    });

    const logMessage = JSON.stringify({
      timestamp: new Date().toISOString(),
      level: info.level,
      message: info.message,
    });

    const logFilePath =
      info.level === 'error'
        ? path.join(errorDir, `${new Date().toISOString().split('T')[0]}.log`)
        : path.join(successDir, `${new Date().toISOString().split('T')[0]}.log`);

    // Append the log message to the corresponding file
    fs.appendFile(logFilePath, logMessage + '\n', (err) => {
      if (err) {
        console.error('Failed to write log:', err);
      }
    });

    callback();
  }
}

// Create the logger instance
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return JSON.stringify({
        timestamp,
        level,
        message,
      });
    })
  ),
  transports: [
    // new winston.transports.Console(), // Log to console
    new CustomTransport(),              // Custom transport for file logging
  ],
});

// Add console transport only in non-production environments
// if (process.env.NODE_ENV !== 'production') {
//   logger.add(new winston.transports.Console({
//     format: winston.format.combine(
//       winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
//       winston.format.printf(({ timestamp, level, message }) => {
//         return `${timestamp} [${level}]: ${message}`; // Custom console log format
//       })
//     ),
//   }));
// }

module.exports = logger;
