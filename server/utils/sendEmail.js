const nodemailer = require('nodemailer');

// Sends the OTP by email using a Gmail App Password.
// Only used when EMAIL_ENABLED=true in .env - see README "Step 2".
const sendOtpEmail = async (toEmail, otp) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    from: `OrientU <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Your OrientU login code',
    text: `Your OTP is ${otp}. It expires in 5 minutes.`
  });
};

module.exports = sendOtpEmail;