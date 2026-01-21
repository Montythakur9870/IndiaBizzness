const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, otp, type = "verification") => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS 
      }
    });

    const title = type === "verification" ? "Verify Your Account" : "Reset Your Password";
    const subText = type === "verification" 
      ? "Welcome to IndiaBizzness! Use the code below to complete your registration." 
      : "You requested to reset your password. Use the code below.";

    // Beautiful HTML Template
    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #2F3293; padding: 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px;">India<span style="color: #ff6a00;">Bizzness</span></h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <h2 style="color: #333333; text-align: center; margin-top: 0;">${title}</h2>
          <p style="color: #666666; text-align: center; font-size: 16px;">${subText}</p>
          
          <div style="background-color: #f4f6f8; border-radius: 8px; padding: 15px; text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #2F3293;">${otp}</span>
          </div>
          
          <p style="color: #999999; text-align: center; font-size: 12px;">This OTP is valid for 10 minutes. Do not share this code with anyone.</p>
        </div>
        <div style="background-color: #f9f9f9; padding: 15px; text-align: center; font-size: 12px; color: #888888;">
          &copy; 2026 IndiaBizzness. All rights reserved.
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: '"IndiaBizzness Security" <no-reply@indiabizzness.com>',
      to,
      subject,
      html: htmlTemplate // Sending HTML instead of plain text
    });

    console.log("Email sent to:", to);
  } catch (error) {
    console.error("Email send error:", error);
    throw new Error("Email could not be sent");
  }
};

module.exports = sendEmail;