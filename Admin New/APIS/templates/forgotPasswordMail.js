exports.forgotPasswordEmailTemplate = (fullName, resetLink) => {
    console.log("Forgot passsword Mail Template", fullName, resetLink);

    return (`
    <!DOCTYPE html>
    <html lang="en">

    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Forgot Password</title>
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

            .small {
                font-size: 12px;
                color: #666;
                margin-top: 20px;
            }
        </style>
    </head>

    <body>
        <div class="container">
            <p>Dear ${fullName},</p>
            <p>
                We received a request to reset your password. Click the button below to reset it.
                If you did not request this, you can safely ignore this email.
            </p>
            <a href="${resetLink}" class="button">Reset Password</a>
            <p class="small">
                Link will expire in 1 hour.
            </p>
            <p>
                Regards,<br />
                <strong>Transformation Office</strong>
            </p>
        </div>
    </body>

    </html>
  `)
};
