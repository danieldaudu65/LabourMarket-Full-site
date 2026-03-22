const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  },
   tls: {
    rejectUnauthorized: false 
  }
});

// General theme color
const MAIN_THEME_COLOR = "#ffffff";
const THEME_COLOR = "#FAA307";

// General header for all mails
const mailHeaders = {
  "Reply-To": process.env.MAIL_USER,
  "List-Unsubscribe": "<mailto:" + process.env.MAIL_USER + ">",
};

// Styled OTP Email for Verification
const sendOTP = async (email, otp) => {
  try {
    const info = await transporter.sendMail({
      from: `"Labour Market" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Your Labour Market OTP Code",
      headers: mailHeaders,
      html: `
        <div style="max-width:600px;margin:auto;padding:24px;font-family:Arial,sans-serif;background:${MAIN_THEME_COLOR};color:#212529;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.07);">
          <div style="text-align:center;margin-bottom:16px;">
            <img alt="Labour Market Logo" src=${process.env.LABOURMARKET_LOGO} style="height:48px;width:48px;border-radius:8px;" />
          </div>
          <h2 style="text-align:center;color:#212529;margin-bottom:16px;">Verify Your Account</h2>
          <p style="font-size:16px;">Hello,</p>
          <p style="font-size:16px;">Use the code below to verify your Labour Market account:</p>
          <div style="background:#fff;padding:18px;text-align:center;margin:20px 0;border-radius:8px;font-size:28px;font-weight:bold;letter-spacing:2px;color:${THEME_COLOR};border:1px solid #eee;">
            ${otp}
          </div>
          <p style="font-size:14px;color:#212529;">Never share this code with anyone. It expires in 10 minutes.</p>
          <p style="margin-top:32px;font-size:16px;">Thank you for choosing <strong>Labour Market</strong>!</p>
          <div style="text-align:center;margin-top:24px;">
            <a href="https://www.workman-web-demo.netlify.app" style="background:#212529;color:${THEME_COLOR};padding:10px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">Visit Labour Market</a>
          </div>
        </div>
      `,
    });

    console.log("OTP Email sent:", info.response);
    return { status: "ok", msg: "OTP Email sent" };
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return { status: "error", msg: "Failed to send OTP email", error };
  }
};

// Password Reset Email (User)
const sendPasswordReset = async (to, resetPasswordCode) => {
  const resetLink = `${process.env.SERVER_URL}/user_auth/reset_password/${resetPasswordCode}`;
  const mailOptions = {
    from: `"Labour Market" <${process.env.MAIL_USER}>`,
    to,
    subject: 'Reset Your Labour Market Password',
    headers: mailHeaders,
    html: `
      <div style="max-width:600px;margin:auto;padding:24px;font-family:Arial,sans-serif;background:${MAIN_THEME_COLOR};color:#212529;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.07);">
        <div style="text-align:center;margin-bottom:16px;">
          <img alt="Labour Market Logo" src=${process.env.LABOURMARKET_LOGO} style="height:48px;width:48px;border-radius:8px;" />
        </div>
        <h2 style="text-align:center;color:#212529;margin-bottom:16px;">Password Reset Request</h2>
        <p style="font-size:16px;">Hello,</p>
        <p style="font-size:16px;">We received a request to reset your Labour Market password. Click the button below to proceed:</p>
        <div style="text-align:center;margin:24px 0;">
          <a href="${resetLink}" style="background:#212529;color:${THEME_COLOR};padding:12px 32px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:18px;">Reset Password</a>
        </div>
        <p style="font-size:14px;color:#212529;">If you did not request this, please ignore this email. The link expires in 10 minutes.</p>
        <p style="margin-top:32px;font-size:16px;">Best regards,<br><strong>Team Labour Market</strong></p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Password Reset Email sent:", info.response);
  } catch (e) {
    console.error('Error sending password reset email:', e);
    throw new Error('Failed to send password reset email');
  }
};

// Password Reset Email (Admin)
const sendPasswordResetAdmin = async (to, resetPasswordCode) => {
  const resetLink = `${process.env.SERVER_URL}/admin_auth/reset_password/${resetPasswordCode}`;
  const mailOptions = {
    from: `"Labour Market" <${process.env.MAIL_USER}>`,
    to,
    subject: 'Admin Password Reset - Labour Market',
    headers: mailHeaders,
    html: `
      <div style="max-width:600px;margin:auto;padding:24px;font-family:Arial,sans-serif;background:${MAIN_THEME_COLOR};color:#212529;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.07);">
        <div style="text-align:center;margin-bottom:16px;">
          <img alt="Labour Market Logo" src=${process.env.LABOURMARKET_LOGO} style="height:48px;width:48px;border-radius:8px;" />
        </div>
        <h2 style="text-align:center;color:#212529;margin-bottom:16px;">Admin Password Reset</h2>
        <p style="font-size:16px;">Hello,</p>
        <p style="font-size:16px;">Click the button below to reset your Labour Market admin password:</p>
        <div style="text-align:center;margin:24px 0;">
          <a href="${resetLink}" style="background:#212529;color:${THEME_COLOR};padding:12px 32px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:18px;">Reset Admin Password</a>
        </div>
        <p style="font-size:14px;color:#212529;">If you did not request this, please ignore this email. The link expires in 10 minutes.</p>
        <p style="margin-top:32px;font-size:16px;">Best regards,<br><strong>Team Labour Market</strong></p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Admin Password Reset Email sent:", info.response);
  } catch (e) {
    console.error('Error sending password reset email:', e);
    throw new Error('Failed to send password reset email');
  }
};

// Admin Login Details Mail
const sendAdminMail = async (email, password, fullname, role) => {
  const mailOptions = {
    from: `"Labour Market" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "Welcome to Labour Market Admin",
    headers: mailHeaders,
    html: `
      <div style="max-width:600px;margin:auto;padding:24px;font-family:Arial,sans-serif;background:${MAIN_THEME_COLOR};color:#212529;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.07);">
        <div style="text-align:center;margin-bottom:16px;">
          <img alt="Labour Market Logo" src=${process.env.LABOURMARKET_LOGO} style="height:48px;width:48px;border-radius:8px;" />
        </div>
        <h2 style="text-align:center;color:#212529;margin-bottom:16px;">Welcome to Labour Market!</h2>
        <p style="font-size:16px;">Hello ${fullname},</p>
        <p style="font-size:16px;">You have been added as a <strong>${role}</strong> on Labour Market. Here are your login details:</p>
        <div style="background:#fff;padding:18px;margin:20px 0;border-radius:8px;font-size:16px;color:#212529;border:1px solid #eee;">
          <strong>Email:</strong> ${email}<br>
          <strong>Password:</strong> ${password}
        </div>
        <p style="font-size:14px;color:#212529;">Please keep this information secure.</p>
        <p style="margin-top:32px;font-size:16px;">Best regards,<br><strong>Team Labour Market</strong></p>
        <div style="text-align:center;margin-top:24px;">
          <a href=${process.env.SERVER_URL}/admin style="background:#212529;color:${THEME_COLOR};padding:10px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">Go to Admin Portal</a>
        </div>
      </div>
    `,
  }

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Admin Mail sent:", info.response);
  } catch (e) {
    console.error('Error sending admin mail:', e);
    throw new Error('Failed to send admin mail');
  }
};

// Block account appeal mail
const sendAppealMail = async (email, fullname, phone_no, appeal_msg, status) => {
  try {
    const mailOptions = {
      from: `"Labour Market" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_USER, // send to admin inbox
      subject: `Account ${status} appeal — ${fullname} (${email})`,
      headers: mailHeaders,
      html: `
        <div style="max-width:700px;margin:auto;padding:24px;font-family:Arial,sans-serif;background:${MAIN_THEME_COLOR};color:#212529;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
          <div style="text-align:center;margin-bottom:18px;">
            <img alt="Labour Market Logo" src="${process.env.LABOURMARKET_LOGO}" style="height:56px;width:56px;border-radius:8px;" />
          </div>

          <h2 style="text-align:center;color:#212529;margin-bottom:8px;">Account ${status} appeal</h2>
          <p style="text-align:center;color:#666;margin-bottom:20px;">A user has submitted an appeal after their account was ${status === 'block' ? 'blocked' : 'banned'}.</p>

          <div style="background:#fff;padding:18px;border-radius:8px;border:1px solid #eee;color:#212529;margin-bottom:18px;">
            <p style="margin:6px 0;"><strong>Name:</strong> ${fullname}</p>
            <p style="margin:6px 0;"><strong>Email:</strong> ${email}</p>
            <p style="margin:6px 0;"><strong>Phone:</strong> ${phone_no || 'N/A'}</p>
          </div>

          <div style="background:#fff;padding:16px;border-radius:8px;border:1px solid #eee;color:#212529;margin-bottom:18px;">
            <p style="margin:0 0 8px 0;"><strong>Appeal Message:</strong></p>
            <p style="margin:0;color:#444;white-space:pre-wrap;">${appeal_msg || 'No message provided.'}</p>
          </div>

          <p style="font-size:14px;color:#666;margin-bottom:18px;">You can review the user's account in the admin portal.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Appeal Mail sent:", info.response);
    return { status: "ok", msg: "Appeal mail sent", info };
  } catch (error) {
    console.error("Error sending appeal mail:", error);
    return { status: "error", msg: "Failed to send appeal mail", error };
  }
};

// Ticket Purchase Confirmation Mail
const sendTicketMail = async (email, fullname, advertTitle, ticketImgUrl) => {
  try {
    const mailOptions = {
      from: `"Labour Market" <${process.env.MAIL_USER}>`,
      to: email,
      subject: `Your Ticket for: ${advertTitle}`,
      headers: mailHeaders,
      html: `
        <div style="max-width:600px;margin:auto;padding:24px;font-family:Arial,sans-serif;background:${MAIN_THEME_COLOR};color:#212529;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,0.07);">
          <div style="text-align:center;margin-bottom:16px;">
            <img alt="Labour Market Logo" src="${process.env.LABOURMARKET_LOGO}" style="height:48px;width:48px;border-radius:8px;" />
          </div>
          <h2 style="text-align:center;color:#212529;margin-bottom:16px;">Your Advert Ticket</h2>
          <p style="font-size:16px;">Hello ${fullname},</p>
          <p style="font-size:16px;">Thank you for purchasing a ticket for: <strong>${advertTitle}</strong>.</p>
          <p style="font-size:16px;">Attached below is your ticket. Please keep it safe and present it when required.</p>
          <div style="text-align:center;margin:24px 0;">
            <img src="${ticketImgUrl}" alt="Ticket Image" style="max-width:100%;height:auto;border-radius:8px;border:1px solid #eee;" />
          </div>
          <p style="margin-top:32px;font-size:16px;">Best regards,<br><strong>Team Labour Market</strong></p>
        </div>
      `,
      // attachments: [
      //   {
      //     filename: 'ticket.jpg',
      //     path: ticketImgUrl
      //   }
      // ]
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Ticket Mail sent:", info.response);
    return { status: "ok", msg: "Ticket mail sent", info };
  } catch (error) {
    console.error("Error sending ticket mail:", error);
    return { status: "error", msg: "Failed to send ticket mail", error };
  }
};

module.exports = {
  sendOTP,
  sendPasswordReset,
  sendPasswordResetAdmin,
  sendAdminMail,
  sendAppealMail,
  sendTicketMail
};
