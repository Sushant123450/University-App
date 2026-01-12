require('../config/env')

exports.invitationAcceptedEmailTemplate = (email, fullName, tempPassword) => {
  console.log("Temporary Password Mail Template", email, fullName, tempPassword);

  return (
    `<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Welcome Email</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            margin: 0;
            padding: 20px;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          }
          .password-box {
            background-color: #f0f0f0;
            padding: 10px 15px;
            border-radius: 5px;
            font-family: monospace;
            font-size: 16px;
            display: inline-block;
            margin: 10px 0;
          }
          .footer {
            font-size: 12px;
            color: #777;
            margin-top: 30px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <p>Dear ${fullName},</p>

          <p>Thank you for accepting our invitation ! Your temporary password is:</p>

          <div class="password-box">${tempPassword}</div>

          <p>Please use this password to log in and set up your account.</p>

          <p>If you have any questions or need assistance, feel free to contact us.</p>

          <p class="footer">
          Regards,<br />
          <strong>Transformation Office </strong><br />

          </p>
        </div>
      </body>
    </html>`
  )
};
