const nodemailer = require('nodemailer');
require('./env')

const gismaMailSender = async (email, title, body, attachments) => {
    try {
        let transporter = nodemailer.createTransport({
            host: process.env.GISMA_MAIL_HOST,
            port: process.env.GISMA_MAIL_PORT,
            auth: {
                user: process.env.GISMA_MAIL_USER,
                pass: process.env.GISMA_MAIL_PASS,
            },
        })

        const ccList = process.env.GISMA_MAIL_CC
            ? process.env.GISMA_MAIL_CC.split(',').map(email => email.trim())
            : undefined;

        let info = await transporter.sendMail({
            from: `"GISMA Interviews" <${process.env.GISMA_MAIL_USER}>`,
            to: `${email}`,
            subject: `${title}`,
            html: `${body}`,
            cc: ccList,
            attachments: attachments?.length > 0 ? attachments : undefined
        })

        return info;
    } catch (error) {
        console.error('error occured while creating mail transport: ', error);
        console.error(error.message);
    }
}

module.exports = gismaMailSender;   