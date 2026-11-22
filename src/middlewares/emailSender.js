import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "hr.system@deped.gov.ph",
    pass: process.env.EMAIL_PASS || "aryx dscc scje hwmi",
  },
});

/**
 * Send an email
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - Email content (HTML format)
 */
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: `"SDOIC - HR System" <${
        process.env.EMAIL_USER || "hr.system@deped.gov.ph"
      }>`,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error(error);
  }
};

export default sendEmail;
