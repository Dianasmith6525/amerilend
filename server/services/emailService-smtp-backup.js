/**
 * Email Service for AmeriLend
 * Handles all email notifications using nodemailer
 */

const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  /**
   * Initialize email transporter with configuration
   */
  initializeTransporter() {
    const emailConfig = {
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    };

    // Set default FROM address
    this.fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@amerilend.net';
    this.fromName = process.env.EMAIL_FROM_NAME || 'AmeriLend';

    // Create transporter
    this.transporter = nodemailer.createTransport(emailConfig);

    // Verify connection configuration
    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      this.transporter.verify((error, success) => {
        if (error) {
          console.error('❌ Email service initialization failed:', error.message);
        } else {
          console.log('✅ Email service ready to send messages');
          console.log(`📧 Sending from: ${this.fromName} <${this.fromAddress}>`);
        }
      });
    } else {
      console.warn('⚠️  Email service not configured (EMAIL_USER and EMAIL_PASSWORD required)');
    }
  }

  /**
   * Send a welcome email to new users
   */
  async sendWelcomeEmail(userEmail, userName) {
    const subject = 'Welcome to AmeriLend!';
    const html = this.generateWelcomeTemplate(userName);
    const text = `Welcome to AmeriLend, ${userName}!\n\nThank you for joining AmeriLend. We're excited to help you with your lending needs.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Send loan application status update email
   */
  async sendLoanStatusEmail(userEmail, userName, loanType, status, loanAmount) {
    const subject = `Loan Application ${status.charAt(0).toUpperCase() + status.slice(1)} - AmeriLend`;
    const html = this.generateLoanStatusTemplate(userName, loanType, status, loanAmount);
    const text = `Dear ${userName},\n\nYour ${loanType} loan application for $${loanAmount.toLocaleString()} has been ${status}.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Send payment confirmation email
   */
  async sendPaymentConfirmationEmail(userEmail, userName, paymentDetails) {
    const { amount, date, method, loanId, transactionId } = paymentDetails;
    const subject = 'Payment Confirmation - AmeriLend';
    const html = this.generatePaymentConfirmationTemplate(userName, paymentDetails);
    const text = `Dear ${userName},\n\nYour payment of $${amount} has been successfully processed on ${date}.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Send payment reminder email (3 days before due date)
   */
  async sendPaymentReminderEmail(userEmail, userName, paymentDetails) {
    const { amount, dueDate, loanId } = paymentDetails;
    const subject = 'Payment Reminder - AmeriLend';
    const html = this.generatePaymentReminderTemplate(userName, paymentDetails);
    const text = `Dear ${userName},\n\nThis is a reminder that your payment of $${amount} is due on ${dueDate}.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Send failed payment notification email
   */
  async sendPaymentFailedEmail(userEmail, userName, paymentDetails) {
    const { amount, reason, loanId, retryDate } = paymentDetails;
    const subject = 'Payment Failed - Action Required - AmeriLend';
    const html = this.generatePaymentFailedTemplate(userName, paymentDetails);
    const text = `Dear ${userName},\n\nWe were unable to process your payment of $${amount}. Reason: ${reason}.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Send auto-pay enrollment confirmation email
   */
  async sendAutoPayConfirmationEmail(userEmail, userName, autoPayDetails) {
    const { frequency, amount, startDate, loanId } = autoPayDetails;
    const subject = 'Auto-Pay Enrollment Confirmed - AmeriLend';
    const html = this.generateAutoPayConfirmationTemplate(userName, autoPayDetails);
    const text = `Dear ${userName},\n\nYour auto-pay enrollment has been confirmed. ${frequency} payments of $${amount} will start on ${startDate}.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Send document verification update email
   */
  async sendDocumentVerificationEmail(userEmail, userName, documentDetails) {
    const { status, documentType, comments } = documentDetails;
    const subject = `Document ${status} - AmeriLend`;
    const html = this.generateDocumentVerificationTemplate(userName, documentDetails);
    const text = `Dear ${userName},\n\nYour ${documentType} document has been ${status}.`;

    return this.sendEmail(userEmail, subject, html, text);
  }

  /**
   * Core email sending function
   */
  async sendEmail(to, subject, html, text) {
    if (!this.transporter || !process.env.EMAIL_USER) {
      console.warn(`⚠️  Email not sent (service not configured): ${subject}`);
      return { success: false, error: 'Email service not configured' };
    }

    try {
      const mailOptions = {
        from: `"${this.fromName}" <${this.fromAddress}>`,
        to,
        subject,
        text,
        html
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`📧 Email sent: ${subject} to ${to}`);
      
      return {
        success: true,
        messageId: info.messageId
      };
    } catch (error) {
      console.error(`❌ Email send failed: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Email Templates
   */

  generateWelcomeTemplate(userName) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { display: inline-block; padding: 12px 30px; background-color: #d4af37; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to AmeriLend!</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <p>Thank you for joining AmeriLend. We're excited to help you achieve your financial goals.</p>
            <p>With AmeriLend, you can:</p>
            <ul>
              <li>Apply for various types of loans</li>
              <li>Track your applications in real-time</li>
              <li>Manage payments with auto-pay</li>
              <li>Access your account 24/7</li>
            </ul>
            <p style="text-align: center;">
              <a href="http://localhost:3000/dashboard" class="button">Visit Your Dashboard</a>
            </p>
            <p>If you have any questions, our support team is here to help.</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateLoanStatusTemplate(userName, loanType, status, loanAmount) {
    const statusColor = status === 'approved' ? '#4caf50' : status === 'rejected' ? '#f44336' : '#ff9800';
    const statusMessage = status === 'approved' 
      ? 'Congratulations! Your loan application has been approved.'
      : status === 'rejected'
      ? 'We regret to inform you that your loan application was not approved at this time.'
      : 'Your loan application is currently under review.';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .status-badge { display: inline-block; padding: 10px 20px; background-color: ${statusColor}; color: white; border-radius: 20px; margin: 20px 0; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .details { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Loan Application Update</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <p style="text-align: center;">
              <span class="status-badge">${status.toUpperCase()}</span>
            </p>
            <p>${statusMessage}</p>
            <div class="details">
              <h3>Application Details:</h3>
              <p><strong>Loan Type:</strong> ${loanType}</p>
              <p><strong>Requested Amount:</strong> $${loanAmount.toLocaleString()}</p>
              <p><strong>Status:</strong> ${status}</p>
            </div>
            ${status === 'approved' ? '<p>Next steps: Please log in to your account to review the loan terms and proceed with the documentation.</p>' : ''}
            ${status === 'rejected' ? '<p>You may apply again after 30 days or contact our support team for more information.</p>' : ''}
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generatePaymentConfirmationTemplate(userName, paymentDetails) {
    const { amount, date, method, loanId, transactionId } = paymentDetails;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .success { background-color: #4caf50; color: white; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .details { background-color: white; padding: 20px; border-radius: 5px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Confirmation</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <div class="success">
              <h2>✓ Payment Successful</h2>
            </div>
            <div class="details">
              <h3>Payment Details:</h3>
              <p><strong>Amount:</strong> $${amount.toLocaleString()}</p>
              <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
              <p><strong>Payment Method:</strong> ${method}</p>
              <p><strong>Transaction ID:</strong> ${transactionId}</p>
              <p><strong>Loan ID:</strong> ${loanId}</p>
            </div>
            <p>Thank you for your payment. Your account has been updated.</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generatePaymentReminderTemplate(userName, paymentDetails) {
    const { amount, dueDate, loanId } = paymentDetails;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .reminder { background-color: #ff9800; color: white; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { display: inline-block; padding: 12px 30px; background-color: #d4af37; color: white; text-decoration: none; border-radius: 5px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Reminder</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <div class="reminder">
              <h2>Payment Due Soon</h2>
            </div>
            <p>This is a friendly reminder that your payment is due in 3 days.</p>
            <p><strong>Amount Due:</strong> $${amount.toLocaleString()}</p>
            <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
            <p><strong>Loan ID:</strong> ${loanId}</p>
            <p style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/payment/${loanId}" class="button">Make Payment Now</a>
            </p>
            <p><em>Tip: Consider enrolling in auto-pay to never miss a payment!</em></p>
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generatePaymentFailedTemplate(userName, paymentDetails) {
    const { amount, reason, loanId, retryDate } = paymentDetails;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .alert { background-color: #f44336; color: white; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { display: inline-block; padding: 12px 30px; background-color: #d4af37; color: white; text-decoration: none; border-radius: 5px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Failed - Action Required</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <div class="alert">
              <h2>⚠ Payment Processing Failed</h2>
            </div>
            <p>We were unable to process your recent payment.</p>
            <p><strong>Amount:</strong> $${amount.toLocaleString()}</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p><strong>Loan ID:</strong> ${loanId}</p>
            ${retryDate ? `<p><strong>Next Retry:</strong> ${new Date(retryDate).toLocaleDateString()}</p>` : ''}
            <p>Please take one of the following actions:</p>
            <ul>
              <li>Update your payment information</li>
              <li>Make a manual payment</li>
              <li>Contact our support team</li>
            </ul>
            <p style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/payment/${loanId}" class="button">Update Payment</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateAutoPayConfirmationTemplate(userName, autoPayDetails) {
    const { frequency, amount, startDate, loanId } = autoPayDetails;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .success { background-color: #4caf50; color: white; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .details { background-color: white; padding: 20px; border-radius: 5px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Auto-Pay Enrollment Confirmed</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <div class="success">
              <h2>✓ Auto-Pay Activated</h2>
            </div>
            <p>Your auto-pay enrollment has been successfully confirmed.</p>
            <div class="details">
              <h3>Auto-Pay Details:</h3>
              <p><strong>Payment Frequency:</strong> ${frequency}</p>
              <p><strong>Payment Amount:</strong> $${amount.toLocaleString()}</p>
              <p><strong>Start Date:</strong> ${new Date(startDate).toLocaleDateString()}</p>
              <p><strong>Loan ID:</strong> ${loanId}</p>
            </div>
            <p><strong>Benefits of Auto-Pay:</strong></p>
            <ul>
              <li>Never miss a payment</li>
              <li>Protect your credit score</li>
              <li>Save time and effort</li>
              <li>Can be cancelled anytime</li>
            </ul>
            <p>You will receive an email confirmation before each automatic payment is processed.</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateDocumentVerificationTemplate(userName, documentDetails) {
    const { status, documentType, comments } = documentDetails;
    const statusColor = status === 'approved' ? '#4caf50' : '#f44336';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #1a365d; color: white; padding: 30px; text-align: center; }
          .status { background-color: ${statusColor}; color: white; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Document Verification Update</h1>
          </div>
          <div class="content">
            <p>Dear ${userName},</p>
            <div class="status">
              <h2>Document ${status.toUpperCase()}</h2>
            </div>
            <p>Your ${documentType} document has been reviewed.</p>
            ${comments ? `<p><strong>Comments:</strong> ${comments}</p>` : ''}
            ${status === 'rejected' ? '<p>Please upload a new document that meets our requirements.</p>' : ''}
          </div>
          <div class="footer">
            <p>&copy; 2025 AmeriLend. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

// Export singleton instance
const emailService = new EmailService();
module.exports = emailService;
