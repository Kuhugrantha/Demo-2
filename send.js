// Install first: npm install express
require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('.')); // Serve email-template.html

// SMTP Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// API Endpoint: Handle form submission
app.post('/send', async (req, res) => {
  const { to, subject, message } = req.body;
  
  // Basic validation
  if (!to || !subject || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.SMTP_FROM}" <${process.env.SMTP_FROM}>`,
      to,
      subject,
      text: message, // Plain text fallback
      html: `<p style="font-family:Arial,sans-serif;line-height:1.6;">${message.replace(/\n/g, '<br>')}</p>`
    });
    
    console.log('✅ Email sent:', info.messageId);
    res.json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error('❌ Send failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Serve the form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'email-template.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📧 Open http://localhost:${PORT} to send emails`);
});