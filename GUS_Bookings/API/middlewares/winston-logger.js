const logger = require('../config/winston.config');

const requestLogger = (req, res, next) => {
  const { method, url, headers, query, body } = req; 

  const startTime = Date.now();
  const originalSend = res.send;

  res.send = function (responseBody) {
    const duration = Date.now() - startTime;
    const status = res.statusCode;
    let message = "No message available";
    let parsedResponse = typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody;
    // message = parsedResponse.message

    const logMessage = {
      method,
      url,
      payload: JSON.stringify(body), 
      query: JSON.stringify(query), 
      status,
      statusMessage : message,
      headers: JSON.stringify(headers), 
      duration,
    };

    if (status >= 200 && status < 300) {
      logger.info(`Success: ${JSON.stringify(logMessage)}`); 
    } else if (status >= 400) {
      logger.error(`Failure: ${JSON.stringify(logMessage)}`); 
    }

    return originalSend.call(this, responseBody);
  };

  next();
};

module.exports = requestLogger;
