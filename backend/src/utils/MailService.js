const nodemailer = require("nodemailer");
require("dotenv").config();

const user_mail = process.env.MAIL_USER;
const mail_pass_key = process.env.MAIL_PASS_KEY;

const transport = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: user_mail,
    pass: mail_pass_key,
  },
});

const mail = async (userEmail, otp) => {
  const mailOptions = {
    from: user_mail,
    to: userEmail,
    subject: "OTP Verification",
    text: `Your verification OTP is ${otp}. This OTP is valid for 5 minutes. Do not share it with anyone.`,
  };

  const info = await transport.sendMail(mailOptions);

  console.log("Email sent:", info.messageId);

  return info;
};

module.exports = mail;