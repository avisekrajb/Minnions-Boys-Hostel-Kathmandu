const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: `"Minion Boys Hostel" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    };
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Email send error:', error);
    return false;
  }
};

// Account Created Email
const sendAccountCreatedEmail = async (email, name, password) => {
  const subject = 'Welcome to Minion Boys Hostel!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #3B82F6;">🏠 Minion Boys Hostel</h1>
      </div>
      <h2>Welcome ${name}! 🎉</h2>
      <p>Your account has been created successfully. You can now log in to access your booking.</p>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Default Password:</strong> ${password}</p>
      </div>
      <p style="color: #666; font-size: 14px;">Please change your password after your first login.</p>
      <div style="text-align: center; margin-top: 25px;">
        <a href="${process.env.FRONTEND_URL}/login" style="background: #3B82F6; color: white; padding: 10px 25px; text-decoration: none; border-radius: 5px;">Login Now</a>
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 20px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
        © ${new Date().getFullYear()} Minion Boys Hostel. All rights reserved.
      </p>
    </div>
  `;
  return sendEmail(email, subject, html);
};

// Booking Status Update Email
const sendBookingStatusEmail = async (email, name, status, message) => {
  const statusLabels = {
    pending: '⏳ Pending Review',
    not_available: '❌ Not Available',
    available_soon: '✅ Available Soon',
    confirmed: '🎉 Confirmed!',
  };
  
  const statusColors = {
    pending: '#F59E0B',
    not_available: '#FF4D5E',
    available_soon: '#38BDF8',
    confirmed: '#22C55E',
  };

  const subject = `Booking Status Update - Minion Boys Hostel`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #3B82F6;">🏠 Minion Boys Hostel</h1>
      </div>
      <h2>Hello ${name}!</h2>
      <p>Your hostel booking status has been updated.</p>
      <div style="background: ${statusColors[status]}; color: white; padding: 12px; border-radius: 8px; text-align: center; margin: 15px 0; font-size: 18px; font-weight: bold;">
        ${statusLabels[status] || status}
      </div>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <p><strong>Message:</strong></p>
        <p style="font-size: 16px;">${message}</p>
      </div>
      ${status === 'confirmed' ? `
        <div style="background: #d1fae5; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #22C55E;">
          <p><strong>🎉 Congratulations!</strong></p>
          <p>Your room has been confirmed. Please visit the hostel to complete your check-in.</p>
          <p><strong>Default Password:</strong> ${process.env.DEFAULT_PASSWORD}</p>
        </div>
      ` : ''}
      <div style="text-align: center; margin-top: 25px;">
        <a href="${process.env.FRONTEND_URL}/mybooking" style="background: #3B82F6; color: white; padding: 10px 25px; text-decoration: none; border-radius: 5px;">View My Booking</a>
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 20px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
        © ${new Date().getFullYear()} Minion Boys Hostel. All rights reserved.
      </p>
    </div>
  `;
  return sendEmail(email, subject, html);
};

// Profile Updated Email
const sendProfileUpdatedEmail = async (email, name) => {
  const subject = 'Profile Updated - Minion Boys Hostel';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #3B82F6;">🏠 Minion Boys Hostel</h1>
      </div>
      <h2>Hello ${name}! 👋</h2>
      <p>Your profile information has been updated successfully.</p>
      <div style="background: #d1fae5; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #22C55E;">
        <p>✅ Your changes have been saved.</p>
      </div>
      <p style="color: #666; font-size: 14px;">If you didn't make these changes, please contact us immediately.</p>
      <div style="text-align: center; margin-top: 25px;">
        <a href="${process.env.FRONTEND_URL}/profile" style="background: #3B82F6; color: white; padding: 10px 25px; text-decoration: none; border-radius: 5px;">View Profile</a>
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 20px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
        © ${new Date().getFullYear()} Minion Boys Hostel. All rights reserved.
      </p>
    </div>
  `;
  return sendEmail(email, subject, html);
};

// Application Received Email
const sendApplicationReceivedEmail = async (email, name, applicationId) => {
  const subject = 'Application Received - Minion Boys Hostel';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #3B82F6;">🏠 Minion Boys Hostel</h1>
      </div>
      <h2>Hello ${name}! 📋</h2>
      <p>Your application for hostel booking has been received successfully.</p>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <p><strong>Application ID:</strong> #${applicationId}</p>
        <p><strong>Status:</strong> ⏳ Pending Review</p>
      </div>
      <p>We will review your application and get back to you soon.</p>
      <div style="text-align: center; margin-top: 25px;">
        <a href="${process.env.FRONTEND_URL}/mybooking" style="background: #3B82F6; color: white; padding: 10px 25px; text-decoration: none; border-radius: 5px;">Track Application</a>
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 20px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
        © ${new Date().getFullYear()} Minion Boys Hostel. All rights reserved.
      </p>
    </div>
  `;
  return sendEmail(email, subject, html);
};

// Password Reset Email
const sendPasswordResetEmail = async (email, name, resetLink) => {
  const subject = 'Password Reset - Minion Boys Hostel';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #3B82F6;">🏠 Minion Boys Hostel</h1>
      </div>
      <h2>Hello ${name}! 🔑</h2>
      <p>You requested to reset your password. Click the button below to set a new password.</p>
      <div style="text-align: center; margin: 25px 0;">
        <a href="${resetLink}" style="background: #3B82F6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
      </div>
      <p style="color: #666; font-size: 14px;">This link will expire in 1 hour. If you didn't request this, please ignore this email.</p>
      <p style="color: #999; font-size: 12px; margin-top: 20px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
        © ${new Date().getFullYear()} Minion Boys Hostel. All rights reserved.
      </p>
    </div>
  `;
  return sendEmail(email, subject, html);
};

module.exports = {
  sendEmail,
  sendAccountCreatedEmail,
  sendBookingStatusEmail,
  sendProfileUpdatedEmail,
  sendApplicationReceivedEmail,
  sendPasswordResetEmail,
};