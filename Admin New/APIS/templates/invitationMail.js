exports.invitationEmailTemplate = (fullName, inviteLink) => {
  console.log("Invitation Mail Template", fullName, inviteLink);

  return (`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Invitation Email</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            color: #333;
            padding: 20px;
          }
          .container {
            background-color: #ffffff;
            padding: 30px;
            border-radius: 8px;
            max-width: 600px;
            margin: 0 auto;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          }
          .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #007bff;
            color: #fff !important;
            text-decoration: none;
            border-radius: 5px;
          }
        </style>
      </head> 
      <body>
        <div class="container">
          <p>Dear ${fullName},</p>
          <p>
            We are pleased to invite you to join us. Please click the button below to accept the invitation.
          </p>
          <a href="${inviteLink}" class="button">Accept Invitation</a>
          <p>
          Regards,<br />
          <strong>Transformation Office </strong><br />

          </p>
        </div>
      </body>
    </html>
  `)
};
