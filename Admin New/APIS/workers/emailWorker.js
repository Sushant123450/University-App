const path = require('path');
const { Worker } = require('bullmq');
const { connection } = require('../config/redisConnection');
const gismaMailSender = require('..//config/gismaMailSender');

const sendWelcomeMail = async (student) => {
  if (!student?.email) {
    throw new Error(`Missing email for student with SNO: ${student.sno}`);
  }

  const subject = 'Next Step in Your Application with Gisma';
  const fullName = [student?.firstName, student?.surname].filter(Boolean).join(' ').trim();
  const html = `
    <p>Dear ${fullName || 'Student'},</p>
    <p>You are required to attend an interview as part of the admissions process.</p>
    <p>To move forward, please schedule your interview by clicking the link below:</p>
    <p><a href=${process.env.GISMA_UI_URL} target="_blank">${student.interview_type || "Link"}</a></p>
    <p>Attached, you will find preparation guidelines to help you get ready for the interview.</p>
    <p>Should you require further information, please do not hesitate to contact your personal advisor, who will be happy to address any inquiries you may have.</p>
    <p>Regards,<br/>Gisma Admissions</p>
  `;

  const attachmentPath = path.resolve(__dirname, '../uploads/docs', 'Gisma Interview Guide.pdf');

  console.log("A", attachmentPath)

  const attachments = [{
    path: attachmentPath,
    filename: 'Gisma Interview Guide.pdf',
  }];

  return await gismaMailSender("chirag.bhola@aventiq.ai", subject, html, attachments);
};


const delay = ms => new Promise(resolve => setTimeout(resolve, ms));


const worker = new Worker(
  'emailQueue',
  async (job) => {
    const { sno, firstName, surname, email, interview_type } = job.data;
    console.log(interview_type, sno, firstName, surname, email);
    await sendWelcomeMail({ sno, firstName, surname, email, interview_type });
    console.log(`Sent to: ${email}`);
    await delay(10000);
  },
  {
    connection,
    concurrency: 1,
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 10000
    },
  }
);
